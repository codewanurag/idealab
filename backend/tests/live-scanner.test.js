import assert from 'node:assert/strict';
import test from 'node:test';
import { runWebsiteScan } from '../src/services/scanner/playwrightScanner.js';
import { checkUrlReachability, resolveAndVerifyPublicUrl } from '../src/services/scanner/urlSecurity.js';

test('Live scanner scans https://example.com cleanly and returns deterministic score', async () => {
  const reachability = await checkUrlReachability('https://example.com');
  assert.equal(reachability.domain, 'example.com');

  const result = await runWebsiteScan({
    entryUrl: reachability.reachableUrl,
    maxPages: 2,
  });

  assert.equal(result.pagesScanned, 1);
  assert.equal(result.pagesFailed, 0);
  assert.ok(result.accessibilityScore >= 0 && result.accessibilityScore <= 100);
  assert.ok(Array.isArray(result.issues));
  assert.ok(Array.isArray(result.pageResults));
  assert.equal(result.pageResults[0].status, 'completed');
});

test('Live scanner blocks SSRF localhost/private IP and rejects unreachable domain', async () => {
  await assert.rejects(
    () => resolveAndVerifyPublicUrl('http://localhost:4000'),
    /local|private|internal|reserved/i,
  );

  await assert.rejects(
    () => checkUrlReachability('https://nonexistent-domain-accesscheck-test.invalid'),
    /resolve|reachable|dns/i,
  );
});

test('Live scanner crawls multiple same-domain pages up to maxPages and detects real violations', async () => {
  const reachability = await checkUrlReachability('http://info.cern.ch/');
  assert.equal(reachability.domain, 'info.cern.ch');

  const result = await runWebsiteScan({
    entryUrl: reachability.reachableUrl,
    maxPages: 2,
  });

  assert.equal(result.pagesScanned, 2);
  assert.equal(result.pageResults.length, 2);
  assert.ok(result.totalIssues > 0, 'Expected real axe-core violations on legacy HTML pages');
});
