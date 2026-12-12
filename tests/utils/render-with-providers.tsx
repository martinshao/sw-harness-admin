import { render } from '@testing-library/react';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/app/providers/AppProviders';
import { createTestRouter } from '@/app/router';
import { createTestQueryClient } from './create-test-query-client';
export function renderApp(path = '/') {
  const router = createTestRouter([path]);
  const queryClient = createTestQueryClient();
  return {
    router,
    queryClient,
    ...render(
      <AppProviders queryClient={queryClient}>
        <RouterProvider router={router} />
      </AppProviders>,
    ),
  };
}
