import type { Dayjs } from 'dayjs';
import type { IUserTableFilters } from 'src/types/user';
import type { UseSetStateReturn } from 'minimal-shared/hooks';

import type { UseTableReturn } from '../hooks/use-table';
import type { TableHeadCellProps } from '../components/head/table-head-custom';

// ----------------------------------------------------------------------
// Shared Action Handlers
// ----------------------------------------------------------------------

export interface TableActionHandlers {
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onView?: (id: string) => void;
  onPreview?: (id: string) => void;
  onResendMail?: (id: string) => string;
}

// ----------------------------------------------------------------------
// Shared Filter State
// ----------------------------------------------------------------------

export interface TableFilterState {
  filters: { [key: string]: string };
  dateTimeFiltre: Array<{ id: string; fromDate: Dayjs; toDate: Dayjs }>;
  globalSearch: string;
}

// ----------------------------------------------------------------------
// Shared Selection State
// ----------------------------------------------------------------------

export interface TableSelectionState {
  selected: string[];
  selectAllFilter: {
    active: boolean;
    filterType: 'all' | 'in' | 'not in';
    ids: string[];
  };
}

// ----------------------------------------------------------------------
// Shared Permission Flags
// ----------------------------------------------------------------------

export interface TablePermissions {
  isCreate: boolean;
  isEdit: boolean;
  isDelete: boolean;
  isImport: boolean;
  isExport: boolean;
  isView: boolean;
}

// ----------------------------------------------------------------------
// Common Cell Renderer Props
// ----------------------------------------------------------------------

export interface CellRendererProps {
  value: any;
  row: any;
  headCell: TableHeadCellProps;
  t: (key: string) => string;
}

// ----------------------------------------------------------------------
// Common Props Shared Across All Table Components
// ----------------------------------------------------------------------

export interface TableCommonProps {
  t: (key: string) => string;
  moduleName: string;
  permissions: TablePermissions;
  table: UseTableReturn;
}

// ----------------------------------------------------------------------
// Toolbar Props
// ----------------------------------------------------------------------

export interface TableToolbarLogicProps {
  filters: UseSetStateReturn<IUserTableFilters>;
  columns: TableHeadCellProps[];
  visibleColumns: string[];
  setVisibleColumns: React.Dispatch<React.SetStateAction<string[]>>;
  onResetPage: () => void;
  actionButtonLabel: string;
  actionButtonHandler?: () => void;
  secondaryActionButtonLabel?: string;
  secondaryActionButtonHandler?: () => void;
  isToolbarVisible: boolean;
  isActionButton?: Array<'import' | 'export'>;
  actionhref?: string;
  isShowCreateBtn?: boolean;
  isSearchFullWidth?: boolean;
  onFileSelect?: (data: { file: File; content: string }) => void;
  onExportContact?: () => void;
  currentModule?: string;
  advanceFilterFields?: any;
  setAdvanceFilter?: any;
  isAdvanceFilter?: boolean;
  advanceFilters?: any;
  refreshPage?: () => void;
  refreshing?: boolean;
  resetPagination?: any;
  isDisableSync?: boolean;
  isSearchInput?: boolean;
  selectedfilters?: any;
  handleRemoveAllFilter?: () => void;
  dateTimeFiltre?: any;
  isPrivacyPolicyUrls?: {
    message: string;
    links: { label: string; url: string }[];
  } | null;
}

// ----------------------------------------------------------------------
// Head Props
// ----------------------------------------------------------------------

export interface TableHeadLogicProps {
  headCells: TableHeadCellProps[];
  order?: 'asc' | 'desc';
  orderBy?: string;
  onSort?: (id: string) => void;
  handleFilterChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    column: string
  ) => void;
  dateTimeFiltre: any[];
  setDateTimeFilter?: any;
  setPage: any;
  resetFilterKey?: number;
  rowCount?: number;
  numSelected?: number;
  onSelectAllRows?: (checked: boolean) => void;
  selectRowPremission?: boolean;
  sortFldList?: string[];
  isCampaignTamplate?: boolean;
  isCampaining?: boolean;
  handleToggleSelectAll?: any;
  selectAllFilter?: any;
  count?: number;
  defaultBedgecondition?: boolean;
  selectedContact?: any;
}

// ----------------------------------------------------------------------
// Row Props
// ----------------------------------------------------------------------

export interface TableRowLogicProps {
  editHref: (id: string) => string;
  contactDetailHref?: (id: string) => string;
  accountDetailHref?: (id: string) => string;
  userDetailHref?: (id: string) => string;
  teamsDetailHref?: (id: string) => string;
  onDeleteRow: (id: string) => void;
  handleEditContact?: (id: string) => string | Promise<void>;
  handleDeleteRecord?: (id: string) => void;
  handleIVRConnection?: (id: string) => void;
  handleCustomiseDID?: (id: string) => void;
  isSelectRecordDialog?: boolean;
  setRecordInputHandler?: (row: any) => void;
  handleResendMail?: (id: string) => string;
  handlePreview?: (id: string) => void;
  playCallRecording?: (id: string) => void;
  isCampaignTamplate?: boolean;
  currentlyPlayingId?: string | null;
  selectAllFilter?: any;
  handleLoginAsUser?: (row: any) => void;
  handleOpenConversation?: (row: any) => void;
  userRole?: string;
  isSupportReport?: boolean;
  handlePhoneNumberClick?: (number: any) => void;
  isTenantInvoice?: boolean;
  handleMarkAsRead?: (id: string) => void;
  tenantUserDetailsHref?: (tenantId: string, userId: string) => string;
  tenantInvoiceDetailsHref?: (tenantId: string, userId: string) => string;
  currentTenantId?: string;
  isSuperAdmin?: boolean;
  handleAddFriend?: (row: any) => void;
  handlePayNowButton?: (id: any) => void;
}
