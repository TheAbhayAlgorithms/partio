import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { DashboardPage } from '@/modules/dashboard';
import { HistoryPage } from '@/modules/history';
import { PeoplePage } from '@/modules/people';
import { SettingsPage } from '@/modules/settings';
import { ResultPage } from '@/modules/settlement';
import { SplitPage } from '@/modules/split';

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
        element: <HistoryPage />,
      },
      {
        path: 'dashboard',
        element: <DashboardPage />,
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
