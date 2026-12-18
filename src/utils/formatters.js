/**
 * Formatting and status badge helpers.
 */

export function getScoreTone(score) {
  if (score >= 90) {
    return {
      label: 'Good',
      textClass: 'text-emerald-800',
      bgClass: 'bg-emerald-50',
      borderClass: 'border-emerald-200',
      barClass: 'bg-emerald-700',
    };
  }
  if (score >= 75) {
    return {
      label: 'Needs Improvement',
      textClass: 'text-[#b93c24]',
      bgClass: 'bg-[#fff3ef]',
      borderClass: 'border-[#f6d2c7]',
      barClass: 'bg-[#e2583e]',
    };
  }
  return {
    label: 'At Risk',
    textClass: 'text-red-700',
    bgClass: 'bg-red-50',
    borderClass: 'border-red-200',
    barClass: 'bg-red-600',
  };
}

export const SEVERITY_META = {
  critical: {
    label: 'Critical',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-600',
    cardAccentClass: 'border-l-red-600',
  },
  serious: {
    label: 'Serious',
    badgeClass: 'bg-[#fff3ef] text-[#b93c24] border-[#f6d2c7]',
    dotClass: 'bg-[#e2583e]',
    cardAccentClass: 'border-l-[#e2583e]',
  },
  moderate: {
    label: 'Moderate',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    cardAccentClass: 'border-l-amber-500',
  },
  minor: {
    label: 'Minor',
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-200',
    dotClass: 'bg-stone-400',
    cardAccentClass: 'border-l-stone-400',
  },
};
