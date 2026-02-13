import { Box } from '@mui/material';

import { TableCustom } from 'src/components/table';

import DiscountAddEditForm from './discount-add-edit-form';
import { useDiscountList } from '../hooks/use-discount-list';

export interface DiscountRecord {
  id: number;
  name: string;
  type: 'Percentage' | 'Flat';
  value: string;
  duration: string;
  plan: 'Basic' | 'Standard' | 'Premium';
  status: 'Active' | 'Inactive';
}

const DiscountListView = () => {
  const { listManager, tableConfig, TABLE_HEAD, discountFields, state, handlers, t } =
    useDiscountList();

  return (
    <Box p={3}>
      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        actionButton={`${t('ADD_DISCOUNT')}`}
        {...tableConfig}
        sortFldList={discountFields}
        loader={tableConfig.loader || listManager.isLoading}
        actionButtonHandler={handlers.handleNewButtonClick}
        editHref={() => ''}
        handleEditContact={handlers.handleEditDiscount}
        handleDeleteRecords={handlers.handleDeleteDiscount}
        isToolbarVisible
        isCheckboxVisible
        moduleName="discount"
      />

      <DiscountAddEditForm
        open={state.openDialog.value}
        onClose={() => state.openDialog.onFalse()}
        onSave={handlers.handleSave}
        initialData={state.formData}
      />
    </Box>
  );
};

export default DiscountListView;
