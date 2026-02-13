/**
 * Virtualized List Component for Report Filters
 * Uses react-window for efficient rendering of large lists
 * Dramatically improves performance when filtering through hundreds of items
 */

import type { ListChildComponentProps } from 'react-window';

import { memo } from 'react';
import { FixedSizeList } from 'react-window';

import { Box, Avatar, MenuItem, ListItemText } from '@mui/material';

import { Iconify } from 'src/components/iconify';

import type { AssigneeOption } from '../hooks/types';

// ============================================================================
// Types
// ============================================================================

interface VirtualizedFilterListProps {
  items: AssigneeOption[];
  height: number;
  itemSize: number;
  selectedId: string | number | null;
  onItemClick: (item: AssigneeOption) => void;
  renderPrimaryText: (item: AssigneeOption) => React.ReactNode;
  renderSecondaryText?: (item: AssigneeOption) => string;
}

// ============================================================================
// Row Component (Memoized for performance)
// ============================================================================

interface RowProps extends ListChildComponentProps {
  data: {
    items: AssigneeOption[];
    selectedId: string | number | null;
    onItemClick: (item: AssigneeOption) => void;
    renderPrimaryText: (item: AssigneeOption) => React.ReactNode;
    renderSecondaryText?: (item: AssigneeOption) => string;
  };
}

const Row = memo(({ index, style, data }: RowProps) => {
  const { items, selectedId, onItemClick, renderPrimaryText, renderSecondaryText } = data;
  const item = items[index];

  if (!item) return null;

  const isSelected = item.id === selectedId;

  return (
    <div style={style}>
      <MenuItem
        sx={{ p: 1 }}
        selected={isSelected}
        onClick={() => onItemClick(item)}
        disabled={isSelected}
      >
        <Avatar alt={item.name} src={item.ProfileURL || ''}>
          {!item.ProfileURL && item.icon && <Iconify icon={item.icon} width={22} />}
        </Avatar>

        <ListItemText
          primary={renderPrimaryText(item)}
          secondary={renderSecondaryText ? renderSecondaryText(item) : undefined}
          sx={{ flex: 1, pr: 1 }}
          slotProps={{
            secondary: { sx: { typography: 'caption', color: 'text.disabled' } },
          }}
        />

        {isSelected && (
          <Iconify
            icon="material-symbols:check-circle-outline"
            color="green"
            width={20}
            height={20}
          />
        )}
      </MenuItem>
    </div>
  );
});

Row.displayName = 'VirtualizedFilterRow';

// ============================================================================
// Main Component
// ============================================================================

/**
 * Virtualized list component for filter options
 * Only renders visible items for better performance with large datasets
 *
 * @example
 * <VirtualizedFilterList
 *   items={assigneeList}
 *   height={280}
 *   itemSize={48}
 *   selectedId={selectedAssignee}
 *   onItemClick={handleSelectAssignee}
 *   renderPrimaryText={(item) => item.name || item.email}
 *   renderSecondaryText={(item) => item.isUser ? 'User' : ''}
 * />
 */
export const VirtualizedFilterList = memo(
  ({
    items,
    height,
    itemSize,
    selectedId,
    onItemClick,
    renderPrimaryText,
    renderSecondaryText,
  }: VirtualizedFilterListProps) => {
    // If list is small, no need for virtualization
    if (items.length === 0) {
      return (
        <Box
          sx={{
            py: 2,
            display: 'flex',
            justifyContent: 'center',
            flexDirection: 'column',
            height,
          }}
        >
          {/* Empty state handled by parent */}
        </Box>
      );
    }

    // For small lists (< 20 items), virtualization overhead isn't worth it
    if (items.length < 20) {
      return (
        <Box sx={{ maxHeight: height, overflow: 'auto' }}>
          {items.map((item) => (
            <MenuItem
              key={item.id}
              sx={{ p: 1 }}
              selected={item.id === selectedId}
              onClick={() => onItemClick(item)}
              disabled={selectedId === item.id}
            >
              <Avatar alt={item.name} src={item.ProfileURL || ''}>
                {!item.ProfileURL && item.icon && <Iconify icon={item.icon} width={22} />}
              </Avatar>

              <ListItemText
                primary={renderPrimaryText(item)}
                secondary={renderSecondaryText ? renderSecondaryText(item) : undefined}
                sx={{ flex: 1, pr: 1 }}
                slotProps={{
                  secondary: { sx: { typography: 'caption', color: 'text.disabled' } },
                }}
              />

              {selectedId && selectedId === item.id && (
                <Iconify
                  icon="material-symbols:check-circle-outline"
                  color="green"
                  width={20}
                  height={20}
                />
              )}
            </MenuItem>
          ))}
        </Box>
      );
    }

    // Use virtualization for large lists
    return (
      <FixedSizeList
        height={height}
        itemCount={items.length}
        itemSize={itemSize}
        width="100%"
        itemData={{
          items,
          selectedId,
          onItemClick,
          renderPrimaryText,
          renderSecondaryText,
        }}
        overscanCount={5} // Render 5 extra items above/below viewport for smooth scrolling
      >
        {Row}
      </FixedSizeList>
    );
  }
);

VirtualizedFilterList.displayName = 'VirtualizedFilterList';

// ============================================================================
// Utility: Calculate optimal item size based on content
// ============================================================================

/**
 * Calculates optimal item height based on whether secondary text is shown
 */
export function calculateItemSize(hasSecondaryText: boolean): number {
  return hasSecondaryText ? 64 : 48;
}

/**
 * Calculates optimal list height based on item count
 */
export function calculateListHeight(
  itemCount: number,
  itemSize: number,
  maxHeight: number = 280
): number {
  const calculatedHeight = itemCount * itemSize;
  return Math.min(calculatedHeight, maxHeight);
}
