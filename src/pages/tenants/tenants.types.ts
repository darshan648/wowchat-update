export interface IDefaultFilter {
  filters: [] | { fieldname: string; search?: string; sort?: number }[];
  globalSearch: string;
  page: number;
  limit: number;
}

export type QueryParams = {
  orderBy: string;
  page: number;
  rowsPerPage: number;
  globalSearch: string;
  fieldSearch: Record<string, string>;
  order: string;
  dateTimeFiltre?: any;
};

export const defaultFilter = {
  filters: [{ fieldname: 'createdAt', sort: 1 }],
  globalSearch: '',
  page: 1,
  limit: 10,
};

export type ITenant = {
  id: string;
  name: string;
  regNumber: string;
  email: string;
  supportEmail?: string;
  ProfileURL: null | string;
  status: string | null;
  createdAt: string;
  updatedAt: string;
  businessIndustry: string | null;
  companySize: string | null;
  limits: any;
  tenantLimits?: any;
};

export const defaultTenant = {
  id: '',
  name: '',
  regNumber: '',
  email: '',
  ProfileURL: '',
  status: '',
  createdAt: '',
  updatedAt: '',
  businessIndustry: null,
  companySize: null,
  limits: null,
};
