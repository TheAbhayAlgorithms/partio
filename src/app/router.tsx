import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { PeoplePage } from '@/modules/people';
import { SettingsPage } from '@/modules/settings';
import { ResultPage } from '@/modules/settlement';
import { SplitPage } from '@/modules/split';

const HistoryPage = lazy(() =>
  import('@/modules/history').then((m) => ({ default: m.HistoryPage })),
);
const DashboardPage = lazy(() =>
  import('@/modules/dashboard').then((m) => ({ default: m.DashboardPage })),
);

function RouteFallback() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-44 animate-pulse rounded-xl bg-surface-subtle" />
      <div className="h-40 animate-pulse rounded-2xl bg-surface-subtle" />
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <SplitPage />,
      },
      {
        path: 'result',
        element: <ResultPage />,
      },
      {
        path: 'history',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <HistoryPage />
          </Suspense>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <Suspense fallback={<RouteFallback />}>
            <DashboardPage />
          </Suspense>
        ),
      },
      {
        path: 'people',
        element: <PeoplePage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
    ],
  },
]);
