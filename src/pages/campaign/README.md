# Campaigns List Implementation

This module manages Marketing Campaigns using the standardized list architecture.

## Architecture

The implementation follows the `useListManager` pattern.

### 📂 Key Files

| Type      | File                                                                       | Purpose                                  |
| :-------- | :------------------------------------------------------------------------- | :--------------------------------------- |
| **View**  | [`components/campaign-list-view.tsx`](./components/campaign-list-view.tsx) | Presentation layer.                      |
| **Hook**  | [`hooks/use-campaign-list.ts`](./hooks/use-campaign-list.ts)               | Encapsulates campaign management logic.  |
| **Utils** | [`utils/transform-campaign-data.ts`](./utils/transform-campaign-data.ts)   | Data transformation (Status formatting). |

### 🛠 Features

- **Context Management**: Updates `CampaignContext` when editing a campaign.
- **Data Fetching**: Uses `useGetCampaignListMutation`.
- **Status Display**: Visual status indicators (Draft, Sent, Scheduled).

### 📦 Dependencies

- `src/hook/list/useListManager`
- `src/pages/campaign/slice/campaignApi`
