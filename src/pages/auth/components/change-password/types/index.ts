export interface ChangePasswordFormData {
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordFormProps {
  open: boolean;
  onCloseHandler: () => void;
}

export interface PasswordVisibilityState {
  new: boolean;
  confirm: boolean;
}

export interface UsePasswordVisibilityReturn {
  showPassword: PasswordVisibilityState;
  toggleVisibility: (key: keyof PasswordVisibilityState) => void;
  resetVisibility: () => void;
}

export interface UseChangePasswordReturn {
  methods: any; // react-hook-form methods
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  reset: () => void;
}
