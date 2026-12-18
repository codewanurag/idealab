import { Calendar, Globe, Layers } from 'lucide-react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { ScoreGauge } from '../motion/MotionPrimitives';
import { getScoreTone } from '../../utils/formatters';

export function ScoreSummary({
  websiteUrl,
  scanDate,
  overallScore,
  totalIssues,
  pagesScanned = 1,
  pagesFailed = 0,
  status = 'COMPLETED',
}) {
  const scoreValue = typeof overallScore === 'number' ? overallScore : 0;
  const tone = getScoreTone(scoreValue);

  const formattedDate = scanDate
    ? new Date(scanDate).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'In progress';

  return (
    <Card>
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={status === 'COMPLETED' ? 'green' : status === 'FAILED' ? 'red' : 'coral'}>
              {status}
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-xs text-stone-500">
              <Layers className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
              {pagesScanned} page(s) scanned{pagesFailed > 0 ? ` · ${pagesFailed} failed` : ''}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Globe className="h-4.5 w-4.5 shrink-0 text-stone-400" aria-hidden="true" />
            <h2 className="break-all font-mono text-base font-semibold text-stone-900 sm:text-lg">
              {websiteUrl}
            </h2>
          </div>

          <p className="inline-flex items-center gap-1.5 text-xs text-stone-500">
            <Calendar className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            Completed {formattedDate} · {totalIssues} issue(s) detected
          </p>
        </div>

        <div className="flex items-center gap-5 rounded-2xl border border-stone-200 bg-[#faf8f5] px-5 py-4">
          <ScoreGauge score={scoreValue} size={96} strokeWidth={8} label="Indicative" />
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-stone-500">Automated Rating</p>
            <span
              className={`inline-block rounded-md border px-2.5 py-0.5 text-xs font-semibold ${tone.bgClass} ${tone.textClass} ${tone.borderClass}`}
            >
              {tone.label}
            </span>
            <p className="max-w-[160px] text-[11px] leading-snug text-stone-500">
              Indicative automated score, not official WCAG certification.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
