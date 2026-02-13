import { chatApi } from '../chatApi';

const REPORT_API = {
  messageReport: 'api/messages/report',
  convsersationReport: 'api/conversations/report',
  convsersationReportList: 'api/conversations/report/list',
};

export const reportApi = chatApi.injectEndpoints({
  endpoints: (builder) => ({
    messageReport: builder.mutation({
      query: (messageFilter) => ({
        url: REPORT_API.messageReport,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    convsersationReport: builder.mutation({
      query: (messageFilter) => ({
        url: REPORT_API.convsersationReport,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
    convsersationReportList: builder.mutation({
      query: (messageFilter) => ({
        url: REPORT_API.convsersationReportList,
        method: 'POST',
        body: messageFilter,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
    }),
  }),
});

export const {
  useMessageReportMutation,
  useConvsersationReportMutation,
  useConvsersationReportListMutation,
} = reportApi;
