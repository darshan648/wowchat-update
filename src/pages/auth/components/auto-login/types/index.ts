export interface AutoLoginParams {
  email: string;
  token: string;
}

export interface LoginErrorData {
  success?: boolean;
  message?: string;
  data?: any;
}

export interface LoginError {
  data?: LoginErrorData | string;
  originalStatus?: number;
}

export interface AutoLoginResponse {
  success: boolean;
  message?: string;
  data?: {
    user?: {
      token?: string;
    };
  };
}

export interface UseAutoLoginReturn {
  isLoading: boolean;
  isRecaptchaReady: boolean;
}
