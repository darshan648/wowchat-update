export interface IContact {
  id: string;
  name?: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  tenantId: string;
  company?: any;
  crNumber: string;
  email: string;
  website: string;
  pincode: string;
  city: string;
  country: string;
  ProfileURL: string | null;
  createdAt: string;
  updatedAt: string;
  type?: string;
  assignedId?: any;
  assignedType: string;
  companyId: string;
  labels: { labelName: string; labelColor: string; labelDescription: string }[];
  nationalId?: string;
  assignedUser?: any;
  assignedTeam?: any;
  Contactassign?: any;
  assignUsers?: any;
}

export interface ContactListTable extends IContact {
  action: string;
}

export const defaultContact: IContact = {
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  company: '',
  city: '',
  pincode: '',
  tenantId: '',
  crNumber: '',
  website: '',
  country: '',
  ProfileURL: null,
  createdAt: '',
  updatedAt: '',
  companyId: '',
  assignedId: '',
  assignedType: '',
  nationalId: '',
  labels: [],
  assignUsers: [],
};

export interface IQueryParamsState {
  filters: { fieldname: string; search?: string; sort?: number }[];
  globalSearch: string;
  page: number;
  limit: number;
}

export interface IDiscount {
  id: number;
  name: string;
  type: string;
  value: string;
  duration: string;
  plan: string;
  status: string;
}

// src/components/rich-message/types.ts
export interface BoxLayout {
  flex: number;
}

export interface Layout {
  id: string;
  boxes: BoxLayout[];
}

export interface TemplateSection {
  size: string;
  layouts: Layout[];
}

export interface Templates {
  square: TemplateSection[];
  landscape: TemplateSection[];
  portrait: TemplateSection[];
  custom: TemplateSection[];
}

export interface AreaCoordinates {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SelectedTemplate extends Layout {
  size: string;
}

export interface TemplateCardProps {
  layout: Layout;
  isSelected: boolean;
  onClick: () => void;
}

export interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (template: SelectedTemplate) => void;
}

export interface ImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  numSections: number;
  uploadedImages: (string | null)[];
  onImagesUpdate: (images: (string | null)[]) => void;
}

export type ActionForm = {
  type: 'Text' | 'URL' | 'Postback';
  text: string;
};

export type FormValues = {
  itemName: string;
  actions: ActionForm[];
  selectedTemplate?: SelectedTemplate | null;
  videoFile?: File | null;
  uploadedImages?: (string | null)[];
  linkUrl?: string; // Add these for validation
  customLabel?: string;
};
