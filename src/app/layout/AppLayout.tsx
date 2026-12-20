import {
  BarChart3,
  Clock,
  Moon,
  Receipt,
  Scale,
  Settings,
  Sun,
  Users,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { PwaStatusBanners } from '@/modules/pwa';
import { useThemeStore } from '@/shared/theme';
import { ToastContainer } from '@/shared/ui';

const NAV_ITEMS = [
  { to: '/', label: 'Split', icon: Receipt, end: true },
  { to: '/result', label: 'Result', icon: Scale, end: false },
  { to: '/history', label: 'History', icon: Clock, end: false },
  { to: '/dashboard', label: 'Stats', icon: BarChart3, end: false },
  { to: '/people', label: 'People', icon: Users, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
] as const;

export function AppLayout() {
  const resolvedTheme = useThemeStore((s) => s.resolved);
  const cycleMode = useThemeStore((s) => s.cycleMode);

  return (
    <div className="flex min-h-screen bg-bg text-text">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-fg"
      >
        Skip to main content
      </a>
      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface md:flex"
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent text-sm font-bold text-accent-fg">
              P
            </span>
            <span className="text-lg font-bold tracking-tight text-text">
              Partio
            </span>
          </div>
          <button
            type="button"
            onClick={cycleMode}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-text-muted hover:bg-surface-subtle hover:text-text"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'flex min-h-[44px] items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-contrast-card text-contrast-fg shadow-sm'
                    : 'text-text-muted hover:bg-surface-subtle hover:text-text',
                ].join(' ')
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur md:hidden">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-xs font-bold text-accent-fg">
              P
            </span>
            <span className="text-base font-bold tracking-tight text-text">
              Partio
            </span>
          </div>
          <button
            type="button"
            onClick={cycleMode}
            aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-text-muted hover:bg-surface-subtle hover:text-text"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>
        </header>

        <main
          id="main-content"
          className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 pb-24 md:px-8 md:py-6 md:pb-8"
        >
          <div className="mb-4">
            <PwaStatusBanners />
          </div>
          <Outlet />
        </main>
      </div>

      {/* Floating Pill Bottom Tab Bar (Mobile) */}
      <nav
        aria-label="Bottom navigation"
        className="fixed bottom-3 left-3 right-3 z-30 grid grid-cols-6 rounded-full bg-contrast-card px-2 py-1.5 shadow-xl md:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1 text-[10px] font-medium transition-all',
                isActive
                  ? 'bg-surface text-text shadow-sm'
                  : 'text-contrast-muted hover:text-contrast-fg',
              ].join(' ')
            }
          >
            <Icon className="h-4 w-4" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <ToastContainer />
    </div>
  );
}
