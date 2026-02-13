import type { TFunction } from 'i18next';
import type { IField } from 'src/components/custom-field/types';

import { EditCustomField } from 'src/components/custom-field/edit-custom-field';

import { EditableInfoItem } from './editable-info-item';

export interface IFieldExtend extends IField {
  icon: string;
}

interface FieldRendererProps {
  field: IFieldExtend;
  t: TFunction;
  isEdit: boolean;
  isLoading: boolean;
  updatingFieldKey: string | null;
  onSubmit: (data: Record<string, unknown>) => Promise<boolean>;
  onCallClick?: () => void;
  isLink?: (id: string) => string;
  rcdType?: string;
}

export function FieldRenderer({
  field,
  t,
  isEdit,
  isLoading,
  updatingFieldKey,
  onSubmit,
  onCallClick,
  isLink, // Used for dynamicSelect
  rcdType, // Used for dynamicSelect
}: FieldRendererProps) {
  const isCustomField = field.name.startsWith('cf_');

  return (
    <EditableInfoItem
      key={field.name}
      name={field.name}
      icon={isCustomField ? 'mdi:form-select' : field.icon}
      label={isCustomField ? field.label : t(field.label)}
      loading={isLoading || updatingFieldKey === field.name}
    >
      <EditCustomField
        field={field}
        t={t}
        handleOnSubmit={onSubmit}
        onCallClick={onCallClick}
        isLink={isLink}
        rcdType={rcdType}
      />
    </EditableInfoItem>
  );
}
