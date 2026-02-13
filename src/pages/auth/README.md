# Auth Module (`src/pages/auth`)

This folder contains the application’s authentication pages, UI building blocks, and supporting logic (Redux slice + RTK Query API) for:

- Sign in / Sign up flows
- Email verification + code entry
- Password reset / update flows
- Auto-login (impersonation/token-based login)
- Permissions/authorization helpers (route gating + navigation filtering)

## How It Fits Together

- Routing is defined in `routes/auth.tsx` and mounted into the app route tree.
- Each page entry (`sign-in.tsx`, `sign-up.tsx`, etc.) is a thin wrapper that sets `<Helmet />` metadata and renders a `*View` component.
- `components/**` holds feature-scoped UI and hooks for each auth screen.
- `slice/**` holds the auth Redux slice state and RTK Query endpoints.
- `hooks/**` holds app-wide permission helpers used by routes/layouts (documented separately in `hooks/README.md`).

## Directory Tree (Every File)

```text
src/pages/auth/
├─ README.md                      — This document (module overview + tree).
├─ reset-password.tsx             — Page entry: sets metadata + renders ResetPasswordView.
├─ sign-in.tsx                    — Page entry: sets metadata + renders SignInView.
├─ sign-up.tsx                    — Page entry: sets metadata + renders SignUpView.
├─ update-password.tsx            — Page entry: sets metadata + renders UpdatePasswordView.
├─ verify.tsx                     — Page entry: sets metadata + renders VerifyView.
│
├─ components/
│  ├─ auto-login/
│  │  ├─ AutoLoginView.tsx        — View: wires Recaptcha provider + renders AutoLoginLoader.
│  │  ├─ components/
│  │  │  └─ AutoLoginLoader.tsx   — Presentational loader (animated logo + AuthLoader + message).
│  │  ├─ hooks/
│  │  │  ├─ use-auto-login.ts     — Orchestrates token login flow (recaptcha, logout, login, redirect).
│  │  │  ├─ use-login-error-handler.ts — Centralized error mapping + redirects/toasts.
│  │  │  └─ use-logout-handler.ts — Clears app state on logout success (auth/chat/channel/setting).
│  │  └─ types/
│  │     └─ index.ts              — Types for auto-login params, errors, and hook returns.
│  │
│  ├─ change-password/
│  │  ├─ ChangePasswordForm.tsx   — Feature form container for change-password UX.
│  │  ├─ components/
│  │  │  └─ ChangePasswordFields.tsx — Input fields UI for password change.
│  │  ├─ hooks/
│  │  │  ├─ use-change-password.ts — Change-password submission logic + state orchestration.
│  │  │  ├─ use-password-schema.ts — Validation schema builder (zod/yup/etc. depending on impl).
│  │  │  └─ use-password-visibility.ts — Toggles password visibility UI state.
│  │  └─ types/
│  │     └─ index.ts              — Types for change-password feature.
│  │
│  ├─ reset-password/
│  │  ├─ ResetPasswordView.tsx    — View: orchestrates reset-password UI and hooks.
│  │  ├─ components/
│  │  │  └─ ResetPasswordForm.tsx — Form UI for requesting reset / entering details.
│  │  ├─ hooks/
│  │  │  ├─ use-reset-error-handler.ts — Error handling + UX decisions for reset flow.
│  │  │  └─ use-reset-password.ts — Reset-password orchestration (API calls, redirects).
│  │  └─ types/
│  │     └─ index.ts              — Types for reset-password feature.
│  │
│  ├─ sign-in/
│  │  ├─ SignInForm.tsx           — Composes SignInFormFields + footer/help into a clean form.
│  │  ├─ SignInView.tsx           — View: Recaptcha provider + SignInContainer (loader + form).
│  │  ├─ components/
│  │  │  ├─ SignInFooter.tsx      — Footer actions/links (e.g., sign-up/reset password).
│  │  │  ├─ SignInFormFields.tsx  — Email/password fields + validation error rendering.
│  │  │  └─ SignInHelpTips.tsx    — Optional inline tips/help content for sign-in.
│  │  ├─ hooks/
│  │  │  ├─ use-sign-in-error.ts  — Maps login API errors to toasts/UX.
│  │  │  └─ useSignIn.ts          — Main sign-in hook (form, submit, API, state, routing).
│  │  └─ types/
│  │     └─ index.ts              — Types for sign-in feature.
│  │
│  ├─ sign-up/
│  │  ├─ SignUpForm.tsx           — Sign-up form orchestrator (steps + submission).
│  │  ├─ SignUpView.tsx           — View: Recaptcha provider + header + SignUpForm + loader.
│  │  ├─ components/
│  │  │  ├─ SignUpErrors.tsx      — Aggregated error rendering for the sign-up flow.
│  │  │  ├─ SignUpNavigation.tsx  — Back/next navigation UI for multi-step signup.
│  │  │  ├─ SignUpProgress.tsx    — Step progress indicator UI.
│  │  │  └─ steps/
│  │  │     ├─ CompanyInfoStep.tsx — Step UI: organization/company details.
│  │  │     ├─ PersonalInfoStep.tsx — Step UI: personal user details.
│  │  │     └─ PlanSelectionStep.tsx — Step UI: subscription/plan selection.
│  │  ├─ hooks/
│  │  │  ├─ use-step-styles.ts    — Central step UI styling helpers.
│  │  │  ├─ useSignUp.ts          — Main sign-up orchestration (state, API, routing).
│  │  │  └─ useSignUpFields.ts    — Field wiring/validation mapping for sign-up steps.
│  │  └─ types/
│  │     └─ index.ts              — Types for sign-up feature.
│  │
│  ├─ update-password/
│  │  ├─ UpdatePasswordView.tsx   — View: orchestrates update-password UX + hooks.
│  │  ├─ components/
│  │  │  └─ UpdatePasswordForm.tsx — Form UI for updating password.
│  │  ├─ hooks/
│  │  │  ├─ use-update-password-error-handler.ts — Centralized errors for update flow.
│  │  │  └─ useUpdatePasswordFields.ts — Field wiring/validation for update flow.
│  │  └─ types/
│  │     └─ index.ts              — Types for update-password feature.
│  │
│  └─ verify/
│     ├─ VerifyView.tsx           — View: form + resend code + return link + loader.
│     ├─ components/
│     │  └─ VerifyForm.tsx        — Form UI for entering verification code and user info.
│     ├─ hooks/
│     │  ├─ use-verify-error-handler.ts — Error mapping for verify-code flow.
│     │  └─ useVerifyFields.ts    — Verification form wiring (methods, submit, resend timer).
│     └─ types/
│        └─ index.ts              — Types for verify feature.
│
├─ hooks/
│  ├─ README.md                   — Permissions/authz subsystem documentation and plan.
│  ├─ index.ts                    — Public exports for permissions/hooks helpers.
│  ├─ permission-gate.tsx         — Generic “allowed vs fallback” render gate.
│  ├─ permission-loading-screen.tsx — Standard loading UI for permission fetching.
│  ├─ permission-utils.ts         — Shared normalization + permission/tenant utilities.
│  ├─ permissionWrapper.tsx       — Route/UI wrapper enforcing module access + redirects.
│  ├─ permissions-context.ts      — Context definition (PremissionContext + alias).
│  ├─ permissions-provider.tsx    — Provider composing hooks and exposing context API.
│  ├─ use-permissions-context.ts  — Context consumers (legacy + alias hooks).
│  ├─ useActiveSubscriptionEffect.ts — Subscription side-effect used by provider.
│  ├─ useModulePermissions.ts     — Convenience hook returning {isView,isCreate,...} flags.
│  ├─ useNavPermissionFilter.ts   — Filters nav config based on permissions and role.
│  ├─ usePermissionChecks.ts      — hasPermission + hasModuleActionPermission helpers.
│  └─ usePermissionsSource.ts     — Resolves/normalizes permissions (login + persisted fallback).
│
├─ jwt/
│  ├─ sign-in.tsx                 — Legacy JWT auth page using `src/auth/view/jwt`.
│  ├─ sign-up.tsx                 — Legacy JWT auth page using `src/auth/view/jwt`.
│  └─ verify.tsx                  — Legacy JWT auth page using `src/auth/view/jwt`.
│
├─ routes/
│  └─ auth.tsx                    — Route objects for auth pages + layouts/guards.
│
├─ shared/
│  ├─ AuthLoader.tsx              — Reusable blocking loader overlay (Backdrop + spinner).
│  └─ index.ts                    — Barrel export for shared components.
│
└─ slice/
   ├─ authApi.ts                  — RTK Query endpoints (register/login/verify/reset/logout).
   └─ authSlice.ts                — Redux slice storing auth API data + matchers.
```

## Conventions Used Here

- `*View.tsx` is the screen-level orchestrator (wires hooks + composes the UI).
- `components/**` are mostly presentational and reusable within their feature.
- `hooks/**` implement orchestration and side effects (API calls, routing, timers, validation wiring).
- `types/index.ts` keeps feature-specific types co-located for maintainability.

