/**
 * Line Template Constants
 * Centralized constants for the Line Templates module
 */

import type { ActionType, TemplateContentType } from '../types/line-template.types';

// ==================== VALIDATION CONSTANTS ====================

export const VALIDATION_LIMITS = {
  MAX_ACTIONS: 4,
  MAX_CAROUSEL_COLUMNS: 10,
  MAX_ACTION_TEXT_LENGTH: 20,
  MAX_ALT_TEXT_LENGTH: 400,
  MAX_TEMPLATE_NAME_LENGTH: 100,
  MAX_TITLE_LENGTH: 40,
  MAX_TEXT_LENGTH: 120,
  MIN_CAROUSEL_COLUMNS: 1,
  MIN_ACTIONS: 0,
} as const;

// ==================== CONTENT TYPES ====================

export const CONTENT_TYPES: Record<TemplateContentType, { label: string; icon: string }> = {
  image: {
    label: 'IMAGE_TEMPLATE',
    icon: 'mdi:image-outline',
  },
  video: {
    label: 'VIDEO_TEMPLATE',
    icon: 'mdi:video-outline',
  },
  carousel: {
    label: 'CAROUSEL_TEMPLATE',
    icon: 'mdi:image-multiple-outline',
  },
} as const;

// ==================== ACTION TYPES ====================

export const ACTION_TYPES: Record<ActionType, { label: string; icon: string }> = {
  Text: {
    label: 'TEXT_ACTION',
    icon: 'mdi:text',
  },
  URL: {
    label: 'URL_ACTION',
    icon: 'mdi:link',
  },
  Postback: {
    label: 'POSTBACK_ACTION',
    icon: 'mdi:send',
  },
} as const;

// ==================== DEFAULT VALUES ====================

export const DEFAULT_ACTION = {
  type: 'Text' as ActionType,
  text: '',
};

export const DEFAULT_CAROUSEL_COLUMN = {
  imageUrl: '',
  title: '',
  text: '',
  actions: [DEFAULT_ACTION],
};

export const DEFAULT_TEMPLATE_FORM_DATA = {
  itemName: '',
  contentType: 'image' as TemplateContentType,
  imageUrl: '',
  videoUrl: '',
  altText: '',
  actions: [DEFAULT_ACTION],
  columns: [DEFAULT_CAROUSEL_COLUMN],
  title: '',
  text: '',
};

// ==================== VALIDATION MESSAGES ====================

export const VALIDATION_MESSAGES = {
  REQUIRED_FIELD: 'FIELD_REQUIRED',
  INVALID_URL: 'INVALID_URL',
  MAX_LENGTH_EXCEEDED: 'MAX_LENGTH_EXCEEDED',
  MIN_LENGTH_NOT_MET: 'MIN_LENGTH_NOT_MET',
  MAX_ACTIONS_EXCEEDED: 'MAX_ACTIONS_EXCEEDED',
  MAX_COLUMNS_EXCEEDED: 'MAX_COLUMNS_EXCEEDED',
  INVALID_ACTION: 'INVALID_ACTION',
  INVALID_TEMPLATE_NAME: 'INVALID_TEMPLATE_NAME',
} as const;

// ==================== API CONSTANTS ====================

export const API_ENDPOINTS = {
  GET_TEMPLATES: '/templates/list',
  GET_TEMPLATE_DETAIL: '/templates/detail',
  CREATE_TEMPLATE: '/templates/create',
  UPDATE_TEMPLATE: '/templates/update',
  DELETE_TEMPLATE: '/templates/delete',
  SYNC_TEMPLATES: '/templates/sync',
} as const;

// ==================== CHANNEL TYPE ====================

export const CHANNEL_TYPE = 'LINE' as const;

// ==================== TABLE FIELDS ====================

export const TEMPLATE_TABLE_FIELDS = [
  'templateName',
  'templateType',
  'createdAt',
  'updatedAt',
  'status',
] as const;

export const TEMPLATE_FIELD_MAP = {
  templateName: 'name',
  templateType: 'type',
} as const;

// ==================== SORT OPTIONS ====================

export const DEFAULT_SORT = 'createdAt' as const;

export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'CREATED_DATE' },
  { value: 'updatedAt', label: 'UPDATED_DATE' },
  { value: 'templateName', label: 'TEMPLATE_NAME' },
  { value: 'templateType', label: 'TEMPLATE_TYPE' },
] as const;

// ==================== STATUS OPTIONS ====================

export const STATUS_OPTIONS = [
  { value: 'active', label: 'ACTIVE' },
  { value: 'inactive', label: 'INACTIVE' },
  { value: 'draft', label: 'DRAFT' },
] as const;
