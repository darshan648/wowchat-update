/**
 * useTemplateValidation Hook
 * Provides validation logic for line template forms
 */

import { useCallback } from 'react';

import {
  hasErrors,
  validateForm,
  validateActions,
  validateAltText,
  validateImageUrl,
  validateVideoUrl,
  validateTemplateName,
} from '../utils/template-validators';

import type {
  Action,
  TemplateFormData,
  TemplateFormErrors,
  UseTemplateValidationReturn,
} from '../types/line-template.types';

export function useTemplateValidation(): UseTemplateValidationReturn {
  /**
   * Validate a single field
   */
  const validateField = useCallback(
    (field: keyof TemplateFormData, value: any): string | undefined => {
      switch (field) {
        case 'itemName':
          return validateTemplateName(value);
        case 'imageUrl':
          return validateImageUrl(value, true);
        case 'videoUrl':
          return validateVideoUrl(value, true);
        case 'altText':
          return validateAltText(value, true);
        default:
          return undefined;
      }
    },
    []
  );

  /**
   * Validate actions array
   */
  const validateActionsCallback = useCallback(
    (actions: Action[]): string[] => validateActions(actions),
    []
  );

  /**
   * Validate entire form
   */
  const validateFormCallback = useCallback(
    (formData: TemplateFormData): TemplateFormErrors => validateForm(formData),
    []
  );

  /**
   * Check if errors object has any errors
   */
  const isValid = useCallback((errors: TemplateFormErrors): boolean => !hasErrors(errors), []);

  return {
    validateField,
    validateActions: validateActionsCallback,
    validateForm: validateFormCallback,
    isValid,
  };
}
