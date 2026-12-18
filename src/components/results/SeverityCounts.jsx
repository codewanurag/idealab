import { motion, useReducedMotion } from 'framer-motion';
import { AnimatedCounter } from '../motion/MotionPrimitives';
import { SEVERITY_META } from '../../utils/formatters';

const SEVERITY_ORDER = ['critical', 'serious', 'moderate', 'minor'];

export function SeverityCounts({ counts, activeSeverity, onSelectSeverity }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4" role="group" aria-label="Filter issues by severity">
      {SEVERITY_ORDER.map((key) => {
        const meta = SEVERITY_META[key];
        const count = counts?.[key] ?? 0;
        const isActive = activeSeverity === key;

        return (
          <motion.button
            key={key}
            type="button"
            whileHover={shouldReduceMotion ? undefined : { y: -2 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
            transition={{ duration: 0.14 }}
            onClick={() => onSelectSeverity(isActive ? 'all' : key)}
            aria-pressed={isActive}
            className={`rounded-2xl border border-l-4 bg-white p-4 text-left transition-colors cursor-pointer ${
              meta.cardAccentClass
            } ${
              isActive
                ? 'border-[#e2583e] ring-1 ring-[#e2583e]'
                : 'border-stone-200 hover:border-stone-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-stone-600">{meta.label} Issues</span>
              <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 tabular-nums">
              <AnimatedCounter value={count} />
            </p>
            <p className="mt-1 text-[11px] text-stone-500">
              {isActive ? 'Showing filtered results' : 'Click to filter'}
            </p>
          </motion.button>
        );
      })}
    </div>
  );
}
