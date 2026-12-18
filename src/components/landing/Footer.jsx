import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';

export function Footer() {
  return (
    <footer className="bg-[#faf8f5] py-12 text-sm text-stone-600">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div>
          <Logo to="/" size="sm" />
          <p className="mt-2 text-xs text-stone-500">
            Find accessibility issues. Make your website better for everyone.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs font-medium text-stone-600">
          <Link to="/" className="hover:text-stone-900">
            Home
          </Link>
          <Link to="/dashboard" className="hover:text-stone-900">
            Dashboard
          </Link>
          <Link to="/results" className="hover:text-stone-900">
            Results
          </Link>
          <Link to="/login" className="hover:text-stone-900">
            Login
          </Link>
          <Link to="/register" className="hover:text-stone-900">
            Get Started
          </Link>
        </nav>
      </div>

      <div className="mx-auto mt-8 max-w-6xl border-t border-stone-200/80 px-4 pt-6 text-xs text-stone-500 sm:px-6 lg:px-8">
        &copy; {new Date().getFullYear()} AccessCheck AI. All rights reserved.
      </div>
    </footer>
  );
}
