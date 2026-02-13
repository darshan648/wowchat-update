import { UsePopoverReturn } from 'minimal-shared/hooks';

export interface DateRange {
  from: string | Date | null;
  to: string | Date | null;
}

export interface ReportFilterItem {
  id: string | number;
  name: string;
  label: string;
}

export interface ReportCustomFilters {
  channel: ReportFilterItem | null;
  channel_type: ReportFilterItem | null;
  teams: ReportFilterItem | null;
  user: ReportFilterItem | null;
  groupBy?: string;
}

export interface ReportPagination {
  fetched: number;
  total: number;
}

export interface ReportPopovers {
  filterActions: UsePopoverReturn<any>;
  customDateRange: UsePopoverReturn<any>;
  otherFilterActions: UsePopoverReturn<any>;
  assigneePopOver: UsePopoverReturn<any>;
}

export interface AssigneeOption {
  id: string | number;
  name?: string;
  email?: string;
  ProfileURL?: string;
  channelType?: string;
  teamName?: string;
  channelName?: string;
  [key: string]: any;
}
