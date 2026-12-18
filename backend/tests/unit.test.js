import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isPrivateOrReservedIp,
  normalizeAndValidateUrl,
} from '../src/services/scanner/urlSecurity.js';
import { calculateAccessibilityScore } from '../src/services/accessibility/scoring.js';
import { extractAxeIssues, summarizeSeverityCounts } from '../src/services/accessibility/analyzer.js';

test('SSRF protection blocks localhost, private IPs, metadata endpoints, and unsafe protocols', () => {
  const blockedUrls = [
    'http://localhost:3000',
    'http://sub.localhost/admin',
    'http://127.0.0.1:8080',
    'http://10.0.0.5',
    'http://172.16.5.4',
    'http://192.168.1.1',
    'http://169.254.169.254/latest/meta-data/',
    'http://[::1]:4000',
    'http://[::ffff:127.0.0.1]/',
    'ftp://example.com',
    'file:///etc/passwd',
    'javascript:alert(1)',
    'https://user:pass@example.com',
  ];

  for (const badUrl of blockedUrls) {
    assert.throws(() => normalizeAndValidateUrl(badUrl), /./, `Expected block for ${badUrl}`);
  }

  assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
  assert.equal(isPrivateOrReservedIp('10.1.2.3'), true);
  assert.equal(isPrivateOrReservedIp('192.168.0.10'), true);
  assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
  assert.equal(isPrivateOrReservedIp('8.8.8.8'), false);
  assert.equal(isPrivateOrReservedIp('93.184.216.34'), false);
});

test('URL normalizer accepts valid HTTP and HTTPS URLs and strips hash fragments', () => {
  const res = normalizeAndValidateUrl('https://example.com/about#team');
  assert.equal(res.normalizedUrl, 'https://example.com/about');
  assert.equal(res.hostname, 'example.com');
});

test('Accessibility scoring is deterministic and weighted by severity', () => {
  assert.equal(calculateAccessibilityScore([], 1), 100);

  const sampleIssues = [
    { ruleId: 'image-alt', impact: 'critical' },
    { ruleId: 'color-contrast', impact: 'serious' },
    { ruleId: 'color-contrast', impact: 'serious' },
    { ruleId: 'heading-order', impact: 'moderate' },
    { ruleId: 'region', impact: 'minor' },
  ];

  const scoreA = calculateAccessibilityScore(sampleIssues, 1);
  const scoreB = calculateAccessibilityScore(sampleIssues, 1);
  assert.equal(scoreA, scoreB);
  assert.ok(scoreA >= 0 && scoreA < 100);

  const criticalOnly = calculateAccessibilityScore([{ ruleId: 'image-alt', impact: 'critical' }], 1);
  const minorOnly = calculateAccessibilityScore([{ ruleId: 'region', impact: 'minor' }], 1);
  assert.ok(criticalOnly < minorOnly);
});

test('Axe analyzer extracts violation details and preserves exact severity counts', () => {
  const mockAxeViolations = [
    {
      id: 'image-alt',
      impact: 'critical',
      description: 'Ensures <img> elements have alternate text',
      help: 'Images must have alternate text',
      helpUrl: 'https://dequeuniversity.com/rules/axe/4.11/image-alt',
      tags: ['wcag2a', 'wcag111'],
      nodes: [
        {
          target: ['img.hero'],
          html: '<img src="hero.png" class="hero">',
          failureSummary: 'Fix any of the following: Element does not have an alt attribute',
        },
        {
          target: ['img.logo'],
          html: '<img src="logo.png" class="logo">',
          failureSummary: 'Fix any of the following: Element does not have an alt attribute',
        },
      ],
    },
    {
      id: 'color-contrast',
      impact: 'serious',
      description: 'Ensures contrast meets WCAG 2 AA',
      help: 'Elements must meet minimum color contrast ratio thresholds',
      helpUrl: 'https://dequeuniversity.com/rules/axe/4.11/color-contrast',
      tags: ['wcag2aa', 'wcag143'],
      nodes: [
        {
          target: ['button.muted'],
          html: '<button class="muted">Compare</button>',
          failureSummary: 'Element has insufficient color contrast of 2.6:1',
        },
      ],
    },
  ];

  const extracted = extractAxeIssues(mockAxeViolations, 'https://example.com');
  assert.equal(extracted.length, 3);
  assert.equal(extracted[0].ruleId, 'image-alt');
  assert.equal(extracted[0].impact, 'critical');
  assert.equal(extracted[0].affectedElement, 'img.hero');

  const counts = summarizeSeverityCounts(extracted);
  assert.deepEqual(counts, {
    totalIssues: 3,
    criticalIssues: 2,
    seriousIssues: 1,
    moderateIssues: 0,
    minorIssues: 0,
  });
});
