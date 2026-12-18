import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';
import { PhaseNoticeBanner } from '../common/PhaseNoticeBanner';
import { ScannerVisualization } from './ScannerVisualization';
import { EASE_PREMIUM } from '../motion/MotionPrimitives';
import { validateWebsiteUrl } from '../../utils/validators';
import { useAuth } from '../../context/AuthContext';

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState('');
  const [validatedUrl, setValidatedUrl] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = validateWebsiteUrl(urlInput);
    if (!result.valid) {
      setError(result.error);
      setValidatedUrl('');
      return;
    }
    setError('');

    if (user) {
      navigate('/dashboard', { state: { pendingUrl: result.normalized, autoStart: true } });
      return;
    }

    setValidatedUrl(result.normalized);
  };

  return (
    <section className="border-b border-stone-200/80 bg-[#faf8f5]">
      <div className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_PREMIUM }}
          className="mx-auto max-w-3xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e2583e]" aria-hidden="true" />
            WCAG 2.1 &amp; 2.2 Ready
          </span>

          <h1 className="mt-6 text-4xl font-semibold tracking-[-0.03em] text-stone-900 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
            Accessibility,
            <br />
            without the complexity.
          </h1>

          <p className="mt-5 text-base text-stone-600 sm:text-lg">
            Find accessibility issues. Make your website better for everyone.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-9 max-w-xl"
            aria-label="Website accessibility scan form"
          >
            <div className="flex flex-col gap-2 rounded-2xl border border-stone-200 bg-white p-2 shadow-[0_6px_24px_-12px_rgba(24,24,27,0.08)] transition-colors focus-within:border-[#e2583e] sm:flex-row sm:items-center">
              <label htmlFor="hero-url-input" className="sr-only">
                Website URL
              </label>
              <input
                id="hero-url-input"
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (error) setError('');
                }}
                placeholder="https://yourwebsite.com"
                aria-invalid={Boolean(error) || undefined}
                aria-describedby={error ? 'hero-url-error' : undefined}
                className="h-11 flex-1 bg-transparent px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                Scan Website
              </Button>
            </div>

            {error && (
              <p id="hero-url-error" role="alert" className="mt-2.5 text-left text-xs font-medium text-red-600">
                {error}
              </p>
            )}
          </form>

          {validatedUrl && !user && (
            <div className="mx-auto mt-5 max-w-xl text-left">
              <PhaseNoticeBanner
                title="Sign in to run a live accessibility scan"
                message={`"${validatedUrl}" is ready to scan. Sign in or create a free account to analyze this website and save results.`}
                action={
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      to="/login"
                      state={{ pendingUrl: validatedUrl, from: '/dashboard' }}
                    >
                      Login
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      to="/register"
                      state={{ pendingUrl: validatedUrl, from: '/dashboard' }}
                    >
                      Get Started
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                }
              />
            </div>
          )}
        </motion.div>

        {/* Central Product Visualization */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12, ease: EASE_PREMIUM }}
          className="mt-14 sm:mt-16"
        >
          <ScannerVisualization previewUrl={validatedUrl || 'https://acme-commerce.example.com'} />
        </motion.div>
      </div>
    </section>
  );
}
