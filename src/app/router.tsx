import { createBrowserRouter } from 'react-router-dom';
import { AppLayout } from './layout/AppLayout';
import { Card } from '@/shared/ui';

function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight text-text">{title}</h1>
      <Card>
        <p className="text-sm text-text-muted">{description}</p>
      </Card>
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
        element: (
          <PlaceholderPage
            title="Current Split"
            description="Active split workspace will appear here."
          />
        ),
      },
      {
        path: 'result',
        element: (
          <PlaceholderPage
            title="Settlement Result"
            description="Per-person breakdown and who pays whom."
          />
        ),
      },
      {
        path: 'history',
        element: (
          <PlaceholderPage
            title="History"
            description="Completed splits will appear here."
          />
        ),
      },
      {
        path: 'dashboard',
        element: (
          <PlaceholderPage
            title="Dashboard"
            description="Spending charts and totals will appear here."
          />
        ),
      },
      {
        path: 'people',
        element: (
          <PlaceholderPage
            title="People"
            description="Manage friends and mark yourself."
          />
        ),
      },
      {
        path: 'settings',
        element: (
          <PlaceholderPage
            title="Settings"
            description="Theme, currency, backup, and storage status."
          />
        ),
      },
    ],
  },
]);
