/**
 * Line Template Validators
 * Validation utilities for line template forms
 */

import { VALIDATION_LIMITS, VALIDATION_MESSAGES } from './template-constants';

import type { Action, TemplateFormData, TemplateFormErrors } from '../types/line-template.types';

// ==================== URL VALIDATION ====================

export function isValidUrl(url: string): boolean {
  if (!url) return false;
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}

// ==================== FIELD VALIDATORS ====================

export function validateTemplateName(name: string): string | undefined {
  if (!name || name.trim() === '') {
    return VALIDATION_MESSAGES.REQUIRED_FIELD;
  }
  if (name.length > VALIDATION_LIMITS.MAX_TEMPLATE_NAME_LENGTH) {
    return VALIDATION_MESSAGES.MAX_LENGTH_EXCEEDED;
  }
  return undefined;
}

export function validateImageUrl(url: string, required: boolean = true): string | undefined {
  if (!url || url.trim() === '') {
    return required ? VALIDATION_MESSAGES.REQUIRED_FIELD : undefined;
  }
  if (!isValidUrl(url)) {
    return VALIDATION_MESSAGES.INVALID_URL;
  }
  return undefined;
}

export function validateVideoUrl(url: string, required: boolean = true): string | undefined {
  if (!url || url.trim() === '') {
    return required ? VALIDATION_MESSAGES.REQUIRED_FIELD : undefined;
  }
  if (!isValidUrl(url)) {
    return VALIDATION_MESSAGES.INVALID_URL;
  }
  return undefined;
}

export function validateAltText(text: string, required: boolean = true): string | undefined {
  if (!text || text.trim() === '') {
    return required ? VALIDATION_MESSAGES.REQUIRED_FIELD : undefined;
  }
  if (text.length > VALIDATION_LIMITS.MAX_ALT_TEXT_LENGTH) {
    return VALIDATION_MESSAGES.MAX_LENGTH_EXCEEDED;
  }
  return undefined;
}

export function validateTitle(title: string, required: boolean = true): string | undefined {
  if (!title || title.trim() === '') {
    return required ? VALIDATION_MESSAGES.REQUIRED_FIELD : undefined;
  }
  if (title.length > VALIDATION_LIMITS.MAX_TITLE_LENGTH) {
    return VALIDATION_MESSAGES.MAX_LENGTH_EXCEEDED;
  }
  return undefined;
}

export function validateText(text: string, required: boolean = true): string | undefined {
  if (!text || text.trim() === '') {
    return required ? VALIDATION_MESSAGES.REQUIRED_FIELD : undefined;
  }
  if (text.length > VALIDATION_LIMITS.MAX_TEXT_LENGTH) {
    return VALIDATION_MESSAGES.MAX_LENGTH_EXCEEDED;
  }
  return undefined;
}

// ==================== ACTION VALIDATORS ====================

export function validateAction(action: Action): string | undefined {
  if (!action.text || action.text.trim() === '') {
    return VALIDATION_MESSAGES.REQUIRED_FIELD;
  }
  if (action.text.length > VALIDATION_LIMITS.MAX_ACTION_TEXT_LENGTH) {
    return VALIDATION_MESSAGES.MAX_LENGTH_EXCEEDED;
  }
  if (action.type === 'URL' && !isValidUrl(action.url || '')) {
    return VALIDATION_MESSAGES.INVALID_URL;
  }
  return undefined;
}

export function validateActions(actions: Action[]): string[] {
  if (!actions || actions.length === 0) {
    return [];
  }
  if (actions.length > VALIDATION_LIMITS.MAX_ACTIONS) {
    return [VALIDATION_MESSAGES.MAX_ACTIONS_EXCEEDED];
  }
  return actions.map((action) => validateAction(action) || '').filter(Boolean);
}

// ==================== FORM VALIDATORS ====================

export function validateImageVideoForm(formData: TemplateFormData): TemplateFormErrors {
  const errors: TemplateFormErrors = {};

  // Validate template name
  const nameError = validateTemplateName(formData.itemName);
  if (nameError) errors.itemName = nameError;

  // Validate content URL
  if (formData.contentType === 'image') {
    const imageError = validateImageUrl(formData.imageUrl || '', true);
    if (imageError) errors.imageUrl = imageError;
  } else if (formData.contentType === 'video') {
    const videoError = validateVideoUrl(formData.videoUrl || '', true);
    if (videoError) errors.videoUrl = videoError;
  }

  // Validate alt text
  const altTextError = validateAltText(formData.altText || '', true);
  if (altTextError) errors.altText = altTextError;

  // Validate actions
  if (formData.actions && formData.actions.length > 0) {
    const actionErrors = validateActions(formData.actions);
    if (actionErrors.length > 0) errors.actions = actionErrors;
  }

  return errors;
}

export function validateCarouselForm(formData: TemplateFormData): TemplateFormErrors {
  const errors: TemplateFormErrors = {};

  // Validate template name
  const nameError = validateTemplateName(formData.itemName);
  if (nameError) errors.itemName = nameError;

  // Validate columns
  if (!formData.columns || formData.columns.length === 0) {
    errors.columns = [VALIDATION_MESSAGES.REQUIRED_FIELD];
  } else if (formData.columns.length > VALIDATION_LIMITS.MAX_CAROUSEL_COLUMNS) {
    errors.columns = [VALIDATION_MESSAGES.MAX_COLUMNS_EXCEEDED];
  } else {
    const columnErrors: string[] = [];
    formData.columns.forEach((column, index) => {
      const imageError = validateImageUrl(column.imageUrl || '', false);
      const titleError = validateTitle(column.title || '', false);
      const textError = validateText(column.text || '', false);

      if (imageError || titleError || textError) {
        columnErrors.push(`Column ${index + 1}: ${imageError || titleError || textError}`);
      }

      if (column.actions && column.actions.length > 0) {
        const actionErrors = validateActions(column.actions);
        if (actionErrors.length > 0) {
          columnErrors.push(`Column ${index + 1} actions: ${actionErrors.join(', ')}`);
        }
      }
    });
    if (columnErrors.length > 0) errors.columns = columnErrors;
  }

  return errors;
}

export function validateForm(formData: TemplateFormData): TemplateFormErrors {
  if (formData.contentType === 'carousel') {
    return validateCarouselForm(formData);
  }
  return validateImageVideoForm(formData);
}

// ==================== ERROR CHECKING ====================

export function hasErrors(errors: TemplateFormErrors): boolean {
  return Object.keys(errors).some((key) => {
    const value = errors[key as keyof TemplateFormErrors];
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    return Boolean(value);
  });
}

export function getFirstError(errors: TemplateFormErrors): string | undefined {
  const keys = Object.keys(errors) as Array<keyof TemplateFormErrors>;
  for (const key of keys) {
    const value = errors[key];
    if (Array.isArray(value) && value.length > 0) {
      return value[0];
    }
    if (typeof value === 'string' && value) {
      return value;
    }
  }
  return undefined;
}
