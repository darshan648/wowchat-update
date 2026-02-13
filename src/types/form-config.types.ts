/**
 * Field Type Definitions
 *
 * Defines all supported field types for the universal field renderer
 */

export type FieldType =
  | 'text'
  | 'email'
  | 'number'
  | 'phone'
  | 'select'
  | 'multiSelect'
  | 'autocomplete'
  | 'multiAutocomplete'
  | 'multiAssign'
  | 'checkbox'
  | 'switch'
  | 'date'
  | 'time'
  | 'datetime'
  | 'editor'
  | 'textarea'
  | 'customField'
  | 'colorPicker'
  | 'colorpicker'
  | 'color'
  | 'custom';

/**
 * Field Configuration Interface
 *
 * Defines the structure for field configuration objects
 */
export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  helperText?: string;
  defaultValue?: any;

  // For select/autocomplete fields
  options?: Array<{ label: string; value: any; [key: string]: any }>;

  // For number fields
  min?: number;
  max?: number;
  step?: number;

  // For text fields
  minLength?: number;
  maxLength?: number;
  pattern?: string;

  // For custom fields
  component?: React.ComponentType<any>;
  componentProps?: Record<string, any>;

  // Grid layout
  gridSize?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };

  // Conditional rendering
  condition?: (formValues: any) => boolean;

  // Custom validation
  validate?: (value: any, formValues: any) => string | undefined;
}

/**
 * Form Section Configuration
 *
 * Groups fields into logical sections
 */
export interface FormSection {
  title?: string;
  description?: string;
  fields: FieldConfig[];
  condition?: (formValues: any) => boolean;
}

/**
 * Complete Form Configuration
 *
 * Defines the entire form structure
 */
export interface FormConfiguration {
  sections: FormSection[];
  submitButtonText?: string;
  cancelButtonText?: string;
  title?: string;
  description?: string;
}
