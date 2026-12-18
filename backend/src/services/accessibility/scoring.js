/**
 * Deterministic accessibility scoring methodology.
 *
 * Produces an indicative 0-100 automated accessibility score based on:
 * 1. Distinct failing WCAG rules weighted by axe-core impact (critical > serious > moderate > minor).
 * 2. Logarithmic frequency scaling per rule so repeated elements increase penalty without
 *    linearly exploding the score from a single repeated template element.
 * 3. Mild page-count normalization for multi-page scans.
 *
 * Note: Automated testing cannot verify every WCAG criterion (such as manual keyboard UX,
 * meaningful alt text quality, or cognitive clarity). This score is an indicative automated
 * metric, not an official WCAG compliance certification.
 */

const IMPACT_BASE_WEIGHT = {
  critical: 12,
  serious: 7,
  moderate: 3.5,
  minor: 1.5,
};

const IMPACT_RULE_CAP = {
  critical: 24,
  serious: 15,
  moderate: 8,
  minor: 4,
};

const IMPACT_RANK = {
  critical: 4,
  serious: 3,
  moderate: 2,
  minor: 1,
};

export const SCORING_METHODOLOGY =
  'Indicative 0-100 automated score calculated deterministically from failing axe-core rules weighted by impact (critical, serious, moderate, minor) with logarithmic element-frequency scaling. Automated checks cover a subset of WCAG criteria and do not constitute official compliance certification.';

export function calculateAccessibilityScore(issues = [], pagesScanned = 1) {
  if (!issues || issues.length === 0) {
    return 100;
  }

  const ruleMap = new Map();

  for (const issue of issues) {
    const impact = IMPACT_BASE_WEIGHT[issue.impact] ? issue.impact : 'minor';
    const existing = ruleMap.get(issue.ruleId);

    if (!existing) {
      ruleMap.set(issue.ruleId, {
        ruleId: issue.ruleId,
        impact,
        nodeCount: 1,
      });
    } else {
      existing.nodeCount += 1;
      if ((IMPACT_RANK[impact] || 1) > (IMPACT_RANK[existing.impact] || 1)) {
        existing.impact = impact;
      }
    }
  }

  let rawPenalty = 0;
  for (const entry of ruleMap.values()) {
    const baseWeight = IMPACT_BASE_WEIGHT[entry.impact] || IMPACT_BASE_WEIGHT.minor;
    const cap = IMPACT_RULE_CAP[entry.impact] || IMPACT_RULE_CAP.minor;
    const frequencyMultiplier = 1 + Math.log2(Math.min(entry.nodeCount, 32)) * 0.35;
    const rulePenalty = Math.min(cap, baseWeight * frequencyMultiplier);
    rawPenalty += rulePenalty;
  }

  const pageFactor = 1 + Math.log2(Math.max(1, pagesScanned)) * 0.25;
  const scaledPenalty = rawPenalty / pageFactor;

  return Math.max(0, Math.min(100, Math.round(100 - scaledPenalty)));
}
