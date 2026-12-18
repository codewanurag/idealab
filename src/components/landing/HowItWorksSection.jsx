import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';

const STEPS = [
  { number: '01', title: 'Enter URL' },
  { number: '02', title: 'Run Scan' },
  { number: '03', title: 'Review Results' },
];

export function HowItWorksSection() {
  const sectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.85', 'end 0.5'],
  });

  const lineScaleX = useTransform(scrollYProgress, [0, 1], [0.1, 1]);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="border-b border-stone-200/80 bg-[#faf8f5] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative">
          {/* Connecting horizontal line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-12 left-12 hidden h-px bg-stone-200 md:block"
          >
            <motion.div
              style={{ scaleX: shouldReduceMotion ? 1 : lineScaleX }}
              className="h-full origin-left bg-[#e2583e]"
            />
          </div>

          <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, idx) => (
              <motion.li
                key={step.number}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.09, ease: EASE_PREMIUM }}
                className="relative flex flex-col items-start md:items-center md:text-center"
              >
                <span className="relative z-10 inline-flex h-8 items-center rounded-full border border-stone-200 bg-white px-3.5 font-mono text-xs font-semibold text-[#e2583e]">
                  {step.number}
                </span>
                <h2 className="mt-5 text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">
                  {step.title}
                </h2>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
