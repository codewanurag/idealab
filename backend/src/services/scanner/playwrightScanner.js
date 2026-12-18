import { createRequire } from 'node:module';
import fs from 'node:fs';
import { chromium } from 'playwright';
import { env } from '../../config/env.js';
import { extractAxeIssues, summarizeSeverityCounts } from '../accessibility/analyzer.js';
import { calculateAccessibilityScore } from '../accessibility/scoring.js';
import { normalizeAndValidateUrl, resolveAndVerifyPublicUrl } from './urlSecurity.js';
import { AppError } from '../../utils/errors.js';

const require = createRequire(import.meta.url);
const AXE_SCRIPT_PATH = require.resolve('axe-core/axe.min.js');

const SKIPPED_EXTENSIONS = /\.(pdf|zip|tar|gz|png|jpg|jpeg|gif|webp|svg|ico|mp4|mp3|wav|avi|mov|woff2?|ttf|eot|css|js|xml|json)$/i;

const AXE_RUN_OPTIONS = {
  runOnly: {
    type: 'tag',
    values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
  },
};

function findSystemChromePath() {
  const candidates = [
    env.playwrightExecutablePath,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

async function launchScannerBrowser() {
  try {
    return await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
      ],
    });
  } catch (err) {
    const fallbackPath = findSystemChromePath();
    if (!fallbackPath) {
      throw err;
    }
    return chromium.launch({
      headless: true,
      executablePath: fallbackPath,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
      ],
    });
  }
}

function normalizeInternalLink(rawHref, currentPageUrl, targetHostname) {
  try {
    const parsed = new URL(rawHref, currentPageUrl);
    if (!['http:', 'https:'].includes(parsed.protocol)) return null;
    if (parsed.hostname.toLowerCase() !== targetHostname.toLowerCase()) return null;
    if (SKIPPED_EXTENSIONS.test(parsed.pathname)) return null;

    parsed.hash = '';
    // Normalize trailing slash on non-root paths to reduce duplicates
    if (parsed.pathname.length > 1 && parsed.pathname.endsWith('/')) {
      parsed.pathname = parsed.pathname.slice(0, -1);
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function runWebsiteScan({
  entryUrl,
  maxPages = env.scanMaxPages,
  onProgress,
}) {
  const verifiedEntry = await resolveAndVerifyPublicUrl(entryUrl);
  const targetHostname = verifiedEntry.hostname;
  const pageLimit = Math.min(Math.max(Number(maxPages) || env.scanMaxPages, 1), 10);

  const visited = new Set();
  const queued = new Set([verifiedEntry.normalizedUrl]);
  const queue = [verifiedEntry.normalizedUrl];
  const dnsSafetyCache = new Map();

  const allIssues = [];
  const pageResults = [];
  let pagesScanned = 0;
  let pagesFailed = 0;

  const scanDeadline = Date.now() + env.scanTotalTimeoutMs;
  let browser;

  try {
    browser = await launchScannerBrowser();

    const context = await browser.newContext({
      bypassCSP: true,
      ignoreHTTPSErrors: false,
      viewport: { width: 1280, height: 800 },
      userAgent: 'AccessCheckAI-Scanner/1.0 (+https://accesscheck.ai)',
    });

    // Enforce SSRF protection on all browser network requests & redirects
    await context.route('**/*', async (route) => {
      const request = route.request();
      const reqUrl = request.url();

      if (reqUrl.startsWith('data:') || reqUrl.startsWith('blob:') || reqUrl.startsWith('about:')) {
        if (request.isNavigationRequest()) {
          return route.abort('blockedbyclient');
        }
        return route.continue();
      }

      if (request.resourceType() === 'media') {
        return route.abort('blockedbyclient');
      }

      try {
        const { hostname } = normalizeAndValidateUrl(reqUrl);
        if (!dnsSafetyCache.has(hostname)) {
          await resolveAndVerifyPublicUrl(reqUrl);
          dnsSafetyCache.set(hostname, true);
        }
        return route.continue();
      } catch {
        return route.abort('blockedbyclient');
      }
    });

    while (queue.length > 0 && visited.size < pageLimit) {
      if (Date.now() > scanDeadline) {
        break;
      }

      const currentUrl = queue.shift();
      if (!currentUrl || visited.has(currentUrl)) continue;
      visited.add(currentUrl);

      const page = await context.newPage();
      page.on('dialog', (dialog) => {
        dialog.dismiss().catch(() => {});
      });

      try {
        await resolveAndVerifyPublicUrl(currentUrl);

        const response = await page.goto(currentUrl, {
          waitUntil: 'domcontentloaded',
          timeout: env.scanPageTimeoutMs,
        });

        // Allow client-side rendered content a brief settle window
        await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {});

        const finalUrl = page.url();
        await resolveAndVerifyPublicUrl(finalUrl);

        if (response && response.status() >= 400) {
          throw new AppError(400, `HTTP ${response.status()} returned by ${finalUrl}`, 'PAGE_HTTP_ERROR');
        }

        // Verify final destination stays on the same domain
        const finalHostname = new URL(finalUrl).hostname.toLowerCase();
        if (finalHostname !== targetHostname.toLowerCase()) {
          throw new AppError(400, `Redirected outside target domain to ${finalHostname}.`, 'EXTERNAL_REDIRECT');
        }

        // Inject and run axe-core
        await page.addScriptTag({ path: AXE_SCRIPT_PATH });
        const axeResults = await page.evaluate(async (options) => {
          return window.axe.run(document, options);
        }, AXE_RUN_OPTIONS);

        const pageIssues = extractAxeIssues(axeResults?.violations || [], finalUrl);
        const pageScore = calculateAccessibilityScore(pageIssues, 1);

        allIssues.push(...pageIssues);
        pagesScanned += 1;

        pageResults.push({
          url: finalUrl,
          status: 'completed',
          score: pageScore,
          totalIssues: pageIssues.length,
        });

        // Discover same-domain internal links if more pages remain in budget
        if (visited.size + queue.length < pageLimit) {
          const hrefs = await page.evaluate(() =>
            Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute('href')),
          );

          for (const href of hrefs) {
            if (!href) continue;
            const internal = normalizeInternalLink(href, finalUrl, targetHostname);
            if (internal && !visited.has(internal) && !queued.has(internal)) {
              queued.add(internal);
              queue.push(internal);
              if (visited.size + queue.length >= pageLimit * 2) break;
            }
          }
        }
      } catch (pageErr) {
        pagesFailed += 1;
        pageResults.push({
          url: currentUrl,
          status: 'failed',
          error: pageErr?.message || 'Failed to load or analyze page.',
        });

        // If the primary entry page failed, fail the scan cleanly
        if (visited.size === 1 && pagesScanned === 0) {
          throw new AppError(
            400,
            pageErr?.message || `Failed to scan entry URL ${currentUrl}.`,
            pageErr?.code || 'ENTRY_PAGE_FAILED',
          );
        }
      } finally {
        await page.close().catch(() => {});
      }

      if (onProgress) {
        await onProgress({
          pagesScanned,
          pagesFailed,
          pageResults,
        });
      }
    }

    await context.close().catch(() => {});

    const counts = summarizeSeverityCounts(allIssues);
    const accessibilityScore = calculateAccessibilityScore(allIssues, Math.max(1, pagesScanned));

    return {
      accessibilityScore,
      ...counts,
      pagesScanned,
      pagesFailed,
      pageResults,
      issues: allIssues,
    };
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}
