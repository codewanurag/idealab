import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Globe,
  AlertTriangle,
  Gauge,
  ScanSearch,
  FileBarChart2,
  Search,
  ArrowRight,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { StatCard } from '../components/dashboard/StatCard';
import { ScanUrlForm } from '../components/dashboard/ScanUrlForm';
import { ScanHistoryTable } from '../components/dashboard/ScanHistoryTable';
import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Card } from '../components/common/Card';
import { dashboardApi, scanApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function DashboardPage({ view = 'overview' }) {
  const { user } = useAuth();
  const location = useLocation();
  const firstName = (user?.name || 'there').split(' ')[0];

  const viewHeaders = {
    overview: {
      title: `Welcome back, ${firstName}`,
      subtitle: 'Run accessibility scans, monitor scores, and inspect detected WCAG violations.',
    },
    scan: {
      title: 'New Website Scan',
      subtitle: 'Enter a public URL to analyze up to 5 pages using Playwright and axe-core.',
    },
    history: {
      title: 'Scan History',
      subtitle: 'Review completed, active, and failed accessibility scans stored in your account.',
    },
    reports: {
      title: 'Accessibility Reports',
      subtitle: 'Open detailed findings and WCAG rule breakdowns for completed scans.',
    },
  };

  const headerMeta = viewHeaders[view] || viewHeaders.overview;
  useDocumentTitle(view === 'overview' ? 'Dashboard' : headerMeta.title);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [statsData, setStatsData] = useState(null);
  const [scans, setScans] = useState([]);
  const [historyQuery, setHistoryQuery] = useState('');

  const loadDashboardData = useCallback(async () => {
    try {
      setApiError('');
      const [statsRes, scansRes] = await Promise.all([
        dashboardApi.getStats(),
        scanApi.list(),
      ]);
      setStatsData(statsRes);
      setScans(scansRes?.scans || []);
    } catch (err) {
      setApiError(err?.message || 'Unable to load workspace data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleDeleteScan = async (scanId) => {
    try {
      await scanApi.remove(scanId);
      await loadDashboardData();
    } catch (err) {
      setApiError(err?.message || 'Unable to delete scan.');
    }
  };

  const filteredScans = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    if (!q) return scans;
    return scans.filter((item) => {
      const url = (item.website?.url || '').toLowerCase();
      const status = (item.status || '').toLowerCase();
      return url.includes(q) || status.includes(q);
    });
  }, [historyQuery, scans]);

  const completedScans = useMemo(
    () => scans.filter((s) => s.status === 'COMPLETED'),
    [scans],
  );

  const stats = statsData?.stats || {
    totalWebsitesScanned: 0,
    completedScansCount: 0,
    totalIssuesDetected: 0,
    averageAccessibilityScore: null,
  };

  const pendingUrl = location.state?.pendingUrl || '';

  return (
    <DashboardLayout
      title={headerMeta.title}
      subtitle={headerMeta.subtitle}
      actions={
        completedScans[0] ? (
          <Button
            variant="secondary"
            size="sm"
            to={`/results/${completedScans[0].id}`}
            className="hidden sm:inline-flex"
          >
            Latest Report
          </Button>
        ) : null
      }
    >
      {apiError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {apiError}
        </div>
      )}

      {view === 'overview' && (
        <>
          <ScanUrlForm
            initialUrl={pendingUrl}
            onScanStarted={loadDashboardData}
            onScanCompleted={loadDashboardData}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total Websites Scanned"
              value={stats.totalWebsitesScanned}
              helper={
                stats.totalWebsitesScanned === 0
                  ? 'No websites scanned yet'
                  : 'Distinct websites in your workspace'
              }
              icon={Globe}
            />
            <StatCard
              label="Total Issues Detected"
              value={stats.totalIssuesDetected}
              helper={
                stats.completedScansCount === 0
                  ? 'Issues appear after your first scan'
                  : `Across ${stats.completedScansCount} completed scan(s)`
              }
              icon={AlertTriangle}
            />
            <StatCard
              label="Average Accessibility Score"
              value={stats.averageAccessibilityScore !== null ? stats.averageAccessibilityScore : '—'}
              suffix={stats.averageAccessibilityScore !== null ? '/100' : ''}
              helper={
                stats.averageAccessibilityScore === null
                  ? 'Calculated from completed scans'
                  : 'Indicative automated score'
              }
              icon={Gauge}
            />
          </div>

          {loading ? (
            <Card className="flex items-center justify-center py-12 text-sm text-stone-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#e2583e]" aria-hidden="true" />
              Loading workspace metrics...
            </Card>
          ) : scans.length === 0 ? (
            <EmptyState
              icon={ScanSearch}
              title="No websites scanned yet"
              description="Enter a public website URL above and click Scan Website to run your first Playwright and axe-core accessibility audit."
            />
          ) : (
            <>
              <DashboardCharts
                stats={stats}
                issueDistribution={statsData?.issueDistribution || []}
              />

              <section aria-labelledby="recent-scans-heading" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 id="recent-scans-heading" className="text-base font-semibold text-stone-900">
                      Recent Scans
                    </h2>
                    <p className="text-xs text-stone-500">
                      Real scan records persisted in PostgreSQL.
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" to="/dashboard/history">
                    View all history
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>

                <ScanHistoryTable scans={scans.slice(0, 5)} onDeleteScan={handleDeleteScan} />
              </section>
            </>
          )}
        </>
      )}

      {view === 'scan' && (
        <div className="space-y-6">
          <ScanUrlForm
            title="Start Accessibility Scan"
            description="Validate a target URL, verify public reachability, and analyze up to 5 same-domain pages with axe-core."
            initialUrl={pendingUrl}
            onScanStarted={loadDashboardData}
            onScanCompleted={loadDashboardData}
          />

          <Card>
            <h2 className="text-base font-semibold text-stone-900">Automated Checks Executed</h2>
            <p className="mt-1 text-sm text-stone-600">
              Each scan injects axe-core inside headless Chromium to inspect rendered DOM nodes for:
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                'Color contrast ratios (WCAG 1.4.3)',
                'Missing or unassociated form labels',
                'Missing image alternative text',
                'Invalid ARIA roles and attributes',
                'Document language & page titles',
                'Empty links, buttons & duplicate IDs',
              ].map((check) => (
                <div
                  key={check}
                  className="flex items-start gap-2 rounded-xl border border-stone-200 bg-[#faf8f5] p-3 text-sm text-stone-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#e2583e]" aria-hidden="true" />
                  <span>{check}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {view === 'history' && (
        <div className="space-y-4">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Filter scan history"
              placeholder="Filter by URL or status..."
              value={historyQuery}
              onChange={(e) => setHistoryQuery(e.target.value)}
              className="h-9.5 w-full rounded-xl border border-stone-200 bg-white pr-3 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#e2583e] focus:outline-none"
            />
          </div>

          {loading ? (
            <Card className="flex items-center justify-center py-12 text-sm text-stone-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#e2583e]" aria-hidden="true" />
              Loading scan history...
            </Card>
          ) : scans.length === 0 ? (
            <EmptyState
              icon={ScanSearch}
              title="Your scan history is empty"
              description="Start a new website scan to begin tracking accessibility scores and violations."
              action={
                <Button variant="primary" size="sm" to="/dashboard/scan">
                  Start New Scan
                </Button>
              }
            />
          ) : filteredScans.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching scans"
              description={`No scan records match "${historyQuery}".`}
              action={
                <Button variant="secondary" size="sm" onClick={() => setHistoryQuery('')}>
                  Clear filter
                </Button>
              }
            />
          ) : (
            <ScanHistoryTable scans={filteredScans} onDeleteScan={handleDeleteScan} />
          )}
        </div>
      )}

      {view === 'reports' && (
        <div className="space-y-4">
          {loading ? (
            <Card className="flex items-center justify-center py-12 text-sm text-stone-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#e2583e]" aria-hidden="true" />
              Loading reports...
            </Card>
          ) : completedScans.length === 0 ? (
            <EmptyState
              icon={FileBarChart2}
              title="No completed scan reports yet"
              description="Completed accessibility scans will appear here so you can inspect detailed WCAG findings."
              action={
                <Button variant="primary" size="sm" to="/dashboard/scan">
                  Run a Scan
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {completedScans.map((item) => (
                <Card key={item.id} className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500">
                        <FileBarChart2 className="h-4 w-4 text-[#e2583e]" aria-hidden="true" />
                        {item.pagesScanned} page(s) scanned
                      </span>
                      <Badge tone="green">Completed</Badge>
                    </div>
                    <h2 className="mt-2 break-all font-mono text-sm font-semibold text-stone-900">
                      {item.website?.url}
                    </h2>
                    <p className="mt-1 text-xs text-stone-500">
                      Score: <strong className="text-stone-800">{item.accessibilityScore}/100</strong> ·{' '}
                      {item.totalIssues} detected issues
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3">
                    <Button variant="primary" size="sm" to={`/results/${item.id}`}>
                      Open Detailed Report
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
