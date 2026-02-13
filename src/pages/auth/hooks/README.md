# Auth Permissions Hooks

This folder provides the app’s permission/authorization subsystem, used for:

- Route access control (module-level gating)
- Navigation filtering (sidebar items based on permissions)
- Action-level checks (create/edit/delete/import/export/view)

## Tree (Every File)

```text
hooks/
├─ README.md                      — This document (overview + call graph + file map).
├─ index.ts                       — Barrel exports for common imports.
│
├─ permissions-context.ts         — Context objects (PremissionContext + PermissionContext alias).
├─ permissions-provider.tsx       — Provider composing permission hooks + exposing context API.
├─ use-permissions-context.ts     — Consumer hooks (usePremissionContext + usePermissionContext alias).
│
├─ permission-utils.ts            — Shared normalization helpers + tenant/role getters + types.
├─ usePermissionsSource.ts        — Resolves permissions map (login data or persisted fallback).
├─ usePermissionChecks.ts         — hasPermission + hasModuleActionPermission from a permissions map.
├─ useNavPermissionFilter.ts      — Filters nav config based on permissions + role special-cases.
├─ useActiveSubscriptionEffect.ts — Subscription side-effect (updates setting slice).
├─ useModulePermissions.ts        — Convenience hook returning {isView,isCreate,isEdit,...}.
│
├─ permission-gate.tsx            — Generic UI gate (allowed → children, denied → fallback).
├─ permission-loading-screen.tsx  — Standard permissions-loading UI (DashboardLayout + loader).
├─ permissionWrapper.tsx          — Permission-aware wrapper (loader, billing redirect, 403 redirect).
└─ withModulePermission.tsx       — Route helper wrapping module routes in PermissionWrapper.
```

## Runtime Call Flow (Who Calls What)

**1) Provider is mounted at app root**
- `App.tsx` wraps the entire application with `PremissionProvider`.
- `PremissionProvider` (permissions-provider.tsx) composes:
  - `useActiveSubscriptionEffect` (subscription fetch → setting state)
  - `usePermissionsSource` (permissions resolve/normalize)
  - `usePermissionChecks` (permission predicates)
  - `useNavPermissionFilter` (nav filtering)
  - Then it provides these via `PremissionContext` (permissions-context.ts).

**2) Layout uses permissions to filter sidebar navigation**
- `DashboardLayout` calls `usePremissionContext()` and uses `handleNavPremissionCheck(dashboardNavData)` to compute visible nav items.

**3) Routes are gated by module permissions**
- The main route config wraps feature route groups using `withModulePermission(module, routes)`.
- `withModulePermission` returns a route wrapper that renders `PermissionWrapper`.
- `PermissionWrapper` uses `usePremissionContext()` (use-permissions-context.ts) to decide:
  - show a loader (renders `PermissionLoadingScreen`)
  - redirect `/dashboard` → `/setting/billing` in billing-only cases
  - redirect to `/403` when access is denied (via `PermissionGate`)

**4) Settings routes also gate individual pages**
- `settingRoutes` uses `PermissionWrapper` directly to wrap specific settings screens.

**5) Feature screens can check action permissions**
- Many screens call `useModulePermissions` to get friendly booleans like `isCreate`, `isEdit`, etc.
- `useModulePermissions` delegates to `hasModuleActionPermission` from context, which is implemented by `usePermissionChecks`.

## File Responsibilities + Direct Consumers

### Public entrypoint
- `index.ts`
  - Purpose: barrel exports so consumers can import from `pages/auth/hooks`.
  - Used by: `DashboardLayout` and other shared UI/features.

### Context + provider layer
- `permissions-context.ts`
  - Purpose: defines `PremissionContext` and an alias `PermissionContext`.
  - Used by: `permissions-provider.tsx`, `use-permissions-context.ts`.

- `permissions-provider.tsx`
  - Purpose: reads `auth.loginApiData` and publishes permission utilities to context.
  - Mounted by: `App.tsx`.

- `use-permissions-context.ts`
  - Purpose: `usePremissionContext()` (legacy name) + `usePermissionContext()` (alias).
  - Used by: `permissionWrapper.tsx`, `useModulePermissions.ts`, `DashboardLayout`.

### Core logic (reusable hooks)
- `permission-utils.ts`
  - Purpose: central module key normalization + safe tenant/role getters + permission types.
  - Used by: `usePermissionChecks.ts`, `useNavPermissionFilter.ts`, `useActiveSubscriptionEffect.ts`, `useModulePermissions.ts`.

- `usePermissionsSource.ts`
  - Purpose: resolve permissions map from `loginApiData.permissions`, fallback to persisted redux state, then merge always-enabled modules.
  - Used by: `permissions-provider.tsx`.

- `usePermissionChecks.ts`
  - Purpose: exposes `hasPermission` and `hasModuleActionPermission` based on a permissions map.
  - Used by: `permissions-provider.tsx` (and indirectly by most screens through context).

- `useNavPermissionFilter.ts`
  - Purpose: centralizes sidebar-nav filtering rules and special-cases.
  - Used by: `permissions-provider.tsx`.

- `useActiveSubscriptionEffect.ts`
  - Purpose: fetch active subscription and update `setting` slice when tenant is not `MASTER`.
  - Used by: `permissions-provider.tsx`.

- `useModulePermissions.ts`
  - Purpose: convenience adapter returning `isView/isCreate/isEdit/isDelete/isImport/isExport`.
  - Used by: multiple feature modules (tables/forms/actions) and sometimes layouts.

### UI + routing helpers
- `permission-gate.tsx`
  - Purpose: reusable gate component for allow/deny rendering.
  - Used by: `permissionWrapper.tsx`.

- `permission-loading-screen.tsx`
  - Purpose: standardized loader UI while permissions are not yet available.
  - Used by: `permissionWrapper.tsx`.

- `permissionWrapper.tsx`
  - Purpose: wrapper component for routes/pages requiring a module permission; handles loader + redirects.
  - Used by: `withModulePermission.tsx` and settings routes.

- `withModulePermission.tsx`
  - Purpose: helper to wrap `RouteObject[]` under a permission gate.
  - Used by: the main route config to gate feature route groups.

## Usage Recommendations (Best Practices)

- Prefer importing from `index.ts` for stability, and only deep-import when necessary.
- Normalize module keys using `normalizeModuleKey` when constructing permission checks outside the provider.
- Keep special-cases centralized in `useNavPermissionFilter` and `PermissionWrapper` so feature screens stay simple.

