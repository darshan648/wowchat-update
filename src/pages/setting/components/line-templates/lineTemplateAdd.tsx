import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import AddTemplateForm from './components/forms/lineTemplate-add-form';

// ----------------------------------------------------------------------

const metadata = { title: `Line Template - ${CONFIG.appName}` };

export default function LineTemplateAdd() {
  const { t } = useTranslate('translation');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('LINE_TEMPLATE_ADD')}`}
        breadcrumbsLink={[{ name: `${t('LINE_TEMPLATE')}`, href: paths.setting.lineTemplate.list }]}
        backHref={paths.setting.lineTemplate.list}
        components={<AddTemplateForm />}
      />
    </>
  );
}
