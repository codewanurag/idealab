import { useId } from 'react';

export function InputField({
  label,
  id,
  error,
  hint,
  icon: Icon,
  rightElement,
  className = '',
  inputClassName = '',
  ...props
}) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-stone-800">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
        )}
        <input
          id={fieldId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          className={`h-10.5 w-full rounded-xl border bg-white text-sm text-stone-900 placeholder:text-stone-400 transition-colors focus:outline-none ${
            Icon ? 'pl-10' : 'px-3.5'
          } ${rightElement ? 'pr-10' : 'pr-3.5'} ${
            error
              ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
              : 'border-stone-200 hover:border-stone-300 focus:border-[#e2583e] focus:ring-2 focus:ring-[#e2583e]/12'
          } ${inputClassName}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute top-1/2 right-2.5 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
      {hint && !error && (
        <p id={hintId} className="mt-1.5 text-xs text-stone-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
