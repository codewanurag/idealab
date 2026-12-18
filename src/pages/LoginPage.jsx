import { useState } from 'react';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { InputField } from '../components/common/InputField';
import { Button } from '../components/common/Button';
import { PhaseNoticeBanner } from '../components/common/PhaseNoticeBanner';
import { validateLoginForm } from '../utils/validators';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  useDocumentTitle('Login');
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setApiError('');
    setSubmitting(true);

    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });

      const target = location.state?.from || '/dashboard';
      navigate(target, {
        replace: true,
        state: location.state?.pendingUrl
          ? { pendingUrl: location.state.pendingUrl }
          : undefined,
      });
    } catch (err) {
      setApiError(err?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your workspace, scans, and accessibility reports."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {apiError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            {apiError}
          </div>
        )}

        <InputField
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@company.com"
          icon={Mail}
          value={form.email}
          onChange={handleChange('email')}
          error={errors.email}
        />

        <InputField
          label="Password"
          type={showPassword ? 'text' : 'password'}
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          icon={Lock}
          value={form.password}
          onChange={handleChange('password')}
          error={errors.password}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="rounded p-1 text-stone-400 transition-colors hover:text-stone-700 cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        <div className="flex items-center justify-between pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.rememberMe}
              onChange={handleChange('rememberMe')}
              className="h-4 w-4 rounded border-stone-300 accent-[#e2583e]"
            />
            Remember me
          </label>

          <button
            type="button"
            onClick={() => setForgotNotice((prev) => !prev)}
            className="text-sm font-medium text-[#b93c24] hover:underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        {forgotNotice && (
          <PhaseNoticeBanner
            message="Self-service password reset emails require an email delivery integration. Contact your workspace administrator to reset credentials."
          />
        )}

        <Button type="submit" disabled={submitting} className="w-full" size="lg">
          {submitting ? 'Signing in...' : 'Login'}
        </Button>
      </form>

      <p className="mt-6 border-t border-stone-100 pt-5 text-center text-sm text-stone-600">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          state={location.state}
          className="font-semibold text-[#b93c24] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
