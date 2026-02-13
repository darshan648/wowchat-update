/**
 * Line Templates Module
 * Public exports for the line templates module
 */

// Views
export { default as LineTemplateAdd } from './lineTemplateAdd';
export { default as LineTemplateEdit } from './lineTemplateEdit';

export { useTemplateActions } from './hooks/use-template-actions';

// Hooks
export { useLineTemplateList } from './hooks/use-line-template-list';
export { useLineTemplateForm } from './hooks/use-line-template-form';
export { useTemplateValidation } from './hooks/use-template-validation';
// Sections
export { TemplateTypeSelector } from './sections/template-type-selector';

// Utils
export {
  ACTION_TYPES,
  CONTENT_TYPES,
  DEFAULT_ACTION,
  VALIDATION_LIMITS,
  DEFAULT_TEMPLATE_FORM_DATA,
} from './utils/template-constants';

export {
  sanitizeFormData,
  formDataToApiPayload,
  getActionTypeDisplay,
  apiResponseToFormData,
  getContentTypeDisplay,
} from './utils/template-transformers';

export {
  hasErrors,
  validateForm,
  validateAltText,
  validateActions,
  validateImageUrl,
  validateVideoUrl,
  validateTemplateName,
} from './utils/template-validators';

// Types
export type {
  Action,
  ActionType,
  LineTemplate,
  CardTemplate,
  TemplateFormData,
  CarouselTemplate,
  TemplateFormErrors,
  ImageVideoTemplate,
  TemplateContentType,
} from './types/line-template.types';
