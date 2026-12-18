import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Filter, Loader2, RotateCcw, ScanSearch, Search } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { PhaseNoticeBanner } from '../components/common/PhaseNoticeBanner';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { ScoreSummary } from '../components/results/ScoreSummary';
import { SeverityCounts } from '../components/results/SeverityCounts';
import { IssueCard } from '../components/results/IssueCard';
import { scanApi } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function ResultsPage() {
  useDocumentTitle('Scan Results');
  const { scanId } = useParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scan, setScan] = useState(null);
  const [scoringMethodology, setScoringMethodology] = useState('');

  const [severityFilter, setSeverityFilter] = useState('all');
  const [ruleFilter, setRuleFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    let pollTimer = null;

    async function fetchScan() {
      try {
        setLoading(true);
        setError('');

        let targetId = scanId;
        if (!targetId) {
          const listRes = await scanApi.list();
          const scans = listRes?.scans || [];
          const preferred = scans.find((s) => s.status === 'COMPLETED') || scans[0];
          if (!preferred) {
            if (active) {
              setScan(null);
              setLoading(false);
            }
            return;
          }
          targetId = preferred.id;
        }

        const data = await scanApi.getById(targetId);
        if (!active) return;

        setScan(data?.scan || null);
        setScoringMethodology(data?.scoringMethodology || '');

        if (data?.scan && (data.scan.status === 'PENDING' || data.scan.status === 'RUNNING')) {
          pollTimer = window.setTimeout(fetchScan, 1800);
        }
      } catch (err) {
        if (active) {
          setError(err?.message || 'Unable to load accessibility scan results.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchScan();

    return () => {
      active = false;
      if (pollTimer) window.clearTimeout(pollTimer);
    };
  }, [scanId]);

  const ruleIds = useMemo(() => {
    const issues = scan?.issues || [];
    return Array.from(new Set(issues.map((i) => i.ruleId)));
  }, [scan]);

  const filteredIssues = useMemo(() => {
    const issues = scan?.issues || [];
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((issue) => {
      const matchesSeverity = severityFilter === 'all' || issue.impact === severityFilter;
      const matchesRule = ruleFilter === 'all' || issue.ruleId === ruleFilter;
      const tagsText = Array.isArray(issue.wcagTags) ? issue.wcagTags.join(' ').toLowerCase() : '';
      const matchesQuery =
        !q ||
        issue.help.toLowerCase().includes(q) ||
        issue.description.toLowerCase().includes(q) ||
        issue.ruleId.toLowerCase().includes(q) ||
        issue.htmlSnippet.toLowerCase().includes(q) ||
        issue.affectedElement.toLowerCase().includes(q) ||
        tagsText.includes(q);
      return matchesSeverity && matchesRule && matchesQuery;
    });
  }, [scan, severityFilter, ruleFilter, searchQuery]);

  const hasActiveFilters =
    severityFilter !== 'all' || ruleFilter !== 'all' || searchQuery.trim() !== '';

  const resetFilters = () => {
    setSeverityFilter('all');
    setRuleFilter('all');
    setSearchQuery('');
  };

  return (
    <DashboardLayout
      title="Scan Results"
      subtitle="Genuine axe-core accessibility findings and WCAG references stored for this scan."
      actions={
        <Button variant="secondary" size="sm" to="/dashboard" className="hidden sm:inline-flex">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Dashboard
        </Button>
      }
    >
      {loading && !scan ? (
        <Card className="flex items-center justify-center py-16 text-sm text-stone-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#e2583e]" aria-hidden="true" />
          Loading scan report...
        </Card>
      ) : error ? (
        <EmptyState
          icon={ScanSearch}
          title="Unable to load scan report"
          description={error}
          action={
            <Button variant="secondary" size="sm" to="/dashboard">
              Back to Dashboard
            </Button>
          }
        />
      ) : !scan ? (
        <EmptyState
          icon={ScanSearch}
          title="No accessibility scans yet"
          description="Run your first website scan from the Dashboard to inspect real axe-core violations and scores here."
          action={
            <Button variant="primary" size="sm" to="/dashboard/scan">
              Start Website Scan
            </Button>
          }
        />
      ) : (
        <>
          {(scan.status === 'PENDING' || scan.status === 'RUNNING') && (
            <PhaseNoticeBanner
              title="Scan currently in progress"
              message={`Scanned ${scan.pagesScanned} of up to ${scan.maxPages} pages so far. Results will appear automatically once completed.`}
            />
          )}

          {scan.status === 'FAILED' && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <strong>Scan failed:</strong> {scan.errorMessage || 'Unable to scan the target website.'}
            </div>
          )}

          <ScoreSummary
            websiteUrl={scan.website?.url || '—'}
            scanDate={scan.completedAt || scan.createdAt}
            overallScore={scan.accessibilityScore}
            totalIssues={scan.totalIssues}
            pagesScanned={scan.pagesScanned}
            pagesFailed={scan.pagesFailed}
            status={scan.status}
          />

          {scoringMethodology && (
            <p className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs leading-relaxed text-stone-600">
              <strong className="text-stone-800">Scoring methodology:</strong> {scoringMethodology}
            </p>
          )}

          {/* Crawled Pages Breakdown */}
          {Array.isArray(scan.pageResults) && scan.pageResults.length > 0 && (
            <Card padding="p-5">
              <h2 className="text-sm font-semibold text-stone-900">
                Crawled Pages ({scan.pageResults.length})
              </h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {scan.pageResults.map((p) => (
                  <div
                    key={p.url}
                    className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#faf8f5] px-3 py-2 text-xs"
                  >
                    <span className="truncate font-mono text-stone-700" title={p.url}>
                      {p.url}
                    </span>
                    {p.status === 'completed' ? (
                      <span className="shrink-0 font-medium text-emerald-800">
                        {p.score}/100 · {p.totalIssues} issues
                      </span>
                    ) : (
                      <span className="shrink-0 font-medium text-red-600">Failed</span>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          <SeverityCounts
            counts={{
              critical: scan.criticalIssues,
              serious: scan.seriousIssues,
              moderate: scan.moderateIssues,
              minor: scan.minorIssues,
            }}
            activeSeverity={severityFilter}
            onSelectSeverity={setSeverityFilter}
          />

          <section aria-labelledby="issues-list-heading" className="space-y-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 id="issues-list-heading" className="text-base font-semibold text-stone-900">
                  Detected Accessibility Violations ({filteredIssues.length})
                </h2>
                <p className="text-xs text-stone-500">
                  Filter by severity, rule ID, WCAG tag, or HTML snippet.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative w-full sm:w-56">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Search accessibility issues"
                    placeholder="Search rule, HTML, WCAG..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-9 w-full rounded-xl border border-stone-200 bg-white pr-3 pl-8.5 text-xs text-stone-900 placeholder:text-stone-400 focus:border-[#e2583e] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-stone-400" aria-hidden="true" />
                  <label htmlFor="rule-filter-select" className="sr-only">
                    Filter by rule ID
                  </label>
                  <select
                    id="rule-filter-select"
                    value={ruleFilter}
                    onChange={(e) => setRuleFilter(e.target.value)}
                    className="h-9 rounded-xl border border-stone-200 bg-white px-3 text-xs font-medium text-stone-700 focus:border-[#e2583e] focus:outline-none"
                  >
                    <option value="all">All Rules</option>
                    {ruleIds.map((rule) => (
                      <option key={rule} value={rule}>
                        {rule}
                      </option>
                    ))}
                  </select>
                </div>

                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={resetFilters}>
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset Filters
                  </Button>
                )}
              </div>
            </div>

            {scan.status === 'COMPLETED' && (scan.issues || []).length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="No automated violations detected"
                description="axe-core did not detect automated WCAG violations on the scanned page(s). Manual keyboard and screen-reader testing is still recommended."
              />
            ) : filteredIssues.length === 0 ? (
              <EmptyState
                icon={Filter}
                title="No issues match the selected filters"
                description="Try clearing your search query, severity, or rule filter."
                action={
                  <Button variant="secondary" size="sm" onClick={resetFilters}>
                    Reset Filters
                  </Button>
                }
              />
            ) : (
              <div className="space-y-4">
                {filteredIssues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </DashboardLayout>
  );
}
