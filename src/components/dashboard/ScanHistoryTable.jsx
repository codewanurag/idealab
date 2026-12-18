import { ExternalLink, FileSearch, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Badge } from '../common/Badge';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';
import { getScoreTone } from '../../utils/formatters';

function getStatusBadge(status) {
  if (status === 'COMPLETED') return <Badge tone="green">Completed</Badge>;
  if (status === 'RUNNING') return <Badge tone="coral">Running</Badge>;
  if (status === 'PENDING') return <Badge tone="amber">Pending</Badge>;
  return <Badge tone="red">Failed</Badge>;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ScanHistoryTable({ scans = [], onDeleteScan }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
      <table className="w-full min-w-[720px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-stone-200 bg-[#faf8f5] text-xs font-semibold uppercase tracking-wider text-stone-500">
            <th scope="col" className="px-4 py-3">
              Website URL
            </th>
            <th scope="col" className="px-4 py-3">
              Status
            </th>
            <th scope="col" className="px-4 py-3">
              Pages
            </th>
            <th scope="col" className="px-4 py-3">
              Score
            </th>
            <th scope="col" className="px-4 py-3">
              Issues
            </th>
            <th scope="col" className="px-4 py-3">
              Started
            </th>
            <th scope="col" className="px-4 py-3 text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-200/80">
          {scans.map((scan) => {
            const hasScore = typeof scan.accessibilityScore === 'number';
            const tone = getScoreTone(scan.accessibilityScore ?? 0);
            const url = scan.website?.url || '—';

            return (
              <tr key={scan.id} className="transition-colors hover:bg-[#faf8f5]/70">
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2 font-mono text-xs font-medium text-stone-900">
                    <span className="max-w-[260px] truncate" title={url}>
                      {url}
                    </span>
                    <ExternalLink className="h-3 w-3 shrink-0 text-stone-400" aria-hidden="true" />
                  </div>
                </td>
                <td className="px-4 py-3.5">{getStatusBadge(scan.status)}</td>
                <td className="px-4 py-3.5 font-mono text-xs text-stone-600">
                  {scan.pagesScanned}/{scan.maxPages}
                </td>
                <td className="px-4 py-3.5">
                  {hasScore ? (
                    <div className="flex items-center gap-2.5">
                      <span className={`font-semibold tabular-nums ${tone.textClass}`}>
                        {scan.accessibilityScore}/100
                      </span>
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-stone-100" aria-hidden="true">
                        <motion.div
                          initial={shouldReduceMotion ? { width: `${scan.accessibilityScore}%` } : { width: 0 }}
                          whileInView={{ width: `${scan.accessibilityScore}%` }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.5, ease: EASE_PREMIUM }}
                          className={`h-full rounded-full ${tone.barClass}`}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-stone-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  {scan.status === 'COMPLETED' ? (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-medium text-stone-800">{scan.totalIssues} total</span>
                      {scan.criticalIssues > 0 && (
                        <span className="rounded bg-red-50 px-1.5 py-0.5 font-medium text-red-700">
                          {scan.criticalIssues} critical
                        </span>
                      )}
                    </div>
                  ) : scan.status === 'FAILED' ? (
                    <span className="block max-w-[180px] truncate text-xs text-red-600" title={scan.errorMessage}>
                      {scan.errorMessage || 'Scan failed'}
                    </span>
                  ) : (
                    <span className="text-xs text-stone-400">In progress</span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-xs text-stone-500">
                  {formatDate(scan.startedAt || scan.createdAt)}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Link
                      to={`/results/${scan.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 hover:text-stone-900"
                    >
                      <FileSearch className="h-3.5 w-3.5 text-[#e2583e]" aria-hidden="true" />
                      View
                    </Link>
                    {onDeleteScan && scan.status !== 'RUNNING' && (
                      <button
                        type="button"
                        onClick={() => onDeleteScan(scan.id)}
                        aria-label={`Delete scan for ${url}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
