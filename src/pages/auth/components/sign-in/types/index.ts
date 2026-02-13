export interface SignInFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface UseSignInReturn {
  t: (key: string) => string;
  currentLang: any;
  methods: any; // react-hook-form methods
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  isLoading: boolean;
}
