import { useForm } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState, useEffect, useCallback } from 'react';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useGetPlanQuery } from 'src/pages/auth/slice/authApi';

import { useAuthContext } from 'src/auth/hooks';

import type { Plan, SignUpFormData, SignUpFormProps } from '../types';

// ----------------------------------------------------------------------

const FIELD_LIST = [
  { name: 'firstName', required: true },
  { name: 'lastName', required: true },
  { name: 'email', required: true },
  { name: 'phoneNumber', required: true },
  { name: 'password', required: true },
  { name: 'organizationName', required: true },
  { name: 'CRNumber', required: true },
  { name: 'businessIndustry', required: true },
  { name: 'website', required: true },
  { name: 'companySize', required: true },
  { name: 'planId', required: false },
  { name: 'chargebeeId', required: false },
  { name: 'planQuantity', required: true },
];

const STEPS_VALIDATION_CONFIG: Record<number, Array<keyof SignUpFormData>> = {
  0: ['firstName', 'lastName', 'email', 'password', 'phoneNumber'],
  1: ['organizationName', 'CRNumber', 'businessIndustry', 'companySize', 'website'],
  2: ['planId', 'planQuantity'],
};

type UseSignUpFieldsProps = Pick<
  SignUpFormProps,
  'onSubmitHandler' | 'isDialogOpen' | 'isTeantListView'
>;

export const useSignUpFields = ({
  onSubmitHandler,
  isDialogOpen,
  isTeantListView = false,
}: UseSignUpFieldsProps) => {
  const { t } = useTranslate('translation');
  const showPassword = useBoolean();

  const { data: planData } = useGetPlanQuery(undefined);
  const [planList, setPlanList] = useState<Plan[]>([]);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const { activeStep, onChangeStep, handleTeantView } = useAuthContext();

  const SignUpSchema = useMemo(() => validationSchema(FIELD_LIST, t), [t]);

  const defaultValues: SignUpFormData = useMemo(
    () => ({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      password: '',
      organizationName: '',
      CRNumber: '',
      businessIndustry: 'technology',
      website: '',
      companySize: '11-50',
      planId: '',
      chargebeeId: '',
      planQuantity: '1',
    }),
    []
  );

  const methods = useForm<SignUpFormData>({
    resolver: zodResolver(SignUpSchema),
    defaultValues,
    mode: 'onChange',
  });

  const {
    handleSubmit,
    reset,
    trigger,
    setValue,
    getValues,
    formState: { errors },
  } = methods;

  // Handle Dialog Reset
  useEffect(() => {
    if (!isDialogOpen) reset(defaultValues);
  }, [isDialogOpen, reset, defaultValues]);

  // Process Plans when data is available
  useEffect(() => {
    if (planData?.data && Array.isArray(planData.data)) {
      const updateResponse: Plan[] = planData.data.map((item: any) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        currency: item.currency,
        period: item.period,
        description: item.description,
        tier: item.tier,
        chargebeeId: item.chargebeeId,
        features: item.features,
        quotas: item.quotas,
        status: item.status,
      }));

      const defaultPlanId = updateResponse[0]?.id ? String(updateResponse[0]?.id) : '';
      const defaultChargebeeId = updateResponse[0]?.chargebeeId || '';

      if (!getValues('planId')) {
        setValue('planId', defaultPlanId);
      }

      if (!getValues('chargebeeId')) {
        setValue('chargebeeId', defaultChargebeeId);
      }

      setPlanList(updateResponse);
    }
  }, [planData, setValue, getValues]);

  // Handle Tenant View
  useEffect(() => {
    if (isTeantListView) {
      handleTeantView?.(isTeantListView);
    }
  }, [isTeantListView, handleTeantView]);

  const validateCurrentStep = useCallback(async () => {
    const fieldsToValidate = STEPS_VALIDATION_CONFIG[activeStep];

    if (!fieldsToValidate) return true;

    const isValid = await trigger(fieldsToValidate as any);

    if (!isValid) {
      const errorMessages = Object.values(errors).map((error) => error?.message?.toString() || '');
      setFormErrors(errorMessages.filter((msg) => msg));
    } else {
      setFormErrors([]);
    }

    return isValid;
  }, [activeStep, trigger, errors]);

  const handleNextStep = useCallback(async () => {
    if (activeStep < 2) {
      const isValid = await validateCurrentStep();
      if (isValid) {
        onChangeStep?.('next', isTeantListView);
      }
    }
  }, [activeStep, validateCurrentStep, onChangeStep, isTeantListView]);

  const handlePrevStep = useCallback(() => {
    onChangeStep?.('back', isTeantListView);
  }, [onChangeStep, isTeantListView]);

  const onSubmit = handleSubmit((data) => {
    console.log('🚀 ~ useSignUpFields ~ data:', data);
    onSubmitHandler(data);
  });

  return {
    t,
    methods,
    onSubmit,
    planList,
    formErrors,
    showPassword,
    activeStep,
    handleNextStep,
    handlePrevStep,
  };
};
