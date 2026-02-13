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
  ContactAssign?: any;
  assignUsers?: any;
  lifecycleStageId?: string;
  lifecycleStage?: any;
  customFields?: any[];
  customData?: Record<string, any>;
  ContactFieldValue?: any[];
  assignUserListName?: Array<{ name: string; type: string; id: any } | string>;
  accountName?: string;
}

export interface ContactListTable extends IContact {
  action: string;
}

export interface IContactCreate {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  nationalId: string;
  country: string;
  companyId: string;
  assignUsers: any[] | [];
  lifecycleStage: string;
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
