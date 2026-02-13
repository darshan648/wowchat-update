export type listParamsType = {
  filters?: [] | { fieldname: string; search?: string; sort?: number }[];
  globalSearch?: string;
  page?: number;
  limit?: number;
  module?: string;
};
