import { createBrowserRouter } from 'react-router';
import AppLayout from '@/components/AppLayout';
import { ROUTES } from '@/constants/routes';
import Home from '@/pages/Home';
import NotFound from '@/pages/NotFound';

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: ROUTES.home, element: <Home /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export { router };
