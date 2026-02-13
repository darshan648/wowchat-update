import * as z from 'zod';
import { useMemo } from 'react';

import { useTranslate } from 'src/locales';

/**
 * Custom hook for creating password validation schema
 * Returns a Zod schema with comprehensive password requirements
 */
export function usePasswordSchema() {
  const { t } = useTranslate('translation');

  const schema = useMemo(
    () =>
      z
        .object({
          newPassword: z
            .string()
            .min(6, { message: t('PASSWORD_MIN_LENGTH', { name: t('NEW_PASSWORD') }) })
            .regex(/[a-z]/, { message: t('REQUIRE_LOWERCASE', { name: t('NEW_PASSWORD') }) })
            .regex(/[A-Z]/, { message: t('REQUIRE_UPPERCASE', { name: t('NEW_PASSWORD') }) })
            .regex(/[^a-zA-Z0-9]/, {
              message: t('REQUIRE_SPECIAL_CHAR', { name: t('NEW_PASSWORD') }),
            })
            .nonempty({ message: `${t('NEW_PASSWORD')} ${t('IS_REQUIRED')}` }),
          confirmPassword: z
            .string()
            .nonempty({ message: `${t('CONFIRM_PASSWORD')} ${t('IS_REQUIRED')}` }),
        })
        .refine((data) => data.newPassword === data.confirmPassword, {
          path: ['confirmPassword'],
          message: t('PASSWORDS_DO_NOT_MATCH'),
        }),
    [t]
  );

  return schema;
}
