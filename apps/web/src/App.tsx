import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { queryClient } from './lib/queryClient';
import { setLogoutHandler } from './lib/api';
import { Toaster } from './components/ui/sonner';

export function App() {
  useEffect(() => {
    setLogoutHandler(() => {
      const target = '/login';
      if (window.location.pathname !== target) {
        window.location.assign(target);
      }
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
