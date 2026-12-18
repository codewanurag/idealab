import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { runWebsiteScan } from './playwrightScanner.js';

const pendingQueue = [];
let activeWorkers = 0;

async function processScanJob(scanId) {
  const scan = await prisma.scan.findUnique({
    where: { id: scanId },
    include: { website: true },
  });

  if (!scan || scan.status !== 'PENDING') {
    return;
  }

  await prisma.scan.update({
    where: { id: scanId },
    data: {
      status: 'RUNNING',
      startedAt: new Date(),
      errorMessage: null,
    },
  });

  try {
    const result = await runWebsiteScan({
      entryUrl: scan.website.url,
      maxPages: scan.maxPages,
      onProgress: async ({ pagesScanned, pagesFailed, pageResults }) => {
        await prisma.scan.update({
          where: { id: scanId },
          data: {
            pagesScanned,
            pagesFailed,
            pageResults,
          },
        });
      },
    });

    await prisma.$transaction(async (tx) => {
      await tx.accessibilityIssue.deleteMany({ where: { scanId } });

      if (result.issues.length > 0) {
        await tx.accessibilityIssue.createMany({
          data: result.issues.map((issue) => ({
            scanId,
            pageUrl: issue.pageUrl,
            ruleId: issue.ruleId,
            impact: issue.impact,
            description: issue.description,
            help: issue.help,
            helpUrl: issue.helpUrl,
            wcagTags: issue.wcagTags,
            affectedElement: issue.affectedElement,
            htmlSnippet: issue.htmlSnippet,
            failureSummary: issue.failureSummary,
          })),
        });
      }

      await tx.scan.update({
        where: { id: scanId },
        data: {
          status: 'COMPLETED',
          accessibilityScore: result.accessibilityScore,
          totalIssues: result.totalIssues,
          criticalIssues: result.criticalIssues,
          seriousIssues: result.seriousIssues,
          moderateIssues: result.moderateIssues,
          minorIssues: result.minorIssues,
          pagesScanned: result.pagesScanned,
          pagesFailed: result.pagesFailed,
          pageResults: result.pageResults,
          completedAt: new Date(),
        },
      });
    });
  } catch (err) {
    await prisma.scan.update({
      where: { id: scanId },
      data: {
        status: 'FAILED',
        errorMessage: err?.message || 'Accessibility scan failed unexpectedly.',
        completedAt: new Date(),
      },
    });
  }
}

function drainQueue() {
  while (activeWorkers < env.scanMaxConcurrent && pendingQueue.length > 0) {
    const nextScanId = pendingQueue.shift();
    activeWorkers += 1;
    processScanJob(nextScanId)
      .catch((err) => {
        console.error(`[ScanQueue] Job ${nextScanId} crashed:`, err);
      })
      .finally(() => {
        activeWorkers -= 1;
        setImmediate(drainQueue);
      });
  }
}

export function enqueueScan(scanId) {
  if (!pendingQueue.includes(scanId)) {
    pendingQueue.push(scanId);
  }
  setImmediate(drainQueue);
}
