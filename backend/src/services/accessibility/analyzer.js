const VALID_IMPACTS = new Set(['critical', 'serious', 'moderate', 'minor']);

function normalizeImpact(impact) {
  const lower = (impact || '').toLowerCase();
  return VALID_IMPACTS.has(lower) ? lower : 'minor';
}

function truncateText(value, maxLength = 1000) {
  const str = String(value || '').trim();
  if (str.length <= maxLength) return str;
  return `${str.slice(0, maxLength - 3)}...`;
}

/**
 * Converts raw axe-core violation output for a single page into normalized issue records.
 * Preserves authentic axe-core impact classifications and rule metadata.
 */
export function extractAxeIssues(violations = [], pageUrl) {
  const extracted = [];

  for (const violation of violations) {
    const impact = normalizeImpact(violation.impact);
    const wcagTags = Array.isArray(violation.tags) ? violation.tags : [];
    const nodes = Array.isArray(violation.nodes) && violation.nodes.length > 0 ? violation.nodes : [null];

    for (const node of nodes) {
      const targetList = Array.isArray(node?.target) ? node.target : [];
      const affectedElement = targetList.length > 0 ? targetList.join(', ') : 'document';
      const htmlSnippet = truncateText(node?.html || '<unavailable>', 1000);
      const failureSummary = truncateText(
        node?.failureSummary || violation.help || violation.description,
        1500,
      );

      extracted.push({
        pageUrl,
        ruleId: violation.id,
        impact,
        description: violation.description || violation.help,
        help: violation.help || violation.id,
        helpUrl: violation.helpUrl || 'https://dequeuniversity.com/rules/axe/',
        wcagTags,
        affectedElement: truncateText(affectedElement, 500),
        htmlSnippet,
        failureSummary,
      });
    }
  }

  return extracted;
}

export function summarizeSeverityCounts(issues = []) {
  const counts = {
    totalIssues: issues.length,
    criticalIssues: 0,
    seriousIssues: 0,
    moderateIssues: 0,
    minorIssues: 0,
  };

  for (const issue of issues) {
    if (issue.impact === 'critical') counts.criticalIssues += 1;
    else if (issue.impact === 'serious') counts.seriousIssues += 1;
    else if (issue.impact === 'moderate') counts.moderateIssues += 1;
    else counts.minorIssues += 1;
  }

  return counts;
}
