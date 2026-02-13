export interface SignUpFormData {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  organizationName: string;
  CRNumber: string;
  website: string;
  businessIndustry: string;
  companySize: string;
  planId: string;
  chargebeeId: string;
  planQuantity: string;
}

export interface Plan {
  id: string;
  tier: string;
  name: string;
  price: number;
  currency: string;
  period: string;
  description: string;
  features: {
    aiWorkflows: boolean;
    hybridWorkflows: boolean;
    advancedAnalytics: boolean;
    customIntegrations: boolean;
    prioritySupport: boolean;
    sso: boolean;
    apiAccess: boolean;
    webhooks: boolean;
  };
  quotas: {
    maxMessages: number;
    maxWorkflows: number;
    maxAITasks: number;
    maxAgents: number;
    maxStorageGB: number;
    maxApiCallsPerDay: number;
  };
  chargebeeId: string;
  status: string;
}

export interface SignUpFormProps {
  onSubmitHandler: (data: any) => void;
  signUpBtnText: string;
  isLoading: boolean;
  isDialogOpen?: boolean;
  isSaveCancelBtnVisible?: boolean;
  cancelBtnHandler?: () => void;
  isTeantListView?: boolean;
}

export interface StepComponentProps {
  theme: any;
  showPassword?: any;
}

export interface SignUpProgressProps {
  activeStep: number;
  t: (key: string) => string;
}

export interface SignUpNavigationProps {
  activeStep: number;
  isLoading: boolean;
  signUpBtnText: string;
  isSaveCancelBtnVisible: boolean;
  cancelBtnHandler: () => void;
  handlePrevStep: () => void;
  handleNextStep: () => void;
  t: (key: string) => string;
}

export interface SignUpErrorsProps {
  formErrors: string[];
}
