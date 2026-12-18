import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

const VARIANT_CLASSES = {
  primary:
    'bg-[#e2583e] text-white border border-[#e2583e] hover:bg-[#cf4c33] hover:border-[#cf4c33] shadow-[0_1px_2px_rgba(24,24,27,0.08)] disabled:bg-stone-300 disabled:border-stone-300',
  dark:
    'bg-stone-900 text-white border border-stone-900 hover:bg-stone-800 hover:border-stone-800 shadow-[0_1px_2px_rgba(24,24,27,0.08)]',
  secondary:
    'bg-white text-stone-800 border border-stone-200 hover:bg-stone-50 hover:border-stone-300 disabled:text-stone-400',
  ghost:
    'bg-transparent text-stone-600 border border-transparent hover:bg-stone-100 hover:text-stone-900 disabled:text-stone-400',
  danger:
    'bg-red-600 text-white border border-red-600 hover:bg-red-700',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm gap-2 rounded-xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  const shouldReduceMotion = useReducedMotion();
  const baseClasses =
    'inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap';
  const combined = `${baseClasses} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`;

  if (to) {
    return (
      <motion.div
        whileHover={shouldReduceMotion ? undefined : { y: -1 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
        transition={{ duration: 0.14 }}
        className="inline-flex"
      >
        <Link to={to} className={combined} {...props}>
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={shouldReduceMotion || disabled ? undefined : { y: -1 }}
      whileTap={shouldReduceMotion || disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.14 }}
      className={combined}
      {...props}
    >
      {children}
    </motion.button>
  );
}
