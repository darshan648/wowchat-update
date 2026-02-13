import type { RouteObject } from 'react-router';

import { Navigate } from 'react-router';

import lazyWithReload from 'src/utils/lazyWithReload';

import { CONFIG } from 'src/global-config';

import { authRoutes } from './auth';

// ----------------------------------------------------------------------

const Page404 = lazyWithReload(() => import('src/pages/error/404'));

export const routesSection: RouteObject[] = [
  {
    path: '/',
    element: <Navigate to={CONFIG.auth.redirectPath} replace />,
  },

  // Auth
  ...authRoutes,

  // No match
  { path: '*', element: <Page404 /> },
];
