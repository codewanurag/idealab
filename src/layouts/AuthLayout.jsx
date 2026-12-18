import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Logo } from '../components/common/Logo';
import { EASE_PREMIUM, ScoreGauge } from '../components/motion/MotionPrimitives';

const SAMPLE_CHECKS = [
  { label: 'Color contrast (WCAG 1.4.3)', status: 'Passed', tone: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
  { label: 'Form labels (WCAG 1.3.1)', status: 'Flagged', tone: 'text-[#b93c24] bg-[#fff3ef] border-[#f6d2c7]' },
  { label: 'Keyboard focus (WCAG 2.4.7)', status: 'Passed', tone: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
];

export function AuthLayout({ children, title, subtitle }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="grid min-h-screen bg-[#faf8f5] text-stone-900 lg:grid-cols-12">
      {/* Left Column — Form Side */}
      <div className="flex flex-col justify-between px-4 py-6 sm:px-8 lg:col-span-6 lg:px-12">
        <header className="flex items-center justify-between">
          <Logo to="/" />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Home
          </Link>
        </header>

        <main id="main-content" className="mx-auto my-10 w-full max-w-md">
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_PREMIUM }}
          >
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-stone-900">{title}</h1>
              {subtitle && <p className="mt-2 text-sm text-stone-600">{subtitle}</p>}
            </div>

            <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-[0_6px_24px_-12px_rgba(24,24,27,0.06)] sm:p-8">
              {children}
            </div>
          </motion.div>
        </main>

        <footer className="text-xs text-stone-500">
          Phase 1 UI Preview · Backend auth connects in Phase 2.
        </footer>
      </div>

      {/* Right Column — Minimal Visual Panel */}
      <aside
        aria-label="AccessCheck AI sample preview"
        className="relative hidden border-l border-stone-200/80 bg-[#f4efe7] lg:col-span-6 lg:flex lg:flex-col lg:justify-center lg:px-12 xl:px-16"
      >
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1, ease: EASE_PREMIUM }}
          className="mx-auto w-full max-w-md space-y-6"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e2583e]" aria-hidden="true" />
            WCAG 2.1 &amp; 2.2
          </span>

          <h2 className="text-2xl font-semibold tracking-tight text-stone-900">
            Accessibility clarity for every release.
          </h2>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-[0_16px_40px_-20px_rgba(24,24,27,0.1)]">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div>
                <p className="text-xs text-stone-500">Sample Audit</p>
                <p className="mt-0.5 font-mono text-xs font-medium text-stone-900">
                  https://docs.northstar.example.org
                </p>
              </div>
              <ScoreGauge score={94} size={74} strokeWidth={7} label="Demo" />
            </div>

            <div className="mt-4 space-y-2.5">
              {SAMPLE_CHECKS.map((check) => (
                <div
                  key={check.label}
                  className="flex items-center justify-between gap-2 rounded-xl border border-stone-200/80 bg-[#faf8f5] px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 font-medium text-stone-700">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#e2583e]" aria-hidden="true" />
                    {check.label}
                  </span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${check.tone}`}>
                    {check.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </aside>
    </div>
  );
}
