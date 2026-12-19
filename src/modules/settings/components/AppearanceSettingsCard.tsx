import { useSettings } from '@/shared/hooks';
import { useThemeStore } from '@/shared/theme';
import type { ThemeMode } from '@/shared/theme';
import { Card } from '@/shared/ui';
import { SUPPORTED_CURRENCIES } from '@/shared/utils';

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string }> = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
];

export function AppearanceSettingsCard() {
  const { settings, updateSettings } = useSettings();
  const themeMode = useThemeStore((s) => s.mode);
  const setThemeMode = useThemeStore((s) => s.setMode);

  const handleThemeChange = async (mode: ThemeMode) => {
    setThemeMode(mode);
    await updateSettings({ theme: mode });
  };

  const handleCurrencyChange = async (code: string) => {
    const found = SUPPORTED_CURRENCIES.find((c) => c.code === code);
    if (!found) return;
    await updateSettings({
      currencyCode: found.code,
      currencySymbol: found.symbol,
    });
  };

  return (
    <Card className="space-y-4">
      <h2 className="text-base font-semibold text-text">Appearance &amp; Currency</h2>

      <div className="space-y-2">
        <span className="block text-sm font-medium text-text">Theme</span>
        <div
          role="group"
          aria-label="Theme selection"
          className="grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-surface-subtle p-1"
        >
          {THEME_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={themeMode === opt.id}
              onClick={() => handleThemeChange(opt.id)}
              className={[
                'min-h-[40px] rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                themeMode === opt.id
                  ? 'bg-accent text-accent-fg shadow-sm'
                  : 'text-text-muted hover:text-text',
              ].join(' ')}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="currency-select" className="block text-sm font-medium text-text">
          Currency
        </label>
        <select
          id="currency-select"
          value={settings.currencyCode}
          onChange={(e) => handleCurrencyChange(e.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-text focus:border-accent"
        >
          {SUPPORTED_CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
    </Card>
  );
}
