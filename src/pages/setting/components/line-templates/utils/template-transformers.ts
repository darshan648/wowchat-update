/**
 * Line Template Transformers
 * Data transformation utilities for line templates
 */

import { CHANNEL_TYPE } from './template-constants';

import type { Action, TemplateFormData } from '../types/line-template.types';

// ==================== FORM TO API ====================

/**
 * Transform form data to API payload for creating/updating templates
 */
export function formDataToApiPayload(
  formData: TemplateFormData,
  mode: 'create' | 'update' = 'create'
) {
  const basePayload = {
    channelType: CHANNEL_TYPE,
    template: {
      name: formData.itemName,
      templateType: formData.contentType,
    },
  };

  if (formData.contentType === 'carousel') {
    return {
      ...basePayload,
      template: {
        ...basePayload.template,
        columns: formData.columns?.map((column) => ({
          imageUrl: column.imageUrl || '',
          title: column.title || '',
          text: column.text || '',
          actions: column.actions?.map(transformAction) || [],
        })),
      },
    };
  }

  // Image or Video template
  return {
    ...basePayload,
    template: {
      ...basePayload.template,
      imageUrl: formData.contentType === 'image' ? formData.imageUrl : undefined,
      videoUrl: formData.contentType === 'video' ? formData.videoUrl : undefined,
      altText: formData.altText || '',
      actions: formData.actions?.map(transformAction) || [],
    },
  };
}

/**
 * Transform action for API
 */
function transformAction(action: Action) {
  const baseAction = {
    type: action.type,
    text: action.text,
  };

  if (action.type === 'URL') {
    return { ...baseAction, url: action.url || '' };
  }

  if (action.type === 'Postback') {
    return { ...baseAction, data: action.data || '' };
  }

  return baseAction;
}

// ==================== API TO FORM ====================

/**
 * Transform API response to form data for editing
 */
export function apiResponseToFormData(template: any): TemplateFormData {
  const contentType = template.templateType || template.contentType || 'image';

  const baseFormData: TemplateFormData = {
    itemName: template.name || template.templateName || '',
    contentType,
    imageUrl: '',
    videoUrl: '',
    altText: '',
    actions: [],
    columns: [],
    title: '',
    text: '',
  };

  if (contentType === 'carousel') {
    return {
      ...baseFormData,
      columns:
        template.columns?.map((column: any) => ({
          imageUrl: column.imageUrl || '',
          title: column.title || '',
          text: column.text || '',
          actions: column.actions?.map(transformApiAction) || [],
        })) || [],
    };
  }

  // Image or Video template
  return {
    ...baseFormData,
    imageUrl: template.imageUrl || '',
    videoUrl: template.videoUrl || '',
    altText: template.altText || '',
    actions: template.actions?.map(transformApiAction) || [],
  };
}

/**
 * Transform API action to form action
 */
function transformApiAction(action: any): Action {
  return {
    type: action.type || 'Text',
    text: action.text || '',
    url: action.url,
    data: action.data,
  };
}

// ==================== DISPLAY TRANSFORMERS ====================

/**
 * Get display name for content type
 */
export function getContentTypeDisplay(contentType: string): string {
  const typeMap: Record<string, string> = {
    image: 'IMAGE_TEMPLATE',
    video: 'VIDEO_TEMPLATE',
    carousel: 'CAROUSEL_TEMPLATE',
  };
  return typeMap[contentType] || contentType;
}

/**
 * Get display name for action type
 */
export function getActionTypeDisplay(actionType: string): string {
  const typeMap: Record<string, string> = {
    Text: 'TEXT_ACTION',
    URL: 'URL_ACTION',
    Postback: 'POSTBACK_ACTION',
  };
  return typeMap[actionType] || actionType;
}

/**
 * Get status color
 */
export function getStatusColor(status: string): 'success' | 'error' | 'warning' | 'default' {
  const colorMap: Record<string, 'success' | 'error' | 'warning' | 'default'> = {
    active: 'success',
    inactive: 'error',
    draft: 'warning',
  };
  return colorMap[status] || 'default';
}

// ==================== SANITIZATION ====================

/**
 * Sanitize form data before submission
 */
export function sanitizeFormData(formData: TemplateFormData): TemplateFormData {
  const sanitized = { ...formData };

  // Trim strings
  sanitized.itemName = sanitized.itemName?.trim() || '';
  sanitized.altText = sanitized.altText?.trim() || '';
  sanitized.imageUrl = sanitized.imageUrl?.trim() || '';
  sanitized.videoUrl = sanitized.videoUrl?.trim() || '';
  sanitized.title = sanitized.title?.trim() || '';
  sanitized.text = sanitized.text?.trim() || '';

  // Sanitize actions
  if (sanitized.actions) {
    sanitized.actions = sanitized.actions.map((action) => ({
      ...action,
      text: action.text?.trim() || '',
      url: action.url?.trim(),
      data: action.data?.trim(),
    }));
  }

  // Sanitize carousel columns
  if (sanitized.columns) {
    sanitized.columns = sanitized.columns.map((column) => ({
      ...column,
      imageUrl: column.imageUrl?.trim() || '',
      title: column.title?.trim() || '',
      text: column.text?.trim() || '',
      actions: column.actions?.map((action) => ({
        ...action,
        text: action.text?.trim() || '',
        url: action.url?.trim(),
        data: action.data?.trim(),
      })),
    }));
  }

  return sanitized;
}

// ==================== CLONE UTILITIES ====================

/**
 * Deep clone template data
 */
export function cloneTemplateData(data: TemplateFormData): TemplateFormData {
  return JSON.parse(JSON.stringify(data));
}

/**
 * Clone action
 */
export function cloneAction(action: Action): Action {
  return { ...action };
}
