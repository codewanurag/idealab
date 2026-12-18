import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ScanSearch,
  History,
  FileBarChart2,
  Settings,
  Menu,
  X,
  User,
  ExternalLink,
  LogOut,
  FileCheck2,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Logo } from '../components/common/Logo';
import { DropdownMenu } from '../components/common/DropdownMenu';
import { Badge } from '../components/common/Badge';
import { EASE_PREMIUM, PageTransition } from '../components/motion/MotionPrimitives';
import { useAuth } from '../context/AuthContext';

const SIDEBAR_ITEMS = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'New Website Scan', to: '/dashboard/scan', icon: ScanSearch },
  { label: 'Scan History', to: '/dashboard/history', icon: History },
  { label: 'Reports', to: '/dashboard/reports', icon: FileBarChart2 },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export function DashboardLayout({ title, subtitle, actions, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { user, logout } = useAuth();

  useEffect(() => {
    function handleEsc(e) {
      if (e.key === 'Escape') setSidebarOpen(false);
    }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#fff3ef] text-[#b93c24]'
        : 'text-stone-600 hover:bg-stone-100/80 hover:text-stone-900'
    } ${collapsed ? 'lg:justify-center lg:px-2' : ''}`;

  return (
    <div className="flex min-h-screen bg-[#faf8f5] text-stone-900">
      <a
        href="#dashboard-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[#e2583e] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      {/* Mobile Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 bg-stone-900/25 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Collapsible Sidebar */}
      <aside
        aria-label="Dashboard sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-stone-200/90 bg-white transition-all duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64'
        } ${collapsed ? 'lg:w-[74px]' : 'lg:w-64'}`}
      >
        <div
          className={`flex h-16 items-center border-b border-stone-200/80 px-4 ${
            collapsed ? 'lg:justify-center lg:px-2' : 'justify-between'
          }`}
        >
          {collapsed ? (
            <Link
              to="/"
              aria-label="AccessCheck AI Home"
              className="hidden h-7 w-7 items-center justify-center rounded-lg bg-stone-900 lg:inline-flex"
            >
              <span className="h-2 w-2 rounded-full bg-[#e2583e]" />
            </Link>
          ) : null}
          <div className={collapsed ? 'lg:hidden' : ''}>
            <Logo to="/" size="sm" />
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 space-y-1 p-3">
          {!collapsed && (
            <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
              Workspace
            </p>
          )}
          {SIDEBAR_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className={collapsed ? 'lg:hidden' : ''}>{item.label}</span>
            </NavLink>
          ))}

          <div className="pt-4">
            {!collapsed && (
              <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                Latest Report
              </p>
            )}
            <NavLink
              to="/results"
              title={collapsed ? 'Scan Results' : undefined}
              aria-label="Scan Results"
              onClick={() => setSidebarOpen(false)}
              className={navLinkClass}
            >
              <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className={collapsed ? 'lg:hidden' : ''}>Scan Results</span>
            </NavLink>
          </div>
        </nav>

        <div className="space-y-2.5 border-t border-stone-200/80 p-3">
          {!collapsed && (
            <div className="rounded-xl border border-stone-200 bg-[#faf8f5] p-3 text-xs">
              <p className="font-semibold text-stone-800">Playwright + axe-core</p>
              <p className="mt-1 leading-relaxed text-stone-600">
                Automated WCAG 2.1 &amp; 2.2 checks stored in PostgreSQL.
              </p>
              <Link
                to="/"
                className="mt-2 inline-flex items-center gap-1 font-medium text-[#b93c24] hover:underline"
              >
                Landing Page
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`hidden w-full items-center gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-50 hover:text-stone-900 lg:flex cursor-pointer ${
              collapsed ? 'justify-center px-0' : ''
            }`}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 lg:hidden cursor-pointer"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-semibold text-stone-900">{title}</span>
              <Badge tone="green" className="hidden sm:inline-flex">
                Live Engine
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {actions}
            <DropdownMenu
              triggerLabel={user?.name || 'Account'}
              triggerIcon={User}
              items={[
                { label: 'Latest Scan Results', icon: FileCheck2, onClick: () => navigate('/results') },
                { label: 'Account Settings', icon: Settings, onClick: () => navigate('/settings') },
                { divider: true },
                { label: 'Public Landing Page', icon: ExternalLink, onClick: () => navigate('/') },
                { label: 'Sign out', icon: LogOut, onClick: handleLogout },
              ]}
            />
          </div>
        </header>

        <main id="dashboard-main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <PageTransition key={title} className="mx-auto max-w-6xl space-y-6">
            {(title || subtitle) && (
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: EASE_PREMIUM }}
                className="flex flex-col gap-1"
              >
                <h1 className="text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">{title}</h1>
                {subtitle && <p className="text-sm text-stone-600">{subtitle}</p>}
              </motion.div>
            )}
            {children}
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
