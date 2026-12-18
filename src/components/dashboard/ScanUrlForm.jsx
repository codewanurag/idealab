import { useEffect, useRef, useState } from 'react';
import { Globe, Search, ArrowRight, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card } from '../common/Card';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { validateWebsiteUrl } from '../../utils/validators';
import { scanApi } from '../../services/api';

export function ScanUrlForm({
  title = 'New Website Scan',
  description = 'Enter a public website URL to run a live Playwright and axe-core accessibility audit.',
  initialUrl = '',
  defaultMaxPages = 5,
  onScanStarted,
  onScanCompleted,
}) {
  const [url, setUrl] = useState(initialUrl);
  const [maxPages, setMaxPages] = useState(defaultMaxPages);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeScan, setActiveScan] = useState(null);

  const pollTimerRef = useRef(null);

  useEffect(() => {
    if (initialUrl) {
      setUrl(initialUrl);
    }
  }, [initialUrl]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        window.clearInterval(pollTimerRef.current);
      }
    };
  }, []);

  const stopPolling = () => {
    if (pollTimerRef.current) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  };

  const startPolling = (scanId) => {
    stopPolling();

    const pollOnce = async () => {
      try {
        const data = await scanApi.getStatus(scanId);
        const scan = data?.scan;
        if (!scan) return;

        setActiveScan(scan);

        if (scan.status === 'COMPLETED') {
          stopPolling();
          onScanCompleted?.(scan);
        } else if (scan.status === 'FAILED') {
          stopPolling();
          setError(scan.errorMessage || 'Website accessibility scan failed.');
          onScanCompleted?.(scan);
        }
      } catch (err) {
        stopPolling();
        setError(err?.message || 'Lost connection while checking scan progress.');
      }
    };

    pollTimerRef.current = window.setInterval(pollOnce, 1500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const check = validateWebsiteUrl(url);
    if (!check.valid) {
      setError(check.error);
      return;
    }

    setError('');
    setSubmitting(true);
    setActiveScan(null);
    stopPolling();

    try {
      const data = await scanApi.start({
        url: check.normalized,
        maxPages: Number(maxPages),
      });

      const started = data?.scan;
      if (started) {
        setActiveScan(started);
        onScanStarted?.(started);
        startPolling(started.id);
      }
    } catch (err) {
      setError(err?.message || 'Unable to start accessibility scan.');
    } finally {
      setSubmitting(false);
    }
  };

  const isRunning = activeScan && (activeScan.status === 'PENDING' || activeScan.status === 'RUNNING');
  const progressPercent = activeScan?.maxPages
    ? Math.min(100, Math.round((activeScan.pagesScanned / activeScan.maxPages) * 100))
    : 0;

  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-base font-semibold text-stone-900">{title}</h2>
        <p className="mt-1 text-sm text-stone-600">{description}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
          <div className="flex-1">
            <label htmlFor="dashboard-scan-url" className="mb-1.5 block text-xs font-medium text-stone-700">
              Website URL
            </label>
            <div className="relative">
              <Globe
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <input
                id="dashboard-scan-url"
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError('');
                }}
                placeholder="https://example.com"
                disabled={submitting || isRunning}
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error ? 'dashboard-scan-url-error' : undefined}
                className={`h-10.5 w-full rounded-xl border bg-white pr-3.5 pl-10 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none disabled:bg-stone-50 ${
                  error
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-stone-200 focus:border-[#e2583e]'
                }`}
              />
            </div>
            {error && (
              <p id="dashboard-scan-url-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}
          </div>

          <div className="w-full lg:w-44">
            <label htmlFor="scan-max-pages" className="mb-1.5 block text-xs font-medium text-stone-700">
              Page Limit
            </label>
            <select
              id="scan-max-pages"
              value={maxPages}
              disabled={submitting || isRunning}
              onChange={(e) => setMaxPages(Number(e.target.value))}
              className="h-10.5 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-800 focus:border-[#e2583e] focus:outline-none disabled:bg-stone-50"
            >
              <option value={1}>1 page (Entry only)</option>
              <option value={3}>Up to 3 pages</option>
              <option value={5}>Up to 5 pages</option>
            </select>
          </div>

          <div className="lg:pt-5.5">
            <Button type="submit" disabled={submitting || isRunning} className="w-full lg:w-auto">
              {submitting || isRunning ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Search className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? 'Validating...' : isRunning ? 'Scanning...' : 'Scan Website'}
            </Button>
          </div>
        </div>
      </form>

      {/* Live Scan Status Panel */}
      {isRunning && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-stone-200 bg-[#faf8f5] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-medium text-stone-900">
              <Loader2 className="h-4 w-4 animate-spin text-[#e2583e]" aria-hidden="true" />
              <span>
                {activeScan.status === 'PENDING'
                  ? 'Scan queued — launching headless browser...'
                  : `Scanning ${activeScan.website?.url || url} (${activeScan.pagesScanned} of up to ${activeScan.maxPages} pages)...`}
              </span>
            </div>
            <Badge tone="coral">{activeScan.status}</Badge>
          </div>

          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-[#e2583e] transition-all duration-300"
              style={{ width: `${Math.max(12, progressPercent)}%` }}
            />
          </div>
        </div>
      )}

      {activeScan && activeScan.status === 'COMPLETED' && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="font-semibold text-stone-900">
                Scan completed — Indicative Score: {activeScan.accessibilityScore}/100
              </p>
              <p className="text-xs text-stone-700">
                Scanned {activeScan.pagesScanned} page(s) · {activeScan.totalIssues} accessibility issue(s) detected
                ({activeScan.criticalIssues} critical, {activeScan.seriousIssues} serious).
              </p>
            </div>
          </div>
          <Button variant="dark" size="sm" to={`/results/${activeScan.id}`}>
            View Results
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      )}
    </Card>
  );
}
