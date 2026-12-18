import { Link } from 'react-router-dom';

export function Logo({ to = '/', size = 'md', showTag = false }) {
  const markSize = size === 'sm' ? 'h-6 w-6 rounded-md' : 'h-7 w-7 rounded-lg';
  const textSize = size === 'sm' ? 'text-sm' : 'text-[15px]';

  const content = (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`inline-flex items-center justify-center bg-stone-900 text-white ${markSize}`}
        aria-hidden="true"
      >
        <span className="h-2 w-2 rounded-full bg-[#e2583e]" />
      </span>
      <span className={`font-semibold tracking-tight text-stone-900 ${textSize}`}>
        AccessCheck <span className="font-normal text-stone-500">AI</span>
      </span>
      {showTag && (
        <span className="rounded-md border border-stone-200 bg-stone-100/80 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
          Phase 1
        </span>
      )}
    </span>
  );

  if (!to) return content;

  return (
    <Link to={to} className="inline-flex items-center rounded-md">
      {content}
    </Link>
  );
}
