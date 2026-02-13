import type { RouteObject } from 'react-router';

import { Suspense } from 'react';
import { Outlet } from 'react-router';

import lazyWithReload from 'src/utils/lazyWithReload';

import { CONFIG } from 'src/global-config';
import { DashboardLayout } from 'src/layouts/dashboard';
import { PermissionWrapper } from 'src/pages/auth/hooks/permissionWrapper';

import { LoadingScreen } from 'src/components/loading-screen';

import { AuthGuard } from 'src/auth/guard';

import { usePathname } from '../../../routes/hooks';

// Lazy-loaded pages
const OrganizationPage = lazyWithReload(() => import('src/pages/setting/components/organization'));
const UsersListPage = lazyWithReload(() => import('src/pages/setting/components/users/users-list'));
const TeamsListPage = lazyWithReload(() => import('src/pages/setting/components/teams/teams-list'));
const CustomLabelListPage = lazyWithReload(
  () => import('src/pages/setting/components/custom-labels')
);
const TemplateListPage = lazyWithReload(() => import('src/pages/setting/components/templates'));
const WhatsappTemplate = lazyWithReload(
  () => import('src/pages/setting/components/whatsapp-templates')
);
const DidManagePage = lazyWithReload(() => import('src/pages/setting/components/did-manage'));
const UserDetailsPage = lazyWithReload(() => import('src/pages/setting/user-details'));
const TeamDetailsPage = lazyWithReload(
  () => import('src/pages/setting/components/teams/teamDetailPage')
);
const BillingPage = lazyWithReload(() => import('src/pages/setting/components/billing'));
const BillingDetail = lazyWithReload(
  () => import('src/pages/setting/components/billing/invoice-detail')
);
const WebhookPage = lazyWithReload(
  () => import('src/pages/setting/components/webhooks/webhook-list')
);
const CustomFieldsPage = lazyWithReload(() => import('src/pages/setting/components/custom-fields'));
const DiscountPage = lazyWithReload(() => import('src/pages/setting/components/discounts'));
const LifeCyclePage = lazyWithReload(() => import('src/pages/setting/lifecycle'));
const LineTemplate = lazyWithReload(
  () => import('src/pages/setting/components/line-templates/LineTemplatePage')
);
const LineTemplateAdd = lazyWithReload(
  () => import('src/pages/setting/components/line-templates/lineTemplateAdd')
);
const LineTemplateEdit = lazyWithReload(
  () => import('src/pages/setting/components/line-templates/lineTemplateEdit')
);

const RoleManagementPage = lazyWithReload(
  () => import('src/pages/setting/components/role-management')
);

// const TemplateCreatePage = lazyWithReload(
//   () => import('src/pages/setting/components/whatsapptemplate/templateCreate')
// );

// Suspense wrapper with dynamic key for pathname
function SuspenseOutlet() {
  const pathname = usePathname();
  return (
    <Suspense key={pathname} fallback={<LoadingScreen />}>
      <Outlet />
    </Suspense>
  );
}

// Layout wrapped in auth guard if needed
const getLayout = () =>
  CONFIG.auth.skip ? (
    <DashboardLayout>
      <SuspenseOutlet />
    </DashboardLayout>
  ) : (
    <AuthGuard>
      <DashboardLayout>
        <SuspenseOutlet />
      </DashboardLayout>
    </AuthGuard>
  );

// Helper to wrap a component with PermissionWrapper
const withPermission = (
  module: string | string[],
  Component: React.LazyExoticComponent<React.ComponentType<any>>
) => (
  <PermissionWrapper module={module}>
    <Component />
  </PermissionWrapper>
);

// Route config
export const settingRoutes: RouteObject[] = [
  {
    path: 'setting',
    element: getLayout(),
    children: [
      {
        index: true,
        element: withPermission('user', UsersListPage),
      },
      {
        path: 'organization',
        element: withPermission('organization', OrganizationPage),
      },
      {
        path: 'user',
        element: null,
        children: [
          {
            index: true,
            element: withPermission('user', UsersListPage),
          },
          {
            path: ':id/details',
            element: withPermission('user', UserDetailsPage),
          },
        ],
      },
      {
        path: 'teams',
        element: null,
        children: [
          {
            index: true,
            element: withPermission('user', TeamsListPage),
          },
          {
            path: ':id/details',
            element: withPermission('user', TeamDetailsPage),
          },
        ],
      },

      {
        path: 'custom-labels',
        element: withPermission('label', CustomLabelListPage),
      },
      {
        path: 'template',
        element: withPermission('template', TemplateListPage),
      },
      {
        path: 'whatsapp-template',
        element: null,
        children: [
          {
            index: true,
            element: withPermission('template', WhatsappTemplate),
          },
          // {
          //   path: 'add',
          //   element: withPermission('template', TemplateCreatePage),
          // },
        ],
      },
      {
        path: 'did-manage',
        element: withPermission('call', DidManagePage),
      },
      {
        path: 'billing',
        element: null,
        children: [
          {
            index: true,
            element: withPermission(['billing', 'bill'], BillingPage),
          },
          {
            path: ':id/invoice',
            element: withPermission(['billing', 'bill'], BillingDetail),
          },
        ],
      },
      {
        path: 'webhook',
        element: withPermission('webhook', WebhookPage),
      },
      {
        path: 'custom-fields',
        element: withPermission('custom-fields', CustomFieldsPage),
      },
      {
        path: 'discount',
        element: withPermission('discount', DiscountPage),
      },
      {
        path: 'lifecycle',
        element: withPermission('lifecycle', LifeCyclePage),
      },
      {
        path: 'linetemplate',
        element: null,
        children: [
          { index: true, element: withPermission('linetemplate', LineTemplate) },
          { path: 'add', element: withPermission('linetemplate', LineTemplateAdd) },
          { path: ':id/edit', element: withPermission('linetemplate', LineTemplateEdit) },
        ],
      },
      {
        path: 'roles',
        element: withPermission('user', RoleManagementPage),
      },
    ],
  },
];
