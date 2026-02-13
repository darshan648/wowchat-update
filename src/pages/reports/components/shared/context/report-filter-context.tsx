/**
 * Report Filter Context
 * Provides centralized state management for report filters
 * Eliminates prop drilling by making filter state available throughout the component tree
 */

import type { ReactNode } from 'react';

import { useMemo, useContext, createContext } from 'react';

import type {
  DateRange,
  ReportPopovers,
  AssigneeOption,
  ReportPagination,
  ReportCustomFilters,
} from '../hooks/types';

// ============================================================================
// Context Types
// ============================================================================

/**
 * Assignee search state and actions
 */
export interface AssigneeSearchContext {
  list: AssigneeOption[];
  pagination: ReportPagination;
  isFetching: boolean;
  selectedAssignee: string | number | null;
  selectedAssigneeDtl: any;
  setQueryParams: (params: any) => void;
  setList: (list: any[]) => void;
  setPagination: (pagination: ReportPagination) => void;
  setSelectedAssignee: (id: string | number | null) => void;
}

/**
 * Filter actions
 */
export interface FilterActions {
  handleFilterChange: (option: any, event?: React.MouseEvent<HTMLElement>) => void;
  handleOtherFilterChange: (option: any, event?: React.MouseEvent<HTMLElement>) => void;
  handleApplyCustomDate: (from: any, to: any) => void;
  handleRemoveFilter: (key: string) => void;
  handleCustomFilterChange: (value: any, filterType: string) => void;
}

/**
 * Filter configuration
 */
export interface FilterConfig {
  filter: number | string;
  timeRangeOptions: any[];
  channelCount: any;
  channeTypeObj: any;
  currentCustomFilter: string;
  setCurrentCustomFilter: (value: string) => void;
}

/**
 * Complete filter context value
 */
export interface ReportFilterContextValue {
  // Core state
  dateRange: DateRange | null;
  customFilters: ReportCustomFilters;
  popovers: ReportPopovers;

  // Assignee search
  assigneeSearch: AssigneeSearchContext;

  // Actions
  actions: FilterActions;

  // Configuration
  config: FilterConfig;

  // Setters for parent components
  setCustomFilters: (filters: any) => void;
}

// ============================================================================
// Context Creation
// ============================================================================

const ReportFilterContext = createContext<ReportFilterContextValue | null>(null);

// ============================================================================
// Provider Component
// ============================================================================

interface ReportFilterProviderProps {
  children: ReactNode;
  value: ReportFilterContextValue;
}

/**
 * Provider component for report filter context
 *
 * @example
 * <ReportFilterProvider value={filterContextValue}>
 *   <ReportToolbar />
 *   <ReportChartCard />
 * </ReportFilterProvider>
 */
export function ReportFilterProvider({ children, value }: ReportFilterProviderProps) {
  // Memoize the context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => value, [value]);

  return (
    <ReportFilterContext.Provider value={contextValue}>{children}</ReportFilterContext.Provider>
  );
}

// ============================================================================
// Hook to consume context
// ============================================================================

/**
 * Hook to access report filter context
 * Must be used within a ReportFilterProvider
 *
 * @throws Error if used outside of ReportFilterProvider
 *
 * @example
 * function MyComponent() {
 *   const { dateRange, customFilters, actions } = useReportFilterContext();
 *
 *   return (
 *     <Button onClick={() => actions.handleRemoveFilter('channel')}>
 *       Clear Channel Filter
 *     </Button>
 *   );
 * }
 */
export function useReportFilterContext(): ReportFilterContextValue {
  const context = useContext(ReportFilterContext);

  if (!context) {
    throw new Error(
      'useReportFilterContext must be used within a ReportFilterProvider. ' +
        'Make sure your component is wrapped with <ReportFilterProvider>.'
    );
  }

  return context;
}

// ============================================================================
// Convenience Hooks
// ============================================================================

/**
 * Hook to access only date range state
 */
export function useDateRange() {
  const { dateRange } = useReportFilterContext();
  return dateRange;
}

/**
 * Hook to access only custom filters
 */
export function useCustomFilters() {
  const { customFilters, setCustomFilters } = useReportFilterContext();
  return { customFilters, setCustomFilters };
}

/**
 * Hook to access only filter actions
 */
export function useFilterActions() {
  const { actions } = useReportFilterContext();
  return actions;
}

/**
 * Hook to access only assignee search
 */
export function useAssigneeSearch() {
  const { assigneeSearch } = useReportFilterContext();
  return assigneeSearch;
}

/**
 * Hook to access only popovers
 */
export function useFilterPopovers() {
  const { popovers } = useReportFilterContext();
  return popovers;
}

/**
 * Hook to access only filter config
 */
export function useFilterConfig() {
  const { config } = useReportFilterContext();
  return config;
}
