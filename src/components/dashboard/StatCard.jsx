import { Card } from '../common/Card';
import { AnimatedCounter } from '../motion/MotionPrimitives';

export function StatCard({ label, value, suffix = '', helper, icon: Icon }) {
  const isNumber = typeof value === 'number';

  return (
    <Card padding="p-5" className="flex flex-col justify-between transition-colors hover:border-stone-300">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-stone-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 tabular-nums">
            {isNumber ? <AnimatedCounter value={value} suffix={suffix} /> : value}
          </p>
        </div>
        {Icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-[#faf8f5] text-stone-600">
            <Icon className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
        )}
      </div>
      {helper && <p className="mt-3 text-xs text-stone-500">{helper}</p>}
    </Card>
  );
}
