import type { UseFormReturn } from 'react-hook-form';

import { FormProvider as RHFForm } from 'react-hook-form';

// ----------------------------------------------------------------------

export interface FormProps {
  id?: string;
  onSubmit?: () => void;
  children: React.ReactNode;
  methods: UseFormReturn<any>;
  style?: any;
}

export function Form({ id, children, onSubmit, methods, style }: FormProps) {
  return (
    <RHFForm {...methods}>
      <form
        id={id}
        onSubmit={onSubmit}
        noValidate
        autoComplete="off"
        style={{ width: '100%', ...style }}
      >
        {children}
      </form>
    </RHFForm>
  );
}
