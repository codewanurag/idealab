import { motion, useReducedMotion } from 'framer-motion';
import { Card } from '../common/Card';
import { EASE_PREMIUM, ScoreGauge } from '../motion/MotionPrimitives';

export function DashboardCharts({ stats, issueDistribution = [] }) {
  const shouldReduceMotion = useReducedMotion();
  const severityTotals = stats?.severityTotals || {
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0,
  };

  const severityRows = [
    { label: 'Critical', count: severityTotals.critical, color: 'bg-red-600' },
    { label: 'Serious', count: severityTotals.serious, color: 'bg-[#e2583e]' },
    { label: 'Moderate', count: severityTotals.moderate, color: 'bg-amber-500' },
    { label: 'Minor', count: severityTotals.minor, color: 'bg-stone-400' },
  ];

  const totalSeverityCount = Math.max(
    1,
    severityTotals.critical + severityTotals.serious + severityTotals.moderate + severityTotals.minor,
  );

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Accessibility Score & Severity Breakdown */}
      <Card className="lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">Average Accessibility Score</h2>
            <p className="text-xs text-stone-500">Indicative automated score across scans</p>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
          <ScoreGauge
            score={stats?.averageAccessibilityScore ?? 0}
            size={108}
            strokeWidth={8}
            label="Avg Score"
          />

          <div className="w-full flex-1 space-y-3">
            {severityRows.map((item, idx) => {
              const pct = Math.round((item.count / totalSeverityCount) * 100);
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-700">{item.label}</span>
                    <span className="font-mono text-stone-500">{item.count}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <motion.div
                      initial={shouldReduceMotion ? { width: `${pct}%` } : { width: 0 }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_PREMIUM }}
                      className={`h-full rounded-full ${item.color}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Top Detected Rules Distribution */}
      <Card className="lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">Top Detected Rules</h2>
            <p className="text-xs text-stone-500">Most frequent axe-core violations across your scans</p>
          </div>
          <span className="font-mono text-xs text-stone-500">
            {stats?.totalIssuesDetected ?? 0} total issues
          </span>
        </div>

        {issueDistribution.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-stone-200 bg-[#faf8f5] px-4 py-8 text-center text-xs text-stone-500">
            No accessibility violations have been recorded across your completed scans.
          </div>
        ) : (
          <div className="mt-5 space-y-3.5">
            {issueDistribution.map((cat, idx) => {
              const barColor =
                cat.impact === 'critical'
                  ? 'bg-red-600'
                  : cat.impact === 'serious'
                    ? 'bg-[#e2583e]'
                    : cat.impact === 'moderate'
                      ? 'bg-amber-500'
                      : 'bg-stone-400';

              return (
                <div key={`${cat.ruleId}-${cat.impact}`} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <span className="col-span-5 truncate font-mono font-medium text-stone-700" title={cat.ruleId}>
                    {cat.ruleId}
                  </span>
                  <div className="col-span-5 h-2 overflow-hidden rounded-full bg-stone-100">
                    <motion.div
                      initial={shouldReduceMotion ? { width: `${Math.max(4, cat.percentage)}%` } : { width: 0 }}
                      whileInView={{ width: `${Math.max(4, cat.percentage)}%` }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_PREMIUM }}
                      className={`h-full rounded-full ${barColor}`}
                    />
                  </div>
                  <span className="col-span-2 text-right font-mono text-stone-600">
                    {cat.count} ({cat.percentage}%)
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
