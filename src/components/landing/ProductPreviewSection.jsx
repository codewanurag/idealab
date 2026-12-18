import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { AnimatedCounter, EASE_PREMIUM, ScoreGauge } from '../motion/MotionPrimitives';
import { SAMPLE_RESULTS_PREVIEW } from '../../utils/mockData';
import { SEVERITY_META } from '../../utils/formatters';
import { Button } from '../common/Button';

const SEVERITIES = [
  { key: 'critical', label: 'Critical', count: SAMPLE_RESULTS_PREVIEW.counts.critical, dot: 'bg-red-600' },
  { key: 'serious', label: 'Serious', count: SAMPLE_RESULTS_PREVIEW.counts.serious, dot: 'bg-[#e2583e]' },
  { key: 'moderate', label: 'Moderate', count: SAMPLE_RESULTS_PREVIEW.counts.moderate, dot: 'bg-amber-500' },
  { key: 'minor', label: 'Minor', count: SAMPLE_RESULTS_PREVIEW.counts.minor, dot: 'bg-stone-400' },
];

export function ProductPreviewSection() {
  const shouldReduceMotion = useReducedMotion();
  const topIssues = SAMPLE_RESULTS_PREVIEW.issues.slice(0, 4);
  const highlightedFix = SAMPLE_RESULTS_PREVIEW.issues[0];

  return (
    <section className="border-b border-stone-200/80 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs font-medium text-[#e2583e]">
              Mock Data Preview
            </span>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
              Clear reports, ready for engineering.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" to="/dashboard">
              Open Dashboard
            </Button>
            <Button variant="dark" to="/results">
              View Full Results
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Single Large Dashboard Preview */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
          className="mt-10 overflow-hidden rounded-2xl border border-stone-200 bg-[#faf8f5] shadow-[0_24px_60px_-24px_rgba(24,24,27,0.1)]"
        >
          {/* Preview Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white px-5 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-medium text-stone-800">
                {SAMPLE_RESULTS_PREVIEW.websiteUrl}
              </span>
              <span className="text-xs text-stone-400">·</span>
              <span className="text-xs text-stone-500">{SAMPLE_RESULTS_PREVIEW.wcagStandard}</span>
            </div>
            <span className="rounded-full border border-[#f6d2c7] bg-[#fff3ef] px-2.5 py-0.5 text-[11px] font-medium text-[#b93c24]">
              Mock Data
            </span>
          </div>

          {/* Preview Body */}
          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-12">
            {/* Score + Severity */}
            <div className="space-y-5 lg:col-span-4">
              <div className="flex items-center gap-5 rounded-2xl border border-stone-200 bg-white p-5">
                <ScoreGauge
                  score={SAMPLE_RESULTS_PREVIEW.overallScore}
                  size={96}
                  strokeWidth={8}
                  label="Score"
                />
                <div>
                  <p className="text-xs font-medium text-stone-500">Accessibility Score</p>
                  <p className="mt-1 text-sm font-semibold text-stone-900">Needs Improvement</p>
                  <p className="mt-1 text-xs text-stone-500">14 sample violations</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {SEVERITIES.map((sev) => (
                  <div key={sev.key} className="rounded-xl border border-stone-200 bg-white p-3.5">
                    <div className="flex items-center gap-1.5 text-xs text-stone-500">
                      <span className={`h-1.5 w-1.5 rounded-full ${sev.dot}`} aria-hidden="true" />
                      {sev.label}
                    </div>
                    <p className="mt-1.5 text-xl font-semibold text-stone-900 tabular-nums">
                      <AnimatedCounter value={sev.count} />
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Detected Violations + Suggested Improvement */}
            <div className="space-y-5 lg:col-span-8">
              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <div className="border-b border-stone-100 px-5 py-3 text-xs font-semibold text-stone-700">
                  Detected Violations
                </div>
                <div className="divide-y divide-stone-100">
                  {topIssues.map((issue) => {
                    const meta = SEVERITY_META[issue.severity] || SEVERITY_META.minor;
                    return (
                      <div
                        key={issue.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-stone-900">{issue.title}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-stone-500">
                            {issue.category} · {issue.wcagCriterion}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
                          {meta.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-stone-900">Suggested Improvement</span>
                  <span className="font-mono text-stone-500">{highlightedFix.wcagCriterion}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-stone-600">
                  {highlightedFix.suggestedImprovement}
                </p>
                <pre className="mt-3 overflow-x-auto rounded-xl bg-stone-900 px-3.5 py-2.5 font-mono text-xs text-emerald-200">
                  <code>{highlightedFix.exampleFix}</code>
                </pre>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
