/**
 * Clearly labeled demonstration / mock data for Phase 1 UI preview.
 * Real website scanning, persistence, and reporting will be connected in Phase 2+.
 */

export const SAMPLE_DASHBOARD_METRICS = {
  totalWebsitesScanned: 12,
  totalIssuesDetected: 86,
  averageAccessibilityScore: 84,
  wcagPassRate: 91,
};

export const SAMPLE_WCAG_OVERVIEW = [
  {
    principle: 'Perceivable',
    passed: 26,
    total: 30,
    percentage: 87,
    summary: 'Alt text, contrast ratios, and media captions',
  },
  {
    principle: 'Operable',
    passed: 23,
    total: 26,
    percentage: 88,
    summary: 'Keyboard access, focus order, and navigation',
  },
  {
    principle: 'Understandable',
    passed: 18,
    total: 19,
    percentage: 95,
    summary: 'Readable language, form labels, and error guidance',
  },
  {
    principle: 'Robust',
    passed: 14,
    total: 15,
    percentage: 93,
    summary: 'Valid HTML parsing and ARIA role compatibility',
  },
];

export const SAMPLE_ISSUE_DISTRIBUTION = [
  { category: 'Color Contrast', count: 24, severity: 'serious', percentage: 28 },
  { category: 'Form Labels', count: 18, severity: 'critical', percentage: 21 },
  { category: 'Images & Alt Text', count: 15, severity: 'critical', percentage: 17 },
  { category: 'Keyboard Focus', count: 13, severity: 'serious', percentage: 15 },
  { category: 'Heading Order', count: 10, severity: 'moderate', percentage: 12 },
  { category: 'ARIA & Landmarks', count: 6, severity: 'minor', percentage: 7 },
];

export const SAMPLE_SCAN_HISTORY = [
  {
    id: 'demo-scan-1',
    url: 'https://acme-commerce.example.com',
    scannedAt: 'Dec 16, 2026 · 14:22',
    wcagTarget: 'WCAG 2.1 AA',
    score: 82,
    totalIssues: 14,
    critical: 2,
    serious: 4,
    moderate: 5,
    minor: 3,
    status: 'Sample Preview',
  },
  {
    id: 'demo-scan-2',
    url: 'https://docs.northstar.example.org',
    scannedAt: 'Dec 15, 2026 · 09:40',
    wcagTarget: 'WCAG 2.2 AA',
    score: 94,
    totalIssues: 4,
    critical: 0,
    serious: 1,
    moderate: 2,
    minor: 1,
    status: 'Sample Preview',
  },
  {
    id: 'demo-scan-3',
    url: 'https://portal.civicbank.example.net',
    scannedAt: 'Dec 13, 2026 · 18:05',
    wcagTarget: 'WCAG 2.1 AA',
    score: 71,
    totalIssues: 23,
    critical: 4,
    serious: 7,
    moderate: 8,
    minor: 4,
    status: 'Sample Preview',
  },
  {
    id: 'demo-scan-4',
    url: 'https://studio.harborline.example.io',
    scannedAt: 'Dec 11, 2026 · 11:15',
    wcagTarget: 'WCAG 2.1 AA',
    score: 89,
    totalIssues: 9,
    critical: 1,
    serious: 2,
    moderate: 4,
    minor: 2,
    status: 'Sample Preview',
  },
];

export const SAMPLE_RESULTS_PREVIEW = {
  isMockPreview: true,
  websiteUrl: 'https://acme-commerce.example.com',
  scanDate: 'December 16, 2026 at 2:22 PM UTC',
  wcagStandard: 'WCAG 2.1 Level AA',
  overallScore: 82,
  pagesChecked: 1,
  counts: {
    critical: 2,
    serious: 4,
    moderate: 5,
    minor: 3,
  },
  issues: [
    {
      id: 'issue-101',
      severity: 'critical',
      category: 'Form Labels',
      wcagCriterion: 'WCAG 1.3.1 / 4.1.2 (Level A)',
      title: 'Newsletter email input is missing an associated label',
      affectedElement: '<input type="email" placeholder="Enter your email" class="footer-input" />',
      selector: 'footer > form.newsletter > input[type="email"]',
      description:
        'The input relies solely on placeholder text instead of a programmatic <label> or aria-label. Screen readers may announce the field without context, and placeholders disappear once typing begins.',
      suggestedImprovement:
        'Add a visible <label for="newsletter-email">Email address</label> paired with id="newsletter-email", or supply an explicit aria-label when a visible label is omitted.',
      exampleFix:
        '<label for="newsletter-email" class="sr-only">Email address</label>\n<input id="newsletter-email" type="email" placeholder="you@example.com" />',
    },
    {
      id: 'issue-102',
      severity: 'critical',
      category: 'Images & Media',
      wcagCriterion: 'WCAG 1.1.1 (Level A)',
      title: 'Product hero image lacks descriptive alternative text',
      affectedElement: '<img src="/assets/hero-checkout.png" class="w-full rounded-lg" />',
      selector: 'main > section.hero > img',
      description:
        'Non-decorative images without an alt attribute force assistive technologies to read the raw image filename, leaving users unable to understand key visual content.',
      suggestedImprovement:
        'Provide a concise alt attribute describing what the image communicates in context, or use alt="" if the graphic is purely decorative.',
      exampleFix:
        '<img src="/assets/hero-checkout.png" alt="Checkout page showing accessible shipping form fields" class="w-full rounded-lg" />',
    },
    {
      id: 'issue-103',
      severity: 'serious',
      category: 'Color Contrast',
      wcagCriterion: 'WCAG 1.4.3 (Level AA)',
      title: 'Secondary muted button text fails 4.5:1 minimum contrast ratio',
      affectedElement: '<button class="text-slate-400 bg-slate-100 px-4 py-2">Compare plans</button>',
      selector: 'section.pricing > div.actions > button.secondary',
      description:
        'Measured contrast ratio is 2.6:1 (#94A3B8 text on #F1F5F9 background), which falls below the 4.5:1 threshold for normal-sized text and reduces legibility in bright environments.',
      suggestedImprovement:
        'Darken the foreground text color to #334155 (slate-700) or darker against #F1F5F9 to achieve a contrast ratio above 7:1.',
      exampleFix:
        '<button class="text-slate-700 bg-slate-100 border border-slate-300 px-4 py-2">Compare plans</button>',
    },
    {
      id: 'issue-104',
      severity: 'serious',
      category: 'Keyboard Navigation',
      wcagCriterion: 'WCAG 2.1.1 (Level A)',
      title: 'Interactive filter card uses clickable <div> without keyboard support',
      affectedElement: '<div class="filter-chip" onclick="applyFilter(\'shipping\')">Free Shipping</div>',
      selector: 'aside.filters > div.filter-chip',
      description:
        'A non-semantic <div> with an onclick handler cannot be reached via the Tab key or activated with Enter/Space, blocking keyboard-only users.',
      suggestedImprovement:
        'Replace the <div> with a native <button type="button"> element and include aria-pressed to reflect active filter state.',
      exampleFix:
        '<button type="button" aria-pressed="false" class="filter-chip">Free Shipping</button>',
    },
    {
      id: 'issue-105',
      severity: 'serious',
      category: 'ARIA & Semantics',
      wcagCriterion: 'WCAG 4.1.2 (Level A)',
      title: 'Icon-only cart drawer button has no accessible name',
      affectedElement: '<button class="icon-btn"><svg aria-hidden="true">...</svg></button>',
      selector: 'header > nav > button.icon-btn',
      description:
        'When a button contains only an SVG icon and no visible text or aria-label, assistive tools announce it simply as "button" with no indication of its action.',
      suggestedImprovement:
        'Add a descriptive aria-label="Open shopping cart" to the <button> element while keeping aria-hidden="true" on the decorative icon.',
      exampleFix:
        '<button type="button" aria-label="Open shopping cart" class="icon-btn"><svg aria-hidden="true">...</svg></button>',
    },
    {
      id: 'issue-106',
      severity: 'serious',
      category: 'Focus Management',
      wcagCriterion: 'WCAG 2.4.7 (Level AA)',
      title: 'Outline removed on navigation links without replacement focus style',
      affectedElement: '<a href="/pricing" class="nav-link focus:outline-none">Pricing</a>',
      selector: 'header > nav > a.nav-link',
      description:
        'Suppressing default browser focus outlines without supplying an alternative visible focus ring makes it impossible to track keyboard navigation position.',
      suggestedImprovement:
        'Remove focus:outline-none or pair it with a clear :focus-visible ring such as focus-visible:ring-2 focus-visible:ring-blue-600.',
      exampleFix:
        '<a href="/pricing" class="nav-link focus-visible:outline-2 focus-visible:outline-blue-600">Pricing</a>',
    },
    {
      id: 'issue-107',
      severity: 'moderate',
      category: 'Heading Hierarchy',
      wcagCriterion: 'WCAG 1.3.1 (Level A)',
      title: 'Heading levels skip from <h1> directly to <h4>',
      affectedElement: '<h4 class="section-subtitle">Customer Stories</h4>',
      selector: 'main > section.testimonials > h4',
      description:
        'Jumping from <h1> to <h4> breaks the logical document outline used by screen reader users and automated page navigation shortcuts.',
      suggestedImprovement:
        'Use sequential heading elements (<h2> for major sections, <h3> for subsections) and control visual sizing with CSS classes instead of heading tags.',
      exampleFix:
        '<h2 class="text-lg font-semibold text-slate-900">Customer Stories</h2>',
    },
    {
      id: 'issue-108',
      severity: 'moderate',
      category: 'Link Clarity',
      wcagCriterion: 'WCAG 2.4.4 (Level A)',
      title: 'Ambiguous "Read more" link lacks surrounding context',
      affectedElement: '<a href="/guides/returns" class="text-blue-600">Read more</a>',
      selector: 'section.faq > article > a',
      description:
        'Generic link labels like "Read more" or "Click here" are unhelpful when viewed in a screen reader link directory out of visual context.',
      suggestedImprovement:
        'Use descriptive link text such as "Read our return and refund policy" or add visually hidden context via sr-only text.',
      exampleFix:
        '<a href="/guides/returns" class="text-blue-600">Read more <span class="sr-only">about return and refund policies</span></a>',
    },
    {
      id: 'issue-109',
      severity: 'minor',
      category: 'Document Landmarks',
      wcagCriterion: 'WCAG 1.3.1 (Level A)',
      title: 'Promotional banner sits outside top-level landmark regions',
      affectedElement: '<div class="announcement-bar">Free shipping on orders over $50</div>',
      selector: 'body > div.announcement-bar',
      description:
        'Content placed outside <header>, <main>, <nav>, or <aside> landmarks can be harder to locate when navigating by landmarks.',
      suggestedImprovement:
        'Move the announcement inside <header> or wrap it in a labeled <aside aria-label="Store announcements"> landmark.',
      exampleFix:
        '<aside aria-label="Store announcements" class="announcement-bar">Free shipping on orders over $50</aside>',
    },
  ],
};
