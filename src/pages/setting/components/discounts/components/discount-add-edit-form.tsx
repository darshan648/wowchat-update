import { TextField, CircularProgress } from '@mui/material';

import { Field } from 'src/components/hook-form';
import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import { useDiscountForm } from '../hooks/use-discount-form';
import { discountFormConfig } from '../config/discount-form-config';

export type DiscountFormType = {
  name: string;
  plan: any; // plan/addon object
  coupon: any; // coupon object
  status: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  initialData?: any;
};

export default function DiscountAddEditForm({ open, onClose, onSave, initialData }: Props) {
  const {
    methods,
    control,
    onSubmit,
    handleClose,
    planOptions,
    couponOptions,
    loadingPlans,
    loadingCoupons,
    filterCouponsByPlan,
    t,
  } = useDiscountForm({ open, onClose, onSave, initialData });

  return (
    <FormDrawer
      open={open}
      onClose={handleClose}
      title={`${initialData ? t('EDIT') : t('CREATE')} ${t('DISCOUNT')}`}
      methods={methods}
      onSubmit={onSubmit}
      isEdit={!!initialData}
      submitText={t('SAVE')}
      cancelText={t('CANCEL')}
    >
      <FieldsRenderer
        control={control}
        useGrid
        fields={discountFormConfig
          .filter((field) => (field.name === 'status' ? !!initialData?.id : true))
          .map((field) => {
            if (field.name === 'plan') {
              return {
                ...field,
                component: Field.Autocomplete,
                componentProps: {
                  name: field.name,
                  label: t(field.label),
                  options: planOptions,
                  loading: loadingPlans,
                  disabled: !!initialData?.id,
                  getOptionLabel: (option: any) => option?.name || '',
                  isOptionEqualToValue: (option: any, value: any) => option?.id === value?.id,
                  popupIcon: initialData?.id ? false : undefined,
                  onChangeField: ({ value }: any) => filterCouponsByPlan(value),
                  renderInput: (params: any) => (
                    <TextField
                      {...params}
                      label={t('ITEM')}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loadingPlans && <CircularProgress color="inherit" size={20} />}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  ),
                },
              };
            }
            if (field.name === 'coupon') {
              return {
                ...field,
                component: Field.Autocomplete,
                componentProps: {
                  name: field.name,
                  label: t(field.label),
                  options: couponOptions,
                  loading: loadingCoupons,
                  getOptionLabel: (option: any) => option?.name || '',
                  isOptionEqualToValue: (option: any, value: any) => option?.id === value?.id,
                  renderInput: (params: any) => (
                    <TextField
                      {...params}
                      label={t('COUPON')}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {loadingCoupons && <CircularProgress color="inherit" size={20} />}
                            {params.InputProps.endAdornment}
                          </>
                        ),
                      }}
                    />
                  ),
                },
              };
            }
            return field;
          })}
      />
    </FormDrawer>
  );
}
