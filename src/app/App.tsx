import { RouterProvider } from 'react-router-dom';
import { PwaProvider } from '@/modules/pwa';
import { DatabaseInitProvider } from './providers/DatabaseInitProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { router } from './router';

export function App() {
  return (
    <DatabaseInitProvider>
      <ThemeProvider>
        <PwaProvider>
          <RouterProvider router={router} />
        </PwaProvider>
      </ThemeProvider>
    </DatabaseInitProvider>
  );
}
