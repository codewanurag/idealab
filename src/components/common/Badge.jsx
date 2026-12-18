const TONES = {
  neutral: 'bg-stone-100 text-stone-700 border-stone-200',
  coral: 'bg-[#fff3ef] text-[#b93c24] border-[#f6d2c7]',
  blue: 'bg-[#fff3ef] text-[#b93c24] border-[#f6d2c7]',
  green: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
};

export function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
