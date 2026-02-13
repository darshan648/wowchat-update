/**
 * Line Template Types
 * Centralized type definitions for the Line Templates module
 */

// ==================== ENUMS ====================

export type TemplateContentType = 'image' | 'video' | 'carousel';

export type ActionType = 'Text' | 'URL' | 'Postback';

export type TemplateStatus = 'active' | 'inactive' | 'draft';

// ==================== ACTION TYPES ====================

export interface Action {
  type: ActionType;
  text: string;
  url?: string;
  data?: string;
}

// ==================== TEMPLATE TYPES ====================

export interface BaseTemplate {
  id?: string;
  name: string;
  templateName?: string;
  templateType?: TemplateContentType;
  status?: TemplateStatus;
  createdAt?: string;
  updatedAt?: string;
  channelType?: 'LINE';
}

export interface ImageVideoTemplate extends BaseTemplate {
  contentType: 'image' | 'video';
  imageUrl?: string;
  videoUrl?: string;
  altText?: string;
  actions?: Action[];
}

export interface CarouselColumn {
  imageUrl?: string;
  title?: string;
  text?: string;
  actions?: Action[];
}

export interface CarouselTemplate extends BaseTemplate {
  contentType: 'carousel';
  columns: CarouselColumn[];
}

export interface CardTemplate extends BaseTemplate {
  contentType: 'card';
  title?: string;
  text?: string;
  imageUrl?: string;
  actions?: Action[];
}

export type LineTemplate = ImageVideoTemplate | CarouselTemplate | CardTemplate;

// ==================== FORM TYPES ====================

export interface TemplateFormData {
  itemName: string;
  contentType: TemplateContentType;
  imageUrl?: string;
  videoUrl?: string;
  altText?: string;
  actions?: Action[];
  columns?: CarouselColumn[];
  title?: string;
  text?: string;
}

export interface TemplateFormProps {
  data?: any;
  isLoading?: boolean;
  mode?: 'add' | 'edit';
}

export interface TemplateFormErrors {
  itemName?: string;
  imageUrl?: string;
  videoUrl?: string;
  altText?: string;
  actions?: string[];
  columns?: string[];
  general?: string;
}

// ==================== API TYPES ====================

export interface GetTemplateListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  channelType: 'LINE';
  status?: TemplateStatus;
}

export interface GetTemplateListResponse {
  data: {
    templates: LineTemplate[];
    total: number;
    page: number;
    pageSize: number;
  };
}

export interface CreateTemplatePayload {
  channelType: 'LINE';
  template: TemplateFormData;
}

export interface UpdateTemplatePayload {
  id: string;
  channelType: 'LINE';
  template: Partial<TemplateFormData>;
}

export interface DeleteTemplatePayload {
  ids: string[];
  channelType: 'LINE';
}

// ==================== UI STATE TYPES ====================

export interface TemplateDialogState {
  open: boolean;
  template?: LineTemplate;
}

export interface TemplateSyncState {
  isOpen: boolean;
  status?: 'idle' | 'in_progress' | 'success' | 'error';
  message?: string;
  processed?: number;
  total?: number;
}

// ==================== HOOK RETURN TYPES ====================

export interface UseLineTemplateFormReturn {
  formData: TemplateFormData;
  errors: TemplateFormErrors;
  isSubmitting: boolean;
  handleFieldChange: (field: keyof TemplateFormData, value: any) => void;
  handleActionChange: (index: number, field: keyof Action, value: any) => void;
  handleAddAction: () => void;
  handleRemoveAction: (index: number) => void;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  resetForm: () => void;
  validateForm: () => boolean;
}

export interface UseTemplateActionsReturn {
  actions: Action[];
  handleActionTypeChange: (index: number, type: ActionType) => void;
  handleActionTextChange: (index: number, text: string) => void;
  handleActionUrlChange: (index: number, url: string) => void;
  handleActionDataChange: (index: number, data: string) => void;
  addAction: () => void;
  removeAction: (index: number) => void;
  validateActions: () => boolean;
  actionErrors: string[];
}

export interface UseTemplateValidationReturn {
  validateField: (field: keyof TemplateFormData, value: any) => string | undefined;
  validateActions: (actions: Action[]) => string[];
  validateForm: (formData: TemplateFormData) => TemplateFormErrors;
  isValid: (errors: TemplateFormErrors) => boolean;
}

// ==================== CONSTANTS ====================

export const MAX_ACTIONS = 4;
export const MAX_CAROUSEL_COLUMNS = 10;
export const MAX_ACTION_TEXT_LENGTH = 20;
export const MAX_ALT_TEXT_LENGTH = 400;
export const MAX_TEMPLATE_NAME_LENGTH = 100;
