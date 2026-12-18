import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { SCORING_METHODOLOGY } from '../services/accessibility/scoring.js';
import { enqueueScan } from '../services/scanner/scanQueue.js';
import { checkUrlReachability } from '../services/scanner/urlSecurity.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { createScanSchema } from '../utils/validation.js';

export const createScan = asyncHandler(async (req, res) => {
  const parsed = createScanSchema.parse(req.body);
  const maxPages = parsed.maxPages
    ? Math.min(parsed.maxPages, env.scanMaxPages)
    : env.scanMaxPages;

  const { reachableUrl, domain } = await checkUrlReachability(parsed.url);

  const website = await prisma.website.upsert({
    where: {
      userId_url: {
        userId: req.user.id,
        url: reachableUrl,
      },
    },
    update: { domain },
    create: {
      userId: req.user.id,
      url: reachableUrl,
      domain,
    },
  });

  // Prevent duplicate active scans for the same website by the same user
  const activeScan = await prisma.scan.findFirst({
    where: {
      userId: req.user.id,
      websiteId: website.id,
      status: { in: ['PENDING', 'RUNNING'] },
    },
    select: { id: true, status: true },
  });

  if (activeScan) {
    throw new AppError(
      409,
      'A scan for this website is already in progress.',
      'SCAN_IN_PROGRESS',
      { scanId: activeScan.id, status: activeScan.status },
    );
  }

  const scan = await prisma.scan.create({
    data: {
      userId: req.user.id,
      websiteId: website.id,
      status: 'PENDING',
      maxPages,
    },
    include: {
      website: {
        select: { id: true, url: true, domain: true },
      },
    },
  });

  enqueueScan(scan.id);

  res.status(202).json({
    success: true,
    data: {
      scan,
      scoringMethodology: SCORING_METHODOLOGY,
    },
  });
});

export const listScans = asyncHandler(async (req, res) => {
  const scans = await prisma.scan.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      website: {
        select: { id: true, url: true, domain: true },
      },
    },
  });

  res.status(200).json({
    success: true,
    data: { scans },
  });
});

export const getScanById = asyncHandler(async (req, res) => {
  const scan = await prisma.scan.findUnique({
    where: { id: req.params.id },
    include: {
      website: {
        select: { id: true, url: true, domain: true },
      },
      issues: {
        orderBy: [{ impact: 'asc' }, { ruleId: 'asc' }],
      },
    },
  });

  if (!scan) {
    throw new AppError(404, 'Scan not found.', 'SCAN_NOT_FOUND');
  }

  if (scan.userId !== req.user.id) {
    throw new AppError(403, 'You do not have permission to view this scan.', 'FORBIDDEN');
  }

  res.status(200).json({
    success: true,
    data: {
      scan,
      scoringMethodology: SCORING_METHODOLOGY,
    },
  });
});

export const getScanStatus = asyncHandler(async (req, res) => {
  const scan = await prisma.scan.findUnique({
    where: { id: req.params.id },
    select: {
      id: true,
      userId: true,
      status: true,
      accessibilityScore: true,
      totalIssues: true,
      criticalIssues: true,
      seriousIssues: true,
      moderateIssues: true,
      minorIssues: true,
      maxPages: true,
      pagesScanned: true,
      pagesFailed: true,
      pageResults: true,
      errorMessage: true,
      startedAt: true,
      completedAt: true,
      createdAt: true,
      website: {
        select: { id: true, url: true, domain: true },
      },
    },
  });

  if (!scan) {
    throw new AppError(404, 'Scan not found.', 'SCAN_NOT_FOUND');
  }

  if (scan.userId !== req.user.id) {
    throw new AppError(403, 'You do not have permission to view this scan.', 'FORBIDDEN');
  }

  const { userId: _omitUserId, ...publicStatus } = scan;

  res.status(200).json({
    success: true,
    data: { scan: publicStatus },
  });
});

export const deleteScan = asyncHandler(async (req, res) => {
  const scan = await prisma.scan.findUnique({
    where: { id: req.params.id },
    select: { id: true, userId: true, status: true },
  });

  if (!scan) {
    throw new AppError(404, 'Scan not found.', 'SCAN_NOT_FOUND');
  }

  if (scan.userId !== req.user.id) {
    throw new AppError(403, 'You do not have permission to delete this scan.', 'FORBIDDEN');
  }

  if (scan.status === 'RUNNING') {
    throw new AppError(409, 'Cannot delete a scan while it is actively running.', 'SCAN_RUNNING');
  }

  await prisma.scan.delete({ where: { id: scan.id } });

  res.status(200).json({
    success: true,
    data: { message: 'Scan deleted successfully.' },
  });
});
