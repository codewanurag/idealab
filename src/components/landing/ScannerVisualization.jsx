import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { AnimatedCounter, EASE_PREMIUM } from '../motion/MotionPrimitives';

const SCAN_STATES = [
  { key: 'contrast', status: 'Analyzing contrast', score: 84, note: 'Button text 2.6:1 · Below 4.5:1 AA' },
  { key: 'alt', status: 'Checking alt text', score: 82, note: 'Hero image missing alt attribute' },
  { key: 'label', status: 'Verifying form labels', score: 82, note: 'Email input missing <label>' },
];

export function ScannerVisualization({ previewUrl = 'https://acme-commerce.example.com' }) {
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (shouldReduceMotion || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SCAN_STATES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion, paused]);

  const current = SCAN_STATES[activeIndex];

  return (
    <motion.div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      whileHover={shouldReduceMotion ? undefined : { y: -2 }}
      transition={{ duration: 0.25, ease: EASE_PREMIUM }}
      className="mx-auto w-full max-w-4xl"
      aria-label="Central accessibility scanner product visualization"
    >
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-[0_24px_60px_-24px_rgba(24,24,27,0.12)]">
        {/* Browser Chrome */}
        <div className="flex items-center justify-between border-b border-stone-200/80 bg-[#f7f4ef] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300" />
          </div>

          <div className="mx-4 flex max-w-sm flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1 font-mono text-[11px] text-stone-600">
            <Lock className="h-3 w-3 text-stone-400" aria-hidden="true" />
            <span className="truncate">{previewUrl}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] font-medium text-stone-500 sm:inline">Demo Preview</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-stone-900 tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e2583e]" aria-hidden="true" />
              Score <AnimatedCounter value={current.score} />
            </span>
          </div>
        </div>

        {/* Simulated Webpage Canvas */}
        <div className="relative bg-[#faf8f5]/50 p-5 sm:p-8">
          {/* Subtle Vertical Scanning Line */}
          {!shouldReduceMotion && (
            <motion.div
              aria-hidden="true"
              animate={{ top: ['8%', '86%', '8%'] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute right-0 left-0 z-20"
            >
              <div className="h-px w-full bg-gradient-to-r from-transparent via-[#e2583e]/80 to-transparent" />
              <div className="h-6 w-full bg-gradient-to-b from-[#e2583e]/8 to-transparent" />
            </motion.div>
          )}

          {/* Simulated Minimal Site */}
          <div className="mx-auto max-w-3xl space-y-5 rounded-xl border border-stone-200/80 bg-white p-5 sm:p-7">
            {/* Site Nav */}
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 rounded-sm bg-stone-900" />
                <div className="h-2.5 w-20 rounded bg-stone-200" />
              </div>
              <div className="flex items-center gap-4">
                <div className="h-2 w-12 rounded bg-stone-200" />
                <div className="h-2 w-12 rounded bg-stone-200" />
              </div>
            </div>

            {/* Site Content + Highlighted Issue Regions */}
            <div className="grid gap-6 md:grid-cols-12 md:items-center">
              <div className="space-y-3 md:col-span-7">
                <div className="h-4 w-4/5 rounded bg-stone-800" />
                <div className="h-2.5 w-full rounded bg-stone-200" />
                <div className="h-2.5 w-3/4 rounded bg-stone-200" />

                {/* Highlight 1: Contrast */}
                <button
                  type="button"
                  onClick={() => setActiveIndex(0)}
                  onMouseEnter={() => setActiveIndex(0)}
                  className={`mt-2 flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                    activeIndex === 0
                      ? 'border-[#e2583e] bg-[#fff7f4]'
                      : 'border-stone-200 bg-stone-50 hover:border-stone-300'
                  }`}
                >
                  <span className="rounded bg-stone-200 px-2.5 py-1 text-[11px] font-medium text-stone-500">
                    Compare plans
                  </span>
                  <span className="text-[11px] font-medium text-[#b93c24]">
                    Contrast 2.6:1
                  </span>
                </button>
              </div>

              {/* Highlight 2: Alt Text */}
              <button
                type="button"
                onClick={() => setActiveIndex(1)}
                onMouseEnter={() => setActiveIndex(1)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors md:col-span-5 cursor-pointer ${
                  activeIndex === 1
                    ? 'border-[#e2583e] bg-[#fff7f4]'
                    : 'border-stone-200 bg-stone-50 hover:border-stone-300'
                }`}
              >
                <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-stone-300 bg-white font-mono text-[11px] text-stone-400">
                  &lt;img src=&quot;hero.png&quot; /&gt;
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px]">
                  <span className="text-stone-500">Image element</span>
                  <span className="font-medium text-[#b93c24]">Missing alt</span>
                </div>
              </button>
            </div>

            {/* Highlight 3: Form Label */}
            <button
              type="button"
              onClick={() => setActiveIndex(2)}
              onMouseEnter={() => setActiveIndex(2)}
              className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                activeIndex === 2
                  ? 'border-[#e2583e] bg-[#fff7f4]'
                  : 'border-stone-200 bg-stone-50 hover:border-stone-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="rounded-md border border-stone-200 bg-white px-2.5 py-1 text-[11px] text-stone-400">
                  Enter your email
                </span>
                <span className="rounded-md bg-stone-900 px-2.5 py-1 text-[11px] font-medium text-white">
                  Subscribe
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#b93c24]">Missing &lt;label&gt;</span>
            </button>
          </div>
        </div>

        {/* Minimal Status Bar */}
        <div className="flex flex-col gap-2 border-t border-stone-200/80 bg-white px-5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#e2583e]" aria-hidden="true" />
            <AnimatePresence mode="wait">
              <motion.span
                key={current.key}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                transition={{ duration: 0.18 }}
                className="font-medium text-stone-900"
              >
                {current.status}
              </motion.span>
            </AnimatePresence>
            <span className="text-stone-300" aria-hidden="true">·</span>
            <span className="text-stone-600">{current.note}</span>
          </div>

          <span className="font-mono text-[11px] text-stone-500">WCAG 2.1 AA · 34 checks</span>
        </div>
      </div>
    </motion.div>
  );
}
