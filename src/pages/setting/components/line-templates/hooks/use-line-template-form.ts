/**
 * useLineTemplateForm Hook
 * Main form logic hook for line template add/edit forms
 */

import { toast } from 'sonner';
import { useNavigate } from 'react-router';
import { useState, useEffect, useCallback } from 'react';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';

import { useTemplateValidation } from './use-template-validation';
import { hasErrors, getFirstError } from '../utils/template-validators';
import { DEFAULT_TEMPLATE_FORM_DATA } from '../utils/template-constants';
import {
  useCreateLineTemplateMutation,
  useUpdateLineTemplateMutation,
} from '../slice/linetemplateapi';
import {
  sanitizeFormData,
  formDataToApiPayload,
  apiResponseToFormData,
} from '../utils/template-transformers';

import type {
  Action,
  TemplateFormData,
  TemplateFormErrors,
  UseLineTemplateFormReturn,
} from '../types/line-template.types';

interface UseLineTemplateFormProps {
  mode: 'add' | 'edit';
  initialData?: any;
}

export function useLineTemplateForm({
  mode,
  initialData,
}: UseLineTemplateFormProps): UseLineTemplateFormReturn {
  const { t } = useTranslate('translation');
  const navigate = useNavigate();
  const { validateForm: validateFormFn } = useTemplateValidation();

  // API mutations
  const [createTemplate, { isLoading: isCreating }] = useCreateLineTemplateMutation();
  const [updateTemplate, { isLoading: isUpdating }] = useUpdateLineTemplateMutation();

  const isSubmitting = isCreating || isUpdating;

  // Form state
  const [formData, setFormData] = useState<TemplateFormData>(() => {
    if (mode === 'edit' && initialData) {
      return apiResponseToFormData(initialData);
    }
    return { ...DEFAULT_TEMPLATE_FORM_DATA };
  });

  const [errors, setErrors] = useState<TemplateFormErrors>({});

  // Update form data when initial data changes (for edit mode)
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setFormData(apiResponseToFormData(initialData));
    }
  }, [mode, initialData]);

  /**
   * Handle field change
   */
  const handleFieldChange = useCallback(
    (field: keyof TemplateFormData, value: any) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));

      // Clear error for this field
      if (field in errors) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete (newErrors as any)[field];
          return newErrors;
        });
      }
    },
    [errors]
  );

  /**
   * Handle action change
   */
  const handleActionChange = useCallback((index: number, field: keyof Action, value: any) => {
    setFormData((prev) => {
      const newActions = [...(prev.actions || [])];
      if (newActions[index]) {
        newActions[index] = {
          ...newActions[index],
          [field]: value,
        };
      }
      return {
        ...prev,
        actions: newActions,
      };
    });
  }, []);

  /**
   * Handle add action
   */
  const handleAddAction = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      actions: [...(prev.actions || []), { type: 'Text', text: '' }],
    }));
  }, []);

  /**
   * Handle remove action
   */
  const handleRemoveAction = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      actions: (prev.actions || []).filter((_, i) => i !== index),
    }));
  }, []);

  /**
   * Validate form
   */
  const validateForm = useCallback((): boolean => {
    const validationErrors = validateFormFn(formData);
    setErrors(validationErrors);
    return !hasErrors(validationErrors);
  }, [formData, validateFormFn]);

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      // Validate form
      if (!validateForm()) {
        const firstError = getFirstError(errors);
        if (firstError) {
          toast.error(t(firstError));
        }
        return;
      }

      try {
        // Sanitize data
        const sanitizedData = sanitizeFormData(formData);

        // Transform to API payload
        const payload = formDataToApiPayload(sanitizedData, mode === 'edit' ? 'update' : 'create');

        // Submit
        if (mode === 'add') {
          await createTemplate(payload).unwrap();
          toast.success(t('TEMPLATE_CREATED_SUCCESSFULLY'));
        } else {
          await updateTemplate({
            id: initialData?.id,
            updates: payload,
          }).unwrap();
          toast.success(t('TEMPLATE_UPDATED_SUCCESSFULLY'));
        }

        // Navigate back to list
        navigate(paths.setting.lineTemplate.list);
      } catch (error: any) {
        console.error('Template submission error:', error);
        const errorMessage = error?.data?.message || error?.message || 'TEMPLATE_SUBMISSION_FAILED';
        toast.error(t(errorMessage));
      }
    },
    [validateForm, errors, formData, mode, createTemplate, updateTemplate, initialData, navigate, t]
  );

  /**
   * Reset form
   */
  const resetForm = useCallback(() => {
    if (mode === 'edit' && initialData) {
      setFormData(apiResponseToFormData(initialData));
    } else {
      setFormData({ ...DEFAULT_TEMPLATE_FORM_DATA });
    }
    setErrors({});
  }, [mode, initialData]);

  return {
    formData,
    errors,
    isSubmitting,
    handleFieldChange,
    handleActionChange,
    handleAddAction,
    handleRemoveAction,
    handleSubmit,
    resetForm,
    validateForm,
  };
}
