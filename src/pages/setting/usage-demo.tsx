import React from 'react';
import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/global-config';

import { UsageAnalytics } from 'src/components/usage-analytics';

export default function UsageDemo() {
  const metadata = { title: `Usage Analytics Demo - ${CONFIG.appName}` };

  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
      </Helmet>

      <UsageAnalytics
        onUpgrade={() => {
          // Handle upgrade action
        }}
        onBuyDID={() => {
          // Handle buy DID action
        }}
        onBuyBundle={() => {
          // Handle buy bundle action
        }}
      />
    </>
  );
}
