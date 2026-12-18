import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

export const EASE_PREMIUM = [0.22, 1, 0.36, 1];

export function PageTransition({ children, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: EASE_PREMIUM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealBlock({ children, delay = 0, className = '' }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay, ease: EASE_PREMIUM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({ value, suffix = '', duration = 850 }) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const numericTarget = typeof value === 'number' ? value : parseFloat(value);
  const isNumeric = Number.isFinite(numericTarget);
  const [displayValue, setDisplayValue] = useState(isNumeric ? numericTarget : value);

  useEffect(() => {
    if (!isNumeric) {
      setDisplayValue(value);
      return;
    }
    if (shouldReduceMotion || !inView) {
      setDisplayValue(numericTarget);
      return;
    }

    let frameId;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(numericTarget * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    setDisplayValue(0);
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [numericTarget, isNumeric, value, duration, inView, shouldReduceMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {isNumeric ? `${displayValue}${suffix}` : value}
    </span>
  );
}

export function ScoreGauge({ score = 82, size = 104, strokeWidth = 8, label = 'Score' }) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  const clamped = Math.max(0, Math.min(100, score));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped >= 90 ? '#15803D' : clamped >= 75 ? '#E2583E' : '#B91C1C';

  return (
    <div ref={ref} className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E7E5E4"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={shouldReduceMotion ? { strokeDashoffset: targetOffset } : { strokeDashoffset: circumference }}
          animate={inView ? { strokeDashoffset: targetOffset } : undefined}
          transition={{ duration: 0.85, ease: EASE_PREMIUM }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-semibold tracking-tight text-stone-900 tabular-nums">
          <AnimatedCounter value={clamped} />
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-stone-500">{label}</span>
      </div>
    </div>
  );
}
