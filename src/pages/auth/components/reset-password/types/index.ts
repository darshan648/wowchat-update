export interface ResetPasswordFormData {
  email: string;
}

export interface UseResetPasswordReturn {
  methods: any; // react-hook-form methods
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  isLoading: boolean;
}
