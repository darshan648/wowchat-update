import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from 'src/locales';
import {
  useCouponListMutation,
  useGetPlanListMutation,
  useGetAddonsListMutation,
} from 'src/pages/setting/components/billing/slice/billingApi';

export type DiscountFormType = {
  name: string;
  plan: any; // plan/addon object
  coupon: any; // coupon object
  status: boolean;
};

type UseDiscountFormProps = {
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  initialData?: any;
};

const defaultValues: DiscountFormType = {
  name: '',
  plan: null,
  coupon: null,
  status: true,
};

export function useDiscountForm({ open, onClose, onSave, initialData }: UseDiscountFormProps) {
  const { t } = useTranslate('translation');

  const [getPlanList] = useGetPlanListMutation();
  const [getAddonsList] = useGetAddonsListMutation();
  const [couponList] = useCouponListMutation();

  const [planOptions, setPlanOptions] = useState<any[]>([]);
  const [allCoupons, setAllCoupons] = useState<any[]>([]);
  const [couponOptions, setCouponOptions] = useState<any[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [loadingCoupons, setLoadingCoupons] = useState(false);

  const DiscountSchema = z.object({
    plan: z.any().refine((val) => val !== null && val !== undefined, {
      message: `${t('PLAN_ADDON')} ${t('IS_REQUIRED')}`,
    }),
    coupon: z.any().refine((val) => val !== null && val !== undefined, {
      message: `${t('COUPON')} ${t('IS_REQUIRED')}`,
    }),
    status: z.boolean(),
  });

  const methods = useForm<DiscountFormType>({
    mode: 'all',
    resolver: zodResolver(DiscountSchema),
    defaultValues,
  });

  const { reset, control } = methods;

  // ---------- Helpers ----------
  const transformAddons = (rawData: any) => {
    if (!rawData) return [];
    return rawData
      .filter((item: any) => item?.name)
      .map((item: any) => ({
        id: item.id || '',
        name: item.name,
        label: item.name,
        type: item.item_type || 'addon',
        price: item.price || 0,
      }));
  };

  const filterCouponsByPlan = (plan: any) => {
    const selectedPlan = Array.isArray(plan) ? plan[0] : plan;

    if (!selectedPlan?.id) {
      setCouponOptions(allCoupons);
      return;
    }

    const filtered = allCoupons.filter((coupon) =>
      coupon.item_constraints?.some(
        (constraint: any) =>
          constraint.constraint === 'specific' &&
          constraint.item_price_ids?.includes(selectedPlan.id)
      )
    );

    setCouponOptions(
      filtered.length
        ? filtered
        : [{ id: 'none', name: 'No applicable coupons', label: t('NO_APPLICABLE_COUPONS') }]
    );
  };

  // ---------- Fetching ----------
  const fetchPlanOptions = async (search: string) => {
    setLoadingPlans(true);
    try {
      const payload = { filters: [], globalSearch: search, page: 1, limit: 50 };
      const [plansRes, addonsRes] = await Promise.all([
        getPlanList(payload).unwrap(),
        getAddonsList(payload).unwrap(),
      ]);

      const processedPlans =
        plansRes?.data?.map((plan: any) => ({
          id: plan.item_price?.id || '',
          name:
            plan.item_price?.name +
            (plan.item_price?.period_unit === 'month' ? ' ' + t('MONTHLY') : ''),
          label:
            plan.item_price?.name +
            (plan.item_price?.period_unit === 'month' ? ' ' + t('MONTHLY') : ''),
          price: plan.item_price?.price || 0,
          type: 'plan',
        })) || [];

      const processedAddons = transformAddons(addonsRes?.data?.addOns || []);
      setPlanOptions([...processedPlans, ...processedAddons]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPlans(false);
    }
  };

  const fetchAllCoupons = async (search: string) => {
    setLoadingCoupons(true);
    try {
      let allCouponsFetched: any[] = [];
      let nextOffset: string | null = null;
      let hasMore = true;

      while (hasMore) {
        const payload: any = { filters: [], globalSearch: search, limit: 100 };
        if (nextOffset) payload.offset = nextOffset;

        const response = await couponList(payload).unwrap();

        const batch =
          response?.data?.coupon?.list?.map((c: any) => ({
            id: c.coupon.id,
            name: c.coupon.name,
            label: `${c.coupon.name} (${c.coupon.id})`,
            item_constraints: c.coupon.item_constraints || [],
          })) || [];

        allCouponsFetched = [...allCouponsFetched, ...batch];

        if (response?.data?.coupon?.next_offset) {
          nextOffset = response.data.coupon.next_offset;
        } else {
          hasMore = false;
        }
      }

      setAllCoupons(allCouponsFetched);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCoupons(false);
    }
  };

  // ---------- Effects ----------
  useEffect(() => {
    if (open) {
      fetchPlanOptions('');
      fetchAllCoupons('');
      reset(defaultValues);
    }
  }, [open]);

  useEffect(() => {
    if (!initialData) return;
    if (planOptions.length === 0 || allCoupons.length === 0) return;

    const selectedPlan = planOptions.find((p) => p.id === initialData.itemPriceId) || null;
    filterCouponsByPlan(selectedPlan);

    setTimeout(() => {
      const selectedCoupon = allCoupons.find((c) => c.id === initialData.couponCode) || null;

      reset({
        name: initialData.name || '',
        plan: selectedPlan,
        coupon: selectedCoupon,
        status: initialData.isActive ?? true,
      });
    }, 0);
  }, [initialData, planOptions, allCoupons]);

  // Reset when closed (extra safeguard)
  useEffect(() => {
    if (!open) {
      reset(defaultValues);
      setPlanOptions([]);
      setCouponOptions([]);
    }
  }, [open]);

  // ---------- Submit ----------
  const onSubmit = (data: any) => {
    const updateData = {
      name: data.coupon?.name || '',
      itemPriceId: data.plan?.id || '',
      couponCode: data.coupon?.id || '',
      ...(initialData?.id && { id: initialData?.id }),
      ...(initialData?.id && { isActive: data?.status }),
    };

    onSave(updateData);
    handleClose();
  };

  // Close handler (ensures cleanup)
  const handleClose = () => {
    reset(defaultValues);
    setPlanOptions([]);
    setCouponOptions([]);
    onClose();
  };

  return {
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
  };
}
