import { RevealBlock } from '../motion/MotionPrimitives';

const FEATURE_BLOCKS = [
  {
    number: '01',
    label: 'Detect',
    headline: 'Find accessibility issues.',
    visual: (
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3 text-xs">
          <span className="font-mono text-stone-500">footer &gt; form.newsletter</span>
          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
            Critical
          </span>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-stone-900 px-3.5 py-3 font-mono text-xs text-stone-100">
          <code>{'<input type="email" placeholder="Enter your email" />'}</code>
        </pre>
      </div>
    ),
  },
  {
    number: '02',
    label: 'Understand',
    headline: 'See what needs attention.',
    visual: (
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-stone-900">WCAG 2.1 Level AA</span>
          <span className="font-mono text-stone-500">14 sample issues</span>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          {[
            { label: 'Critical', value: '2', dot: 'bg-red-600' },
            { label: 'Serious', value: '4', dot: 'bg-[#e2583e]' },
            { label: 'Moderate', value: '5', dot: 'bg-amber-500' },
            { label: 'Minor', value: '3', dot: 'bg-stone-400' },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-stone-200/80 bg-[#faf8f5] px-2 py-2.5">
              <div className="flex items-center justify-center gap-1 text-[10px] text-stone-500">
                <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} aria-hidden="true" />
                {item.label}
              </div>
              <p className="mt-1 text-base font-semibold text-stone-900 tabular-nums">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    number: '03',
    label: 'Improve',
    headline: 'Get actionable recommendations.',
    visual: (
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-emerald-800">Suggested HTML Fix</span>
          <span className="font-mono text-[11px] text-stone-500">WCAG 1.3.1</span>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-xl border border-emerald-200 bg-emerald-950 px-3.5 py-3 font-mono text-xs text-emerald-100">
          <code>{'<label for="email">Email</label>\n<input id="email" type="email" />'}</code>
        </pre>
      </div>
    ),
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="border-b border-stone-200/80 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="divide-y divide-stone-200/80">
          {FEATURE_BLOCKS.map((block, idx) => (
            <RevealBlock
              key={block.number}
              delay={idx * 0.05}
              className="grid items-center gap-8 py-12 first:pt-0 last:pb-0 lg:grid-cols-12 lg:gap-12"
            >
              <div className="lg:col-span-6">
                <p className="font-mono text-xs font-medium tracking-wider text-[#e2583e]">
                  {block.number} — {block.label}
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl lg:text-[2.15rem]">
                  {block.headline}
                </h2>
              </div>

              <div className="lg:col-span-6">{block.visual}</div>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
}
