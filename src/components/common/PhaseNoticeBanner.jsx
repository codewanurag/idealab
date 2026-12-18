import { Info } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';

export function PhaseNoticeBanner({ title, message, action, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE_PREMIUM }}
      className={`flex flex-col gap-3 rounded-xl border border-[#f0d2c8] bg-[#fff7f4] px-4 py-3.5 text-sm text-stone-800 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#e2583e]" aria-hidden="true" />
        <div>
          {title && <p className="font-semibold text-stone-900">{title}</p>}
          <p className="text-stone-600">{message}</p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </motion.div>
  );
}
