import { useState } from 'react';
import { ChevronDown, ChevronUp, Code, ExternalLink, Lightbulb } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Card } from '../common/Card';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';
import { SEVERITY_META } from '../../utils/formatters';

export function IssueCard({ issue }) {
  const [expanded, setExpanded] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const meta = SEVERITY_META[issue.impact] || SEVERITY_META.minor;

  return (
    <Card padding="p-5" className={`border-l-4 transition-colors hover:border-stone-300 ${meta.cardAccentClass}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
              {meta.label}
            </span>
            <span className="rounded-md border border-stone-200 bg-[#faf8f5] px-2 py-0.5 font-mono text-xs font-medium text-stone-700">
              {issue.ruleId}
            </span>
            {Array.isArray(issue.wcagTags) &&
              issue.wcagTags.slice(0, 3).map((tag) => (
                <span key={tag} className="font-mono text-[11px] text-stone-500">
                  {tag}
                </span>
              ))}
          </div>
          <h3 className="pt-0.5 text-base font-semibold text-stone-900">{issue.help}</h3>
          {issue.pageUrl && (
            <p className="break-all font-mono text-[11px] text-stone-500">Page: {issue.pageUrl}</p>
          )}
        </div>

        {issue.helpUrl && (
          <a
            href={issue.helpUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-stone-900"
          >
            WCAG / Axe Docs
            <ExternalLink className="h-3 w-3 text-stone-400" aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
            <Code className="h-3.5 w-3.5" aria-hidden="true" />
            Affected HTML Element
          </p>
          <pre className="overflow-x-auto rounded-xl border border-stone-200 bg-stone-900 px-3.5 py-2.5 font-mono text-xs text-stone-100">
            <code>{issue.htmlSnippet}</code>
          </pre>
          {issue.affectedElement && (
            <p className="mt-1.5 break-all font-mono text-[11px] text-stone-500">
              Selector: {issue.affectedElement}
            </p>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-[#faf8f5] p-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Why It Matters
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-700">{issue.description}</p>
          </div>

          <div className="rounded-xl border border-[#f6d2c7] bg-[#fff7f4] p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b93c24]">
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              Suggested Improvement
            </p>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-stone-700">
              {issue.failureSummary}
            </p>
          </div>
        </div>

        {Array.isArray(issue.wcagTags) && issue.wcagTags.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#b93c24] hover:underline cursor-pointer"
            >
              {expanded ? (
                <>
                  Hide all WCAG &amp; rule tags
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              ) : (
                <>
                  View all WCAG &amp; rule tags ({issue.wcagTags.length})
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              )}
            </button>

            <AnimatePresence>
              {expanded && (
                <motion.div
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: EASE_PREMIUM }}
                  className="mt-2 flex flex-wrap gap-1.5 overflow-hidden pt-1"
                >
                  {issue.wcagTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-stone-200 bg-white px-2 py-0.5 font-mono text-[11px] text-stone-600"
                    >
                      {tag}
                    </span>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </Card>
  );
}
