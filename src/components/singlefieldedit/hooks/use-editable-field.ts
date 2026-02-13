// 1. IMPORTS - External dependencies first, then React hooks
import { useForm } from 'react-hook-form';
import { useState, useEffect, useCallback } from 'react';

import { useFieldEditContext } from '../context/FieldEditContext';

// 2. TYPE DEFINITIONS - Interfaces and types
interface UseEditableFieldProps {
  name: string;
  label?: string;
  defaultValue: any;
  isDisabled?: boolean;
  isMandatory?: boolean;
  isEditable?: boolean;
  resolver?: any;
  handleOnSubmit: (data: any) => Promise<boolean> | boolean;
  validateEmpty?: (value: any) => boolean;
}

// 3. MAIN HOOK EXPORT
export const useEditableField = ({
  name,
  label = '',
  defaultValue,
  isDisabled = false,
  isMandatory = false,
  isEditable = true,
  resolver,
  handleOnSubmit,
  validateEmpty,
}: UseEditableFieldProps) => {
  // 4. FORM SETUP - Initialize form methods
  const methods = useForm({
    mode: 'all',
    defaultValues: { [name]: defaultValue },
    resolver,
  });

  const { handleSubmit, setError, reset, setValue } = methods;

  // 5. STATE - Local component state
  const [isEditing, setIsEditingState] = useState(false);
  const context = useFieldEditContext();

  const setIsEditing = useCallback(
    (value: boolean) => {
      setIsEditingState(value);
      // When entering edit mode, set the active field name in context; when leaving, clear it
      if (value) {
        context?.setActiveField?.(name);
      } else {
        // Only clear if this field is the active one
        if (context?.activeField === name) context?.setActiveField?.(null);
      }
    },
    [context, name]
  );

  // 6. COMPUTED VALUES - Derived state
  const canEdit = isEditable && !isDisabled;

  // 7. EFFECTS - Side effects (ordered by dependency complexity)
  // Effect 1: Handle disabled state changes
  useEffect(() => {
    if (isDisabled) setIsEditing(false);
  }, [isDisabled]);

  // Effect 2: Sync form with external defaultValue changes
  useEffect(() => {
    reset({ [name]: defaultValue });
  }, [defaultValue, name, reset]);

  // If another field becomes active or no field is active, close this one
  useEffect(() => {
    if (!context) return;

    // If we are currently editing, and the active field changes to something else (or null)
    if (isEditing && context.activeField !== name) {
      setIsEditingState(false);
      reset({ [name]: defaultValue }); // Revert changes
    }
  }, [context?.activeField, name, isEditing, reset, defaultValue]);

  // 8. EVENT HANDLERS - User interaction handlers (ordered by usage flow)
  // Handler 1: Click to edit
  const handleClickEdit = useCallback(() => {
    if (!canEdit) return;
    setIsEditing(true);
  }, [canEdit]);

  // Handler 2: Submit changes
  const onSubmit = handleSubmit(async (data) => {
    const value = data[name];

    // Validate mandatory fields
    if (isMandatory && validateEmpty?.(value)) {
      setError(name, { type: 'required', message: `${label} is required.` });
      setIsEditing(true);
      return;
    }

    // Skip if no changes
    if (JSON.stringify(value) === JSON.stringify(defaultValue)) {
      setIsEditing(false);
      return;
    }

    // Submit changes
    const isSuccess = await handleOnSubmit(data);

    // Revert on failure
    if (!isSuccess) {
      setValue(name, defaultValue);
      setIsEditing(false);
      return;
    }

    // Success - exit edit mode
    setIsEditing(false);
  });

  // Handler 3: Cancel editing
  const handleClickClose = useCallback(() => {
    setIsEditing(false);
    reset({ [name]: defaultValue });
  }, [reset, name, defaultValue]);

  // 9. RETURN - Expose public API
  return {
    methods,
    isEditing,
    canEdit,
    onSubmit,
    handleClickEdit,
    handleClickClose,
  };
};
