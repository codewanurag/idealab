import { prisma } from '../config/prisma.js';
import { resolveAndVerifyPublicUrl } from '../services/scanner/urlSecurity.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { createWebsiteSchema } from '../utils/validation.js';

export const listWebsites = asyncHandler(async (req, res) => {
  const websites = await prisma.website.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      scans: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: {
          id: true,
          status: true,
          accessibilityScore: true,
          totalIssues: true,
          completedAt: true,
          createdAt: true,
        },
      },
    },
  });

  res.status(200).json({
    success: true,
    data: { websites },
  });
});

export const createWebsite = asyncHandler(async (req, res) => {
  const parsed = createWebsiteSchema.parse(req.body);
  const { normalizedUrl, hostname } = await resolveAndVerifyPublicUrl(parsed.url);

  const website = await prisma.website.upsert({
    where: {
      userId_url: {
        userId: req.user.id,
        url: normalizedUrl,
      },
    },
    update: {},
    create: {
      userId: req.user.id,
      url: normalizedUrl,
      domain: hostname,
    },
  });

  res.status(201).json({
    success: true,
    data: { website },
  });
});

export const deleteWebsite = asyncHandler(async (req, res) => {
  const website = await prisma.website.findUnique({
    where: { id: req.params.id },
    select: { id: true, userId: true },
  });

  if (!website) {
    throw new AppError(404, 'Website not found.', 'WEBSITE_NOT_FOUND');
  }

  if (website.userId !== req.user.id) {
    throw new AppError(403, 'You do not have permission to delete this website.', 'FORBIDDEN');
  }

  await prisma.website.delete({ where: { id: website.id } });

  res.status(200).json({
    success: true,
    data: { message: 'Website and associated scans deleted.' },
  });
});
