import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { CustomFieldsListView } from './components/custom-fields-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Custom Fields | Setting- ${CONFIG.appName}` };

export default function Page() {
  const { t } = useTranslate('navbar');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('CUSTOM_FIELDS')}`}
        breadcrumbsLink={[{ name: `${t('CUSTOM_FIELDS')}`, href: paths.form.root }]}
        components={<CustomFieldsListView />}
      />
    </>
  );
}
