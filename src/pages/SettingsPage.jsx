import { useEffect, useState } from 'react';
import { Check, RotateCcw, Shield, Sliders, User } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { Card } from '../components/common/Card';
import { InputField } from '../components/common/InputField';
import { Button } from '../components/common/Button';
import { PhaseNoticeBanner } from '../components/common/PhaseNoticeBanner';
import { DEFAULT_SETTINGS, useLocalSettings } from '../hooks/useLocalSettings';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function SettingsPage() {
  useDocumentTitle('Settings');
  const { user } = useAuth();
  const { settings, saveSettings, resetSettings } = useLocalSettings();
  const [draft, setDraft] = useState(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (user) {
      setDraft((prev) => ({
        ...prev,
        fullName: user.name || prev.fullName,
        email: user.email || prev.email,
      }));
    }
  }, [user]);

  const updateField = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setDraft((prev) => ({ ...prev, [field]: value }));
    setSavedNotice(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveSettings(draft);
    setSavedNotice(true);
  };

  const handleReset = () => {
    resetSettings();
    setDraft({
      ...DEFAULT_SETTINGS,
      fullName: user?.name || DEFAULT_SETTINGS.fullName,
      email: user?.email || DEFAULT_SETTINGS.email,
    });
    setSavedNotice(false);
  };

  return (
    <DashboardLayout
      title="Settings"
      subtitle="View your authenticated account details and customize workspace preferences."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {savedNotice && (
          <PhaseNoticeBanner
            title="Preferences saved"
            message="Workspace appearance and default scanner preferences have been updated."
          />
        )}

        {/* Authenticated Profile Information */}
        <Card>
          <div className="mb-5 flex items-center gap-2.5 border-b border-stone-100 pb-4">
            <User className="h-4.5 w-4.5 text-[#e2583e]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-stone-900">Account Profile</h2>
              <p className="text-xs text-stone-500">
                Authenticated account stored in PostgreSQL.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Full name"
              value={user?.name || draft.fullName}
              readOnly
              className="opacity-90"
            />
            <InputField
              label="Email address"
              type="email"
              value={user?.email || draft.email}
              readOnly
              className="opacity-90"
            />
          </div>
        </Card>

        {/* Scanner Preferences */}
        <Card>
          <div className="mb-5 flex items-center gap-2.5 border-b border-stone-100 pb-4">
            <Shield className="h-4.5 w-4.5 text-[#e2583e]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-stone-900">Scanner Defaults</h2>
              <p className="text-xs text-stone-500">
                Configure preferred WCAG rule focus and crawl scope.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="settings-wcag" className="mb-1.5 block text-sm font-medium text-stone-800">
                WCAG Reference Target
              </label>
              <select
                id="settings-wcag"
                value={draft.defaultWcagStandard}
                onChange={updateField('defaultWcagStandard')}
                className="h-10.5 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-900 focus:border-[#e2583e] focus:outline-none"
              >
                <option value="wcag21aa">WCAG 2.1 Level AA (Recommended)</option>
                <option value="wcag22aa">WCAG 2.2 Level AA</option>
                <option value="wcag21a">WCAG 2.1 Level A</option>
              </select>
            </div>

            <div>
              <label htmlFor="settings-depth" className="mb-1.5 block text-sm font-medium text-stone-800">
                Default Scan Scope
              </label>
              <select
                id="settings-depth"
                value={draft.scanDepth}
                onChange={updateField('scanDepth')}
                className="h-10.5 w-full rounded-xl border border-stone-200 bg-white px-3 text-sm text-stone-900 focus:border-[#e2583e] focus:outline-none"
              >
                <option value="single">Single page URL</option>
                <option value="standard">Multi-page domain crawl (up to 5 pages)</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Appearance Preferences */}
        <Card>
          <div className="mb-5 flex items-center gap-2.5 border-b border-stone-100 pb-4">
            <Sliders className="h-4.5 w-4.5 text-[#e2583e]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-stone-900">Appearance Preferences</h2>
              <p className="text-xs text-stone-500">
                Customize visual clarity and table spacing in the interface.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <label className="flex items-start justify-between gap-4 rounded-xl border border-stone-200 p-3.5 cursor-pointer hover:bg-[#faf8f5]">
              <div>
                <p className="text-sm font-medium text-stone-900">Enhanced border &amp; text contrast</p>
                <p className="text-xs text-stone-500">
                  Strengthens card borders and muted label contrast across the dashboard.
                </p>
              </div>
              <input
                type="checkbox"
                checked={draft.highContrastUi}
                onChange={updateField('highContrastUi')}
                className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-[#e2583e]"
              />
            </label>

            <label className="flex items-start justify-between gap-4 rounded-xl border border-stone-200 p-3.5 cursor-pointer hover:bg-[#faf8f5]">
              <div>
                <p className="text-sm font-medium text-stone-900">Compact table rows</p>
                <p className="text-xs text-stone-500">
                  Show denser row spacing in scan history tables.
                </p>
              </div>
              <input
                type="checkbox"
                checked={draft.compactDensity}
                onChange={updateField('compactDensity')}
                className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-[#e2583e]"
              />
            </label>
          </div>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="button" variant="secondary" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset to Defaults
          </Button>
          <Button type="submit">
            <Check className="h-4 w-4" aria-hidden="true" />
            Save changes
          </Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
