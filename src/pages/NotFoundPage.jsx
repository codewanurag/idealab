import { ArrowLeft, Compass } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Button } from '../components/common/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center sm:px-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#e2583e]">404</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900">Page not found</h1>
        <p className="mt-2 text-sm text-stone-600">
          The page you requested does not exist or may have moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button variant="primary" to="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Button>
          <Button variant="secondary" to="/dashboard">
            Go to Dashboard
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}
