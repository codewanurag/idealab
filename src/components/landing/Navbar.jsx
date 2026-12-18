import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Logo } from '../common/Logo';
import { Button } from '../common/Button';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';
import { useAuth } from '../../context/AuthContext';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { user, logout } = useAuth();

  const handleSectionLink = (e, sectionId) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-[#faf8f5]/90 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[#e2583e] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo to="/" />

        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          <a
            href="/#features"
            onClick={(e) => handleSectionLink(e, 'features')}
            className="text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
          >
            Features
          </a>
          <a
            href="/#how-it-works"
            onClick={(e) => handleSectionLink(e, 'how-it-works')}
            className="text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
          >
            How it works
          </a>
          {user && (
            <Link
              to="/dashboard"
              className="text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
            >
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Logout
              </Button>
              <Button variant="dark" size="sm" to="/dashboard">
                Dashboard
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" to="/login">
                Login
              </Button>
              <Button variant="dark" size="sm" to="/register">
                Get Started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: EASE_PREMIUM }}
            className="overflow-hidden border-t border-stone-200 bg-[#faf8f5] px-4 py-4 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              <a
                href="/#features"
                onClick={(e) => handleSectionLink(e, 'features')}
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Features
              </a>
              <a
                href="/#how-it-works"
                onClick={(e) => handleSectionLink(e, 'how-it-works')}
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                How it works
              </a>
              {user ? (
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-stone-200 pt-3">
                  <Button variant="secondary" onClick={handleLogout}>
                    Logout
                  </Button>
                  <Button variant="dark" to="/dashboard" onClick={() => setMobileOpen(false)}>
                    Dashboard
                  </Button>
                </div>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-stone-200 pt-3">
                  <Button variant="secondary" to="/login" onClick={() => setMobileOpen(false)}>
                    Login
                  </Button>
                  <Button variant="dark" to="/register" onClick={() => setMobileOpen(false)}>
                    Get Started
                  </Button>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
