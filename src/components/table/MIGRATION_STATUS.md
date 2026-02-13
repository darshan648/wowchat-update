# Migration Status: useTableConfig

The following components have been refactored to use `useTableConfig` for standardized state management and filtering.

## ✅ Completed Files (Total: 23)

### Core Modules

1.  `setting/components/template-list-view.tsx`
2.  `setting/components/webhook-list-view.tsx`
3.  `setting/components/custom-label-list-view.tsx`
4.  `setting/components/did-manage-list-view.tsx`
5.  `setting/components/discount-list-view.tsx`
6.  `setting/components/line-template/line-template-list.tsx`
7.  `setting/components/line-template/card-template-list.tsx`
8.  `setting/components/whatsapp-template-list-view.tsx`
9.  `setting/currentPlan.tsx`
10. `channel/components/channel-list-view.tsx`
11. `campaign/components/audience.tsx`

### Complex & Featured

12. `campaign/components/create-template.tsx`
13. `campaign/components/campaign-list-view.tsx`
14. `setting/components/users-list-view.tsx`
15. `setting/components/teams-list-view.tsx`
16. `tickets/components/ticket-list-view.tsx`
17. `chat/components/shared/dialogs/select-record-dialog.tsx`
18. `accounts/components/account-list-view.tsx`
19. `contacts/components/contact-list-view.tsx`
20. `contacts/components/conversation-list-view.tsx`

### Additional Refactors

21. `campaign/components/campaignDetail.tsx` (Custom Transform)
22. `tenants/components/tenant-list-view.tsx` (Manual State Migration)
23. `reports/components/callLog-list-view.tsx` (Sorting & Filtering)

## 🚫 Excluded Files

1.  `setting/invoice-list-view.tsx` - Incompatible cursor-based pagination.
2.  `setting/components/custom-fields/custom-fields-list-view.tsx` - Uses specialized `useCustomField` hook.
3.  `reports/components/conversation-report-view.tsx` - Not a list view.
