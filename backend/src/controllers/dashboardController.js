import { prisma } from '../config/prisma.js';
import { SCORING_METHODOLOGY } from '../services/accessibility/scoring.js';
import { asyncHandler } from '../utils/errors.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [websitesCount, completedScans, recentScans, groupedRules] = await Promise.all([
    prisma.website.count({ where: { userId } }),
    prisma.scan.findMany({
      where: { userId, status: 'COMPLETED' },
      select: {
        accessibilityScore: true,
        totalIssues: true,
        criticalIssues: true,
        seriousIssues: true,
        moderateIssues: true,
        minorIssues: true,
      },
    }),
    prisma.scan.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        website: {
          select: { id: true, url: true, domain: true },
        },
      },
    }),
    prisma.accessibilityIssue.groupBy({
      by: ['ruleId', 'impact'],
      where: {
        scan: {
          userId,
          status: 'COMPLETED',
        },
      },
      _count: { _all: true },
      orderBy: {
        _count: {
          ruleId: 'desc',
        },
      },
      take: 6,
    }),
  ]);

  let totalIssuesDetected = 0;
  let scoreSum = 0;
  let scoreCount = 0;
  const severityTotals = {
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0,
  };

  for (const scan of completedScans) {
    totalIssuesDetected += scan.totalIssues;
    severityTotals.critical += scan.criticalIssues;
    severityTotals.serious += scan.seriousIssues;
    severityTotals.moderate += scan.moderateIssues;
    severityTotals.minor += scan.minorIssues;
    if (typeof scan.accessibilityScore === 'number') {
      scoreSum += scan.accessibilityScore;
      scoreCount += 1;
    }
  }

  const averageAccessibilityScore = scoreCount > 0 ? Math.round(scoreSum / scoreCount) : null;

  const issueDistribution = groupedRules.map((row) => ({
    ruleId: row.ruleId,
    impact: row.impact,
    count: row._count._all,
    percentage:
      totalIssuesDetected > 0
        ? Math.round((row._count._all / totalIssuesDetected) * 100)
        : 0,
  }));

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalWebsitesScanned: websitesCount,
        completedScansCount: completedScans.length,
        totalIssuesDetected,
        averageAccessibilityScore,
        severityTotals,
      },
      issueDistribution,
      recentScans,
      scoringMethodology: SCORING_METHODOLOGY,
    },
  });
});
