import React from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import ConversationReportTab from './components/conversation/components/conversation-report-tab';

export default function Page() {
  const { t } = useTranslate('navbar');
  const metadata = { title: `Conversation | Report - ${CONFIG.appName}` };

  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={t('CONVERSATION_REPORT')}
        breadcrumbsLink={[
          { name: t('REPORT'), href: paths.report.root, disabled: true },
          { name: t('CONVERSATION_REPORT'), href: paths.report['conversation-report'] },
        ]}
        components={<ConversationReportTab />}
      />
    </>
  );
}
