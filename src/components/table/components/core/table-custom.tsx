import type { TableHeadCellProps } from 'src/components/table';
import type { ITenant } from 'src/pages/tenants/tenants.types';
import type { ITicket } from 'src/pages/tickets/tickets.types';
import type { IAccount } from 'src/pages/accounts/accounts.types';
import type { ITeamItem, IUserItem } from 'src/pages/setting/setting.types';
import type { IContact, IDiscount } from 'src/pages/contacts/contacts.types';
import type { ILabel } from 'src/pages/setting/components/custom-labels/labels.types';
import type { IFieldItem } from 'src/pages/setting/components/custom-fields/slice/customFieldApi';
import type {
  TeamList,
  TicketsList,
  AccountList,
  ChannelData,
  TemplateList,
  BroadcastData,
  IConversation,
  CustomLabelsList,
} from 'src/types/user';

import { TableCustomView } from './table-custom-view';
import { useTableCustomLogic } from '../../hooks/use-table-custom-logic';

type TableCustomProps = {
  columns: TableHeadCellProps[];
  data:
    | TicketsList[]
    | IUserItem[]
    | IAccount[]
    | IContact[]
    | AccountList[]
    | TeamList[]
    | ITeamItem[]
    | CustomLabelsList[]
    | ChannelData[]
    | BroadcastData[]
    | BroadcastData[]
    | ILabel[]
    | TemplateList[]
    | ITenant[]
    | IConversation[]
    | IDiscount[]
    | ITicket[]
    | IFieldItem[];
  tableToolbar?: boolean;
  actionButton?: string;
  actionButtonHandler?: () => void;
  secondaryActionButton?: string;
  secondaryActionButtonHandler?: () => void;
  editHref: (id: string) => string;
  contactDetailHref?: (id: string) => string;
  accountDetailHref?: (id: string) => string;
  userDetailHref?: (id: string) => string;
  teamsDetailHref?: (id: string) => string;
  handleEditContact?: (id: string) => string | Promise<void>;
  tenantUserDetailsHref?: (tenantId: string, userId: string) => string;
  tenantInvoiceDetailsHref?: (tenantId: string, userId: string) => string;
  isToolbarVisible?: boolean;
  isCheckboxVisible?: boolean;
  rowHeight?: boolean;
  isSelectRowPremission?: boolean;
  selectRowPremission?: boolean;
  isActionButton?: Array<'import' | 'export'>;
  actionhref?: string;
  onQueryChange?: (newParams: any) => void;
  totalRecordLength?: number;
  sortFldList?: string[];
  isShowCreateBtn?: boolean;
  isSelectRecordDialog?: boolean;
  setRecordInputHandler?: (row: any) => void;
  isSearchFullWidth?: boolean;
  handleDeleteRecords?: (ids: string[]) => void;
  handleIVRConnection?: (id: string) => void;
  handleCustomiseDID?: (id: string) => void;
  moduleName?: string;
  loader?: boolean;
  handleResendMail?: (id: string) => string;
  handlePreview?: (id: string) => void;
  playCallRecording?: (id: string) => void;
  isCampaignTamplate?: boolean;
  getSelectedRows?: (id: any, selectAllFilter?: any) => void;
  isSelectAudience?: boolean;
  isCampaining?: boolean;
  onFileSelect?: (fileData: any) => void;
  onExportContact?: () => void;
  currentModule?: string;
  currentlyPlayingId?: string | null;
  advanceFilterFields?: any;
  isAdvanceFilter?: boolean;
  refreshPage?: () => void;
  refreshing?: boolean;
  tabFilters?: boolean;
  customTabs?: any;
  handleLoginAsUser?: (row: any) => void;
  handleOpenConversation?: (row: any) => void;
  isDisableSync?: boolean;
  userRole?: string;
  isSupportReport?: boolean;
  isSearchInput?: boolean;
  isPrivacyPolicyUrls?: {
    message: string;
    links: { label: string; url: string }[];
  } | null;
  displayPagination?: boolean;
  isTenantInvoice?: boolean;
  isSuperAdmin?: boolean;
  handleMarkAsRead?: (id: string) => void;
  currentTenantId?: string;
  handleAddFriend?: (row: any) => void;
  handlePayNowButton?: (id: any) => void;
};

export function TableCustom(props: TableCustomProps) {
  // Use the logic hook to get all state, handlers, and grouped props
  const logic = useTableCustomLogic({
    columns: props.columns,
    data: props.data,
    moduleName: props.moduleName || '',
    rowHeight: props.rowHeight,
    tabFilters: props.tabFilters,
    onQueryChange: props.onQueryChange,
    isCampaignTamplate: props.isCampaignTamplate,
    isSelectAudience: props.isSelectAudience,
    isCampaining: props.isCampaining,
    getSelectedRows: props.getSelectedRows,
    totalRecordLength: props.totalRecordLength,
    sortFldList: props.sortFldList,
    selectRowPremission: props.selectRowPremission,
  });

  // Pass all props to the view component
  return (
    <TableCustomView
      {...props}
      {...logic}
      defaultBedgecondition={!!logic.defaultBedgecondition}
      handleCustomiseDID={props.handleCustomiseDID}
      handleIVRConnection={props.handleIVRConnection}
    />
  );
}
