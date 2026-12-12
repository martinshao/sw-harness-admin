import {
  createBrowserRouter,
  createMemoryRouter,
  Navigate,
  type RouteObject,
} from 'react-router-dom';
import { CustomersPage } from '@/features/customers';
import { PlansPage } from '@/features/plans';
import { NotFoundPage } from '@/shared/components/NotFoundPage';
import { AdminLayout } from '../layouts/AdminLayout';

export const routes: RouteObject[] = [
  {
    element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="/customers" replace /> },
      { path: '/customers', element: <CustomersPage /> },
      { path: '/plans', element: <PlansPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
export function createAppRouter() {
  return createBrowserRouter(routes);
}
export function createTestRouter(initialEntries: string[] = ['/']) {
  return createMemoryRouter(routes, { initialEntries });
}
