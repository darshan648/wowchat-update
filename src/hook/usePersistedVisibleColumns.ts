import { useMemo, useState, useEffect, useRef } from 'react';

interface Column {
  id: string;
}

const VISIBLE_COLUMNS_SUFFIX = 'VISIBLE_COLUMNS';
const HIDDEN_COLUMNS_SUFFIX = 'HIDDEN_COLUMNS';

export function usePersistedVisibleColumns(columns: Column[], moduleKey: string) {
  // Validate moduleKey - don't persist if it's empty or invalid
  const isValidModuleKey = Boolean(
    moduleKey && moduleKey.trim() !== '' && moduleKey !== 'undefined' && moduleKey !== 'null'
  );

  const visibleStorageKey = useMemo(() => `${moduleKey}_${VISIBLE_COLUMNS_SUFFIX}`, [moduleKey]);
  const hiddenStorageKey = useMemo(() => `${moduleKey}_${HIDDEN_COLUMNS_SUFFIX}`, [moduleKey]);

  // Get all current column IDs
  const allIds = useMemo(() => columns.map((c) => c.id), [columns]);

  // Track previous column IDs to detect schema changes
  const prevIdsRef = useRef<string[]>(allIds);

  /**
   * Initialize visible columns state
   * Priority: localStorage > all columns visible
   */
  const [visibleColumns, setVisibleColumns] = useState<string[]>(() => {
    if (!isValidModuleKey) return allIds; // Don't load from storage if module key is invalid

    try {
      // Try to load from new hidden columns approach first
      const hiddenStored = localStorage.getItem(hiddenStorageKey);
      if (hiddenStored) {
        const hiddenIds = JSON.parse(hiddenStored) as string[];
        // Return all columns except the hidden ones
        return allIds.filter((id) => !hiddenIds.includes(id));
      }

      // Fallback to old visible columns approach for backward compatibility
      const visibleStored = localStorage.getItem(visibleStorageKey);
      if (visibleStored) {
        const storedIds = JSON.parse(visibleStored) as string[];
        // Validate: only keep IDs that exist in current columns
        const validIds = storedIds.filter((id) => allIds.includes(id));
        // Add any new columns that weren't in the stored state
        const newIds = allIds.filter((id) => !storedIds.includes(id));
        return [...validIds, ...newIds];
      }

      // Default: all columns visible
      return allIds;
    } catch (error) {
      console.error('Error loading persisted columns:', error);
      return allIds;
    }
  });

  /**
   * Track explicitly hidden columns
   */
  const [hiddenColumns, setHiddenColumns] = useState<string[]>(() => {
    if (!isValidModuleKey) return []; // Don't load from storage if module key is invalid

    try {
      const stored = localStorage.getItem(hiddenStorageKey);
      if (stored) {
        const hiddenIds = JSON.parse(stored) as string[];
        // Validate: only keep IDs that exist in current columns
        return hiddenIds.filter((id) => allIds.includes(id));
      }
      return [];
    } catch (error) {
      console.error('Error loading hidden columns:', error);
      return [];
    }
  });

  /**
   * Handle dynamic column changes (add + remove)
   */
  useEffect(() => {
    const currentIds = allIds;
    const prevIds = prevIdsRef.current;

    // Detect changes
    const newColumns = currentIds.filter((id) => !prevIds.includes(id));
    const removedColumns = prevIds.filter((id) => !currentIds.includes(id));

    if (newColumns.length > 0 || removedColumns.length > 0) {
      // Update visible columns
      setVisibleColumns((prev) => {
        // Remove columns that no longer exist
        let updated = prev.filter((id) => currentIds.includes(id));

        // Add new columns (default to visible unless explicitly hidden)
        const newVisibleColumns = newColumns.filter((id) => !hiddenColumns.includes(id));
        updated = [...updated, ...newVisibleColumns];

        return updated;
      });

      // Clean up hidden columns list
      setHiddenColumns((prev) => prev.filter((id) => currentIds.includes(id)));

      // Update ref
      prevIdsRef.current = currentIds;
    }
  }, [allIds, hiddenColumns]);

  /**
   * Sync visibleColumns with hiddenColumns
   * When visibleColumns changes, update hiddenColumns accordingly
   */
  useEffect(() => {
    const newHiddenColumns = allIds.filter((id) => !visibleColumns.includes(id));

    // Only update if there's an actual change
    const hiddenSet = new Set(hiddenColumns);
    const newHiddenSet = new Set(newHiddenColumns);

    const hasChanged =
      hiddenColumns.length !== newHiddenColumns.length ||
      hiddenColumns.some((id) => !newHiddenSet.has(id)) ||
      newHiddenColumns.some((id) => !hiddenSet.has(id));

    if (hasChanged) {
      setHiddenColumns(newHiddenColumns);
    }
  }, [visibleColumns, allIds, hiddenColumns]);

  /**
   * Persist visible columns to localStorage
   */
  useEffect(() => {
    if (!isValidModuleKey) return; // Don't persist if module key is invalid

    try {
      localStorage.setItem(visibleStorageKey, JSON.stringify(visibleColumns));
    } catch (error) {
      console.error('Error persisting visible columns:', error);
    }
  }, [visibleColumns, visibleStorageKey, isValidModuleKey]);

  /**
   * Persist hidden columns to localStorage
   */
  useEffect(() => {
    if (!isValidModuleKey) return; // Don't persist if module key is invalid

    try {
      localStorage.setItem(hiddenStorageKey, JSON.stringify(hiddenColumns));
    } catch (error) {
      console.error('Error persisting hidden columns:', error);
    }
  }, [hiddenColumns, hiddenStorageKey, isValidModuleKey]);

  return {
    visibleColumns,
    setVisibleColumns,
  };
}
