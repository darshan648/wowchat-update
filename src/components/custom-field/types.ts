import type { TFunction } from 'i18next';
import type { FieldType } from 'src/utils/constants';

export interface IFieldItem {
  id: string;
  name: string;
  label: string;
  description: string;
  type: FieldType;
  regexPattern: string;
  options: string[];
  isRequired: boolean;
  isVisible: boolean;
  isDisabled: boolean;
  isInbox: boolean;
  module: string;
  moduleId: string;
  createdAt: string;
  updatedAt: string;
}

export interface IField {
  id: string;
  name: string;
  label: string;
  type: FieldType;
  options: string[] | Array<{ label: string; value: string | number }> | [];
  isRequired: boolean;
  isVisible: boolean;
  isDisabled: boolean;
  values: string | string[] | boolean | number | any;
}

export interface IEditCustomField {
  field: IField;
  t: TFunction;
  handleOnSubmit: (singleFielddata: any) => Promise<boolean>;
  onCallClick?: () => void;
  isLink?: (id: string) => string;
  rcdType?: string;
}
