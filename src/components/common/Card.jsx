export function Card({ children, className = '', padding = 'p-6', ...props }) {
  return (
    <div
      className={`rounded-2xl border border-stone-200/90 bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03)] ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
