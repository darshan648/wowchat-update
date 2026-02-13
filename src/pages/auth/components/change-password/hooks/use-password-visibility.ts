import { useState, useCallback } from 'react';

import type { PasswordVisibilityState, UsePasswordVisibilityReturn } from '../types';

/**
 * Custom hook to manage password visibility state
 * Handles show/hide toggles for multiple password fields
 */
export function usePasswordVisibility(): UsePasswordVisibilityReturn {
  const [showPassword, setShowPassword] = useState<PasswordVisibilityState>({
    new: false,
    confirm: false,
  });

  const toggleVisibility = useCallback((key: keyof PasswordVisibilityState) => {
    setShowPassword((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const resetVisibility = useCallback(() => {
    setShowPassword({ new: false, confirm: false });
  }, []);

  return {
    showPassword,
    toggleVisibility,
    resetVisibility,
  };
}
