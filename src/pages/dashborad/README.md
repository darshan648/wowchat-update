# Dashboard Module Architecture

This module implements the main dashboard view for the Core 365 application. It has been refactored to follow a modular, component-based architecture with separated logic and presentation.

## Directory Structure

The `components` directory is the core of the dashboard module, organized by feature area:

```
src/pages/dashborad/components/
├── analytics/           # Analytics section (Call Volume, Ticket Distribution)
│   ├── components/      # UI-only components (Charts, Cards)
│   ├── hooks/           # Data fetching and extraction logic (useAnalytics)
│   └── view.tsx         # Main container for the analytics section
├── call-metrics/        # Call Metrics section
│   ├── components/      # Call summary cards
│   ├── hooks/           # Logic for call statistics (useCallMetrics)
│   └── view.tsx         # Main container
├── channels/            # Channel Performance section
│   ├── components/      # Channel summary cards
│   ├── hooks/           # Logic for channel counts (useChannelsSection)
│   └── view.tsx         # Main container
├── conversations/       # Conversations section (Message Activity, Key Metrics)
│   ├── components/      # KeyMetricWidget, StatusCard, Charts
│   ├── hooks/           # Logic for conversation data (useConversationsSection)
│   └── view.tsx         # Main container
├── common/              # Shared UI components
│   ├── dashboard-filter.tsx
│   ├── quick-tips.tsx
│   ├── section-error.tsx  # Unified error boundary component
│   └── welcome-banner.tsx
└── dashboard-view.tsx   # Top-level layout component
```

## Key Architectural Patterns

1.  **Orchestrator-UI Pattern**: Each section has a `view.tsx` that acts as an orchestrator. It uses a custom hook (e.g., `useAnalytics`) to fetch data and handle state, then passes pure data to dumb UI components in the `components/` subfolder.

2.  **Logic Separation**: Business logic, API calls, and data transformation are strictly kept in `hooks/`. View components focus solely on rendering.

3.  **Unified & Granular Error Handling**: Sections do not crash the entire dashboard on failure. They catch errors via their hooks and display a localized `SectionError` component. Complex sections like "Conversations" and "Analytics" now support granular error states (e.g., `isMessageError`, `isContactError`), ensuring that a failure in one widget does not hide the entire section.

4.  **Memoization**: `dateRange` objects are memoized in view components to prevent unnecessary API re-fetches and infinite loops.

5.  **API Payload Standardization**: Dashboard API endpoints now consistently use `from` and `to` for date ranges in their payloads, mapped from `startDate` and `endDate` within the hooks.

## Adding a New Section

1.  Create a new folder in `components/`.
2.  Add a `view.tsx` (Orchestrator).
3.  Create a `hooks/` folder and add a `use[SectionName].ts` hook.
4.  Create a `components/` folder for specific UI widgets.
5.  Import and add the section to `dashboard-view.tsx`.
