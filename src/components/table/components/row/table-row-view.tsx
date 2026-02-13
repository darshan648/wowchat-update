import { forwardRef } from 'react';

import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableCell from '@mui/material/TableCell';

import { useTableRowLogic } from '../../hooks/use-table-row-logic';

import type { TableHeadCellProps } from '../head/table-head-custom';

// ----------------------------------------------------------------------

type TableRowViewProps = {
  row: any;
  selected: boolean;
  onSelectRow: () => void;
  onDeleteRow: () => void;
  headCells: TableHeadCellProps[];
  selectRowPremission?: boolean;
  editHref?: (id: string) => string;
  handleEditContact?: (row: any) => void;
  handleDeleteRecord?: (id: string) => void;
  t: (key: string) => string;
  // Add other props as needed
  [key: string]: any;
};

// ----------------------------------------------------------------------

export const TableRowView = forwardRef<HTMLTableRowElement, TableRowViewProps>(
  (
    {
      row,
      selected,
      onSelectRow,
      onDeleteRow,
      headCells,
      selectRowPremission = true,
      editHref,
      handleEditContact,
      handleDeleteRecord,
      t,
      ...otherProps
    },
    ref
  ) => {
    const logic = useTableRowLogic();

    return (
      <TableRow hover selected={selected} ref={ref}>
        {/* Selection checkbox */}
        {selectRowPremission && (
          <TableCell padding="checkbox">
            <Checkbox
              checked={selected}
              onClick={onSelectRow}
              inputProps={{
                id: `row-checkbox-${row.id}`,
                'aria-label': `Select row ${row.id}`,
              }}
            />
          </TableCell>
        )}

        {/* Render cells based on headCells configuration */}
        {headCells.map((headCell: any) => {
          // Skip action columns for now - will be handled separately
          if (['action', 'resendMail'].includes(headCell.id)) {
            return null;
          }

          const cellValue = row[headCell.id];

          return (
            <TableCell key={headCell.id} align={headCell.align || 'left'}>
              {cellValue || '-'}
            </TableCell>
          );
        })}
      </TableRow>
    );
  }
);

TableRowView.displayName = 'TableRowView';
