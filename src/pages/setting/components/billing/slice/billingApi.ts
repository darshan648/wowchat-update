import { settingApi } from '../../../slice/settingApi';

const BILLING_API = {
  getSubscriptionList: 'api/billing/subscriptions',
  getPlanList: 'api/billing/plans',
  buySubscription: 'billing/changeSubscriptionPlan',
  getAddonsList: 'api/billing/getAddOns',
  buyAddons: 'billing/buyAddOns',
  getLowBalance: 'billing/getbalance',
  addBalance: 'billing/addbalance',
  getUsage: 'billing/getUsage',
  getCompareSubscriptionChange: 'billing/compareSubscriptionChange',
  changeSubscriptionPlanQuantity: 'billing/changeSubscriptionPlanQuantity',
  registerOnChargebee: 'billing/registerOnChargebee',
  markInvoiceAsPaid: 'billing/markInvoiceAsPaid',
  getTrasactionList: 'billing/getTrasactionList',
  invoiceList: 'billing/invoiceList',
  invoiceDetail: 'billing/invoiceDetails',
  discountAdd: 'billing/discountAdd',
  discountUpdate: 'billing/discountUpdate',
  discountDetails: 'billing/discountDetails',
  discountList: 'billing/discountList',
  discountDelete: 'billing/discountDelete',
  estimate: 'billing/itemsEstimate',
  chargeEstimate: 'billing/chargeEstimate',
  couponList: 'billing/couponList',
  processPayment: 'billing/processPayment',
};

export const billingApi = settingApi.injectEndpoints({
  endpoints: (builder) => ({
    // Billing
    // 1)Subscription
    getSubscriptionList: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.getSubscriptionList,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    getPlanList: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.getPlanList,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    buySubscription: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.buySubscription,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    // 2) Addons
    getAddonsList: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.getAddonsList,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    buyAddons: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.buyAddons,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    // 3) low balance
    getLowBalance: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.getLowBalance,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    addBalance: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.addBalance,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    // 4) usage
    getUsage: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.getUsage,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    // 5) upgrade and downgrade compare
    getCompareSubscriptionChange: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.getCompareSubscriptionChange,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    // 6 change subscriptionplanquantity
    changeSubscriptionPlanQuantity: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.changeSubscriptionPlanQuantity,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    registerOnChargebee: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.registerOnChargebee,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    markInvoiceAsPaid: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.markInvoiceAsPaid,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    // 7 billing/getTrasactionList
    getTrasactionList: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.getTrasactionList,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    invoiceList: builder.mutation({
      query: (invoiceQuery) => ({
        url: BILLING_API.invoiceList,
        method: 'POST',
        body: invoiceQuery,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    invoiceDetail: builder.mutation({
      query: (id) => ({
        url: BILLING_API.invoiceDetail,
        method: 'POST',
        body: id,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    // 8 discount
    discountAdd: builder.mutation({
      query: (data) => ({
        url: BILLING_API.discountAdd,
        method: 'POST',
        body: data,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    discountUpdate: builder.mutation({
      query: (data) => ({
        url: BILLING_API.discountUpdate,
        method: 'POST',
        body: data,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    discountDetails: builder.mutation({
      query: (data) => ({
        url: BILLING_API.discountDetails,
        method: 'POST',
        body: data,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    discountList: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.discountList,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    discountDelete: builder.mutation({
      query: (ids) => ({
        url: BILLING_API.discountDelete,
        method: 'POST',
        body: { ids },
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    //9 checkout
    estimate: builder.mutation({
      query: (data) => ({
        url: BILLING_API.estimate,
        method: 'POST',
        body: data,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    chargeEstimate: builder.mutation({
      query: (data) => ({
        url: BILLING_API.chargeEstimate,
        method: 'POST',
        body: data,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    // 10

    couponList: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.couponList,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),

    processPayment: builder.mutation({
      query: (filter) => ({
        url: BILLING_API.processPayment,
        method: 'POST',
        body: filter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
  }),
});

export const {
  useGetSubscriptionListMutation,
  useGetPlanListMutation,
  useBuySubscriptionMutation,
  useGetAddonsListMutation,
  useBuyAddonsMutation,
  useInvoiceListMutation,
  useInvoiceDetailMutation,
  useGetLowBalanceMutation,
  useAddBalanceMutation,
  useGetUsageMutation,
  useGetCompareSubscriptionChangeMutation,
  useChangeSubscriptionPlanQuantityMutation,
  useRegisterOnChargebeeMutation,
  useMarkInvoiceAsPaidMutation,
  useGetTrasactionListMutation,
  useDiscountListMutation,
  useDiscountAddMutation,
  useDiscountUpdateMutation,
  useDiscountDetailsMutation,
  useDiscountDeleteMutation,
  useEstimateMutation,
  useChargeEstimateMutation,
  useCouponListMutation,
  useProcessPaymentMutation,
} = billingApi;
