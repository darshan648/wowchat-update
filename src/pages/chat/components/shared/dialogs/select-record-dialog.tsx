import { useRef } from 'react';

import { Box, ClickAwayListener } from '@mui/material';

import { DropdownList } from './components/dropdown-list';
import { useSelectRecord } from './hooks/use-select-record';
import { SearchInputField } from './components/search-input-field';
import { RecordSelectionDialog } from './components/record-selection-dialog';

// ----------------------------------------------------------------------

type RecordType = '' | 'Contact' | 'Channel' | 'Account' | 'User' | 'Team';

type Props = {
  name: string;
  label: string;
  disabled?: boolean;
  defaultValue?: string;
  isAccountCreate?: boolean;
  setSelectedUserAccDtl?: (data: any) => void;
  setValue?: any;
  type: RecordType;
  isOnlyWaChannel?: boolean;
  isAccountView?: boolean;
  currentContactId?: string | null;
  onAddBtnClick?: () => void;
  isAddButton?: boolean;
  placeholder?: string;
};

// ----------------------------------------------------------------------

export default function SearchSelectRecordField({
  name,
  label,
  disabled = false,
  defaultValue = '',
  isAccountCreate = false,
  setSelectedUserAccDtl = () => {},
  setValue = () => {},
  type,
  isOnlyWaChannel = false,
  isAccountView = false,
  currentContactId = null,
  onAddBtnClick = () => {},
  isAddButton = false,
  placeholder = '',
}: Props) {
  const anchorRef = useRef<HTMLDivElement>(null);

  const {
    openDialog,
    searchInput,
    dropdownData,
    selectedLabel,
    isDropdownLoading,
    tableData,
    isLoader,
    tableConfig,
    t,
    setOpenDialog,
    setSearchInput,
    setSelectedLabel,
    setDropdownData,
    handleItemSelect,
    handleRecordSelect,
  } = useSelectRecord({
    type,
    isAccountView,
    currentContactId,
    isOnlyWaChannel,
    defaultValue,
    name,
    setValue,
    setSelectedUserAccDtl,
  });

  const handleInputChange = (value: string) => {
    setSelectedLabel(value);
    setSearchInput(value);
  };

  const handleClickAway = () => {
    setDropdownData([]);
    setSearchInput('');
  };

  return (
    <>
      <ClickAwayListener onClickAway={handleClickAway}>
        <Box sx={{ my: 3, width: '100%' }} ref={anchorRef}>
          <SearchInputField
            label={label}
            value={selectedLabel}
            disabled={disabled}
            placeholder={placeholder}
            onChange={handleInputChange}
            onSearchClick={() => setOpenDialog(true)}
            onAddClick={onAddBtnClick}
            isAddButton={isAddButton}
            isAccountCreate={isAccountCreate}
          />

          <DropdownList
            open={dropdownData.length > 0 || (!isDropdownLoading && !!searchInput)}
            anchorEl={anchorRef.current}
            data={dropdownData}
            isLoading={isDropdownLoading}
            type={type}
            onItemSelect={handleItemSelect}
          />
        </Box>
      </ClickAwayListener>

      <RecordSelectionDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        type={type}
        tableData={tableData}
        tableConfig={tableConfig}
        isLoader={isLoader}
        onRecordSelect={handleRecordSelect}
        t={t}
      />
    </>
  );
}
