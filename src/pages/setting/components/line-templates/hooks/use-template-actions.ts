/**
 * useTemplateActions Hook
 * Manages action state and handlers for line template forms
 */

import { useState, useCallback } from 'react';

import { validateActions } from '../utils/template-validators';
import { DEFAULT_ACTION, VALIDATION_LIMITS } from '../utils/template-constants';

import type { Action, ActionType, UseTemplateActionsReturn } from '../types/line-template.types';

interface UseTemplateActionsProps {
  initialActions?: Action[];
  onChange?: (actions: Action[]) => void;
}

export function useTemplateActions({
  initialActions = [DEFAULT_ACTION],
  onChange,
}: UseTemplateActionsProps = {}): UseTemplateActionsReturn {
  const [actions, setActions] = useState<Action[]>(initialActions);
  const [actionErrors, setActionErrors] = useState<string[]>([]);

  /**
   * Update actions and notify parent
   */
  const updateActions = useCallback(
    (newActions: Action[]) => {
      setActions(newActions);
      onChange?.(newActions);

      // Validate on change
      const errors = validateActions(newActions);
      setActionErrors(errors);
    },
    [onChange]
  );

  /**
   * Handle action type change
   */
  const handleActionTypeChange = useCallback(
    (index: number, type: ActionType) => {
      const newActions = [...actions];
      if (newActions[index]) {
        newActions[index] = {
          ...newActions[index],
          type,
          // Clear URL/data when changing type
          url: type === 'URL' ? newActions[index].url : undefined,
          data: type === 'Postback' ? newActions[index].data : undefined,
        };
        updateActions(newActions);
      }
    },
    [actions, updateActions]
  );

  /**
   * Handle action text change
   */
  const handleActionTextChange = useCallback(
    (index: number, text: string) => {
      const newActions = [...actions];
      if (newActions[index]) {
        newActions[index] = {
          ...newActions[index],
          text,
        };
        updateActions(newActions);
      }
    },
    [actions, updateActions]
  );

  /**
   * Handle action URL change
   */
  const handleActionUrlChange = useCallback(
    (index: number, url: string) => {
      const newActions = [...actions];
      if (newActions[index]) {
        newActions[index] = {
          ...newActions[index],
          url,
        };
        updateActions(newActions);
      }
    },
    [actions, updateActions]
  );

  /**
   * Handle action data change
   */
  const handleActionDataChange = useCallback(
    (index: number, data: string) => {
      const newActions = [...actions];
      if (newActions[index]) {
        newActions[index] = {
          ...newActions[index],
          data,
        };
        updateActions(newActions);
      }
    },
    [actions, updateActions]
  );

  /**
   * Add new action
   */
  const addAction = useCallback(() => {
    if (actions.length >= VALIDATION_LIMITS.MAX_ACTIONS) {
      return;
    }
    const newActions = [...actions, { ...DEFAULT_ACTION }];
    updateActions(newActions);
  }, [actions, updateActions]);

  /**
   * Remove action
   */
  const removeAction = useCallback(
    (index: number) => {
      if (actions.length <= 1) {
        // Keep at least one action
        return;
      }
      const newActions = actions.filter((_, i) => i !== index);
      updateActions(newActions);
    },
    [actions, updateActions]
  );

  /**
   * Validate all actions
   */
  const validateActionsCallback = useCallback((): boolean => {
    const errors = validateActions(actions);
    setActionErrors(errors);
    return errors.length === 0;
  }, [actions]);

  return {
    actions,
    handleActionTypeChange,
    handleActionTextChange,
    handleActionUrlChange,
    handleActionDataChange,
    addAction,
    removeAction,
    validateActions: validateActionsCallback,
    actionErrors,
  };
}
