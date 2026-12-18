import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { chromium } from 'playwright';
import { extractAxeIssues, summarizeSeverityCounts } from '../src/services/accessibility/analyzer.js';
import { calculateAccessibilityScore } from '../src/services/accessibility/scoring.js';

const require = createRequire(import.meta.url);
const AXE_PATH = require.resolve('axe-core/axe.min.js');

async function launchTestBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    return chromium.launch({
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    });
  }
}

test('Playwright + axe-core detects real accessibility violations and passes clean HTML', async () => {
  const browser = await launchTestBrowser();
  try {
    const pageBad = await browser.newPage();
    await pageBad.setContent(`
      <!doctype html>
      <html>
        <head><title>Bad Page</title></head>
        <body>
          <h1>Demo</h1>
          <img src="banner.png" />
          <button style="color:#bbbbbb;background:#ffffff">Low contrast</button>
          <input type="email" />
        </body>
      </html>
    `);
    await pageBad.addScriptTag({ path: AXE_PATH });
    const badResults = await pageBad.evaluate(() => window.axe.run(document));
    await pageBad.close();

    const issues = extractAxeIssues(badResults.violations, 'https://example.com');
    const counts = summarizeSeverityCounts(issues);
    const badScore = calculateAccessibilityScore(issues, 1);

    assert.ok(issues.length >= 4, `Expected >=4 violations, got ${issues.length}`);
    assert.ok(
      counts.criticalIssues >= 1 && counts.seriousIssues >= 2,
      `Expected critical>=1 & serious>=2, got critical=${counts.criticalIssues} serious=${counts.seriousIssues}`,
    );
    assert.ok(badScore < 100, `Expected score < 100, got ${badScore}`);

    const ruleIds = new Set(issues.map((i) => i.ruleId));
    assert.ok(ruleIds.has('image-alt'));
    assert.ok(ruleIds.has('color-contrast'));
    assert.ok(ruleIds.has('label'));
    assert.ok(ruleIds.has('html-has-lang'));

    // Now test a clean accessible HTML page
    const pageGood = await browser.newPage();
    await pageGood.setContent(`
      <!doctype html>
      <html lang="en">
        <head><title>Clean Accessible Page</title></head>
        <body>
          <main>
            <h1>Accessible Heading</h1>
            <img src="banner.png" alt="Company product screenshot" />
            <label for="email-input">Email</label>
            <input id="email-input" type="email" />
            <button type="button" style="color:#ffffff;background:#111827">Submit</button>
          </main>
        </body>
      </html>
    `);
    await pageGood.addScriptTag({ path: AXE_PATH });
    const goodResults = await pageGood.evaluate(() => window.axe.run(document));
    await pageGood.close();

    const goodIssues = extractAxeIssues(goodResults.violations, 'https://example.com');
    const goodScore = calculateAccessibilityScore(goodIssues, 1);

    assert.equal(goodIssues.length, 0, `Expected 0 violations, got ${goodIssues.map((i) => i.ruleId).join(',')}`);
    assert.equal(goodScore, 100);
  } finally {
    await browser.close();
  }
});
