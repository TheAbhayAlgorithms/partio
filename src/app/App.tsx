import { RouterProvider } from 'react-router-dom';
import { DatabaseInitProvider } from './providers/DatabaseInitProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { router } from './router';

export function App() {
  return (
    <DatabaseInitProvider>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </DatabaseInitProvider>
  );
}
