import { useEffect, useState } from 'react';

const STORAGE_KEY = 'accesscheck_phase1_ui_settings';

export const DEFAULT_SETTINGS = {
  fullName: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  organization: 'Northstar Digital Studio',
  role: 'Frontend Lead',
  defaultWcagStandard: 'wcag21aa',
  scanDepth: 'standard',
  emailNotifications: true,
  weeklyDigest: false,
  themeMode: 'light',
  compactDensity: false,
  highContrastUi: false,
};

export function useLocalSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      }
    } catch {
      // Ignore storage read issues in restricted environments
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('ac-high-contrast', Boolean(settings.highContrastUi));
    root.classList.toggle('ac-compact', Boolean(settings.compactDensity));
  }, [settings.highContrastUi, settings.compactDensity]);

  const saveSettings = (nextSettings) => {
    setSettings(nextSettings);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
    } catch {
      // Ignore storage write issues
    }
  };

  const resetSettings = () => {
    saveSettings(DEFAULT_SETTINGS);
  };

  return { settings, saveSettings, resetSettings };
}
