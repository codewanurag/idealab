import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';

function extractCookies(response) {
  const raw =
    typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : [response.headers.get('set-cookie')].filter(Boolean);

  return raw
    .map((entry) => entry.split(';')[0])
    .filter(Boolean)
    .join('; ');
}

async function apiRequest(baseUrl, path, { method = 'GET', body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (cookie) {
    headers.Cookie = cookie;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => null);
  return { status: response.status, headers: response.headers, data, cookie: extractCookies(response) };
}

test('Full-stack Express + PostgreSQL + Auth + SSRF + Playwright/axe-core integration suite', async () => {
  const app = createApp();
  const server = http.createServer(app);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const userAEmail = `qa-user-a-${suffix}@example.com`;
  const userBEmail = `qa-user-b-${suffix}@example.com`;
  const createdEmails = [userAEmail, userBEmail];

  try {
    // 1. Health check & DB connectivity
    const health = await apiRequest(baseUrl, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data?.data?.database, 'connected');

    // 2. Unauthenticated protected route fails with 401
    const unauthMe = await apiRequest(baseUrl, '/api/auth/me');
    assert.equal(unauthMe.status, 401);

    // 3. Registration validation & success
    const mismatchReg = await apiRequest(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        name: 'User A',
        email: userAEmail,
        password: 'Password123!',
        confirmPassword: 'DifferentPassword123!',
      },
    });
    assert.equal(mismatchReg.status, 400);

    const regA = await apiRequest(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        name: 'User A',
        email: userAEmail,
        password: 'Password123!',
        confirmPassword: 'Password123!',
      },
    });
    assert.equal(regA.status, 201);
    assert.ok(regA.cookie.includes('accesscheck_token='));

    // 4. Duplicate registration fails with 409
    const dupReg = await apiRequest(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        name: 'User A Dup',
        email: userAEmail,
        password: 'Password123!',
        confirmPassword: 'Password123!',
      },
    });
    assert.equal(dupReg.status, 409);

    // 5. Invalid login & valid login
    const badLogin = await apiRequest(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: userAEmail, password: 'WrongPassword!' },
    });
    assert.equal(badLogin.status, 401);

    const loginA = await apiRequest(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: userAEmail, password: 'Password123!' },
    });
    assert.equal(loginA.status, 200);
    const cookieA = loginA.cookie;
    assert.ok(cookieA.includes('accesscheck_token='));

    const meA = await apiRequest(baseUrl, '/api/auth/me', { cookie: cookieA });
    assert.equal(meA.status, 200);
    assert.equal(meA.data?.data?.user?.email, userAEmail);

    // 6. SSRF & invalid URL checks on /api/scans
    for (const ssrfUrl of [
      'http://localhost:4000',
      'http://127.0.0.1:5432',
      'http://169.254.169.254/latest/meta-data/',
      'ftp://example.com',
      'not-a-valid-url',
    ]) {
      const blocked = await apiRequest(baseUrl, '/api/scans', {
        method: 'POST',
        cookie: cookieA,
        body: { url: ssrfUrl },
      });
      assert.equal(blocked.status, 400, `Expected 400 for ${ssrfUrl}, got ${blocked.status}`);
    }

    // 7. Unreachable domain check
    const unreachable = await apiRequest(baseUrl, '/api/scans', {
      method: 'POST',
      cookie: cookieA,
      body: { url: 'https://nonexistent-domain-accesscheck-test.invalid' },
    });
    assert.equal(unreachable.status, 400);

    // 8. Start real scan on https://example.com and verify duplicate active scan 409
    const startScan = await apiRequest(baseUrl, '/api/scans', {
      method: 'POST',
      cookie: cookieA,
      body: { url: 'https://example.com', maxPages: 2 },
    });
    assert.equal(startScan.status, 202);
    const scanId = startScan.data?.data?.scan?.id;
    assert.ok(scanId);

    const dupScan = await apiRequest(baseUrl, '/api/scans', {
      method: 'POST',
      cookie: cookieA,
      body: { url: 'https://example.com', maxPages: 2 },
    });
    assert.equal(dupScan.status, 409);

    // 9. Poll until scan completes
    let finalStatus = null;
    for (let i = 0; i < 120; i += 1) {
      const poll = await apiRequest(baseUrl, `/api/scans/${scanId}/status`, { cookie: cookieA });
      assert.equal(poll.status, 200);
      finalStatus = poll.data?.data?.scan;
      if (finalStatus?.status === 'COMPLETED' || finalStatus?.status === 'FAILED') {
        break;
      }
      await new Promise((r) => setTimeout(r, 750));
    }

    assert.equal(finalStatus?.status, 'COMPLETED', `Scan failed: ${finalStatus?.errorMessage}`);
    assert.ok(typeof finalStatus.accessibilityScore === 'number');
    assert.ok(finalStatus.pagesScanned >= 1);

    // 10. Retrieve full scan results & dashboard stats
    const scanDetail = await apiRequest(baseUrl, `/api/scans/${scanId}`, { cookie: cookieA });
    assert.equal(scanDetail.status, 200);
    assert.equal(scanDetail.data?.data?.scan?.id, scanId);
    assert.ok(Array.isArray(scanDetail.data?.data?.scan?.issues));

    const statsRes = await apiRequest(baseUrl, '/api/dashboard/stats', { cookie: cookieA });
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.data?.data?.stats?.totalWebsitesScanned, 1);
    assert.equal(statsRes.data?.data?.stats?.completedScansCount, 1);

    // 11. Cross-user ownership enforcement
    const regB = await apiRequest(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        name: 'User B',
        email: userBEmail,
        password: 'Password123!',
        confirmPassword: 'Password123!',
      },
    });
    assert.equal(regB.status, 201);
    const cookieB = regB.cookie;

    const crossGet = await apiRequest(baseUrl, `/api/scans/${scanId}`, { cookie: cookieB });
    assert.equal(crossGet.status, 403);

    const crossStatus = await apiRequest(baseUrl, `/api/scans/${scanId}/status`, { cookie: cookieB });
    assert.equal(crossStatus.status, 403);

    const crossDelete = await apiRequest(baseUrl, `/api/scans/${scanId}`, {
      method: 'DELETE',
      cookie: cookieB,
    });
    assert.equal(crossDelete.status, 403);

    // 12. Owner can delete scan and logout clears session
    const ownerDelete = await apiRequest(baseUrl, `/api/scans/${scanId}`, {
      method: 'DELETE',
      cookie: cookieA,
    });
    assert.equal(ownerDelete.status, 200);

    const logoutRes = await apiRequest(baseUrl, '/api/auth/logout', {
      method: 'POST',
      cookie: cookieA,
    });
    assert.equal(logoutRes.status, 200);
  } finally {
    await prisma.user.deleteMany({
      where: { email: { in: createdEmails } },
    }).catch(() => {});
    await new Promise((resolve) => server.close(resolve));
  }
});

test.after(async () => {
  await prisma.$disconnect().catch(() => {});
});

test('Auth rate limiter enforces 429 after excessive attempts', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    let got429 = false;
    for (let i = 0; i < 30; i += 1) {
      const res = await apiRequest(baseUrl, '/api/auth/login', {
        method: 'POST',
        body: { email: 'ratelimit@example.com', password: 'WrongPassword!' },
      });
      if (res.status === 429) {
        got429 = true;
        assert.equal(res.data?.error?.code, 'AUTH_RATE_LIMIT');
        break;
      }
    }
    assert.equal(got429, true, 'Expected HTTP 429 from authRateLimiter after 25 attempts');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
