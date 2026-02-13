export type UserType = Record<string, any> | null;

export type AuthState = {
  user: UserType;
  loading: boolean;
};

export type AuthContextValue = {
  user: UserType;
  loading: boolean;
  authenticated: boolean;
  unauthenticated: boolean;
  checkUserSession?: () => Promise<void>;
  completed: boolean;
  onChangeStep: (type: 'back' | 'next', step?: any) => void;
  steps: string[];
  activeStep: number;
  handleTeantView: (value: boolean) => void;
};
