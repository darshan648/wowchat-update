export interface ILabel {
  id: string;
  tenantId: string;
  labelName: string;
  labelColor: string;
  labelDescription: string;
  type?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LabelListTable extends ILabel {
  action: string;
}

export const defaultLabel: ILabel = {
  id: '',
  tenantId: '',
  labelName: '',
  labelColor: '',
  labelDescription: '',
  createdAt: '',
  updatedAt: '',
};
