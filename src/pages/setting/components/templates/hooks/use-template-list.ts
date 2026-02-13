import { useMemo, useState } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import { _templateList } from 'src/utils/constants';

import { useTranslate } from 'src/locales';

import { useTableConfig } from 'src/components/table';
import { getTemplateColumns } from 'src/components/table/table-columns';

// ----------------------------------------------------------------------

const defaultTemplate = {
  id: '',
  templateName: '',
  templateMsg: '',
};

export function useTemplateList() {
  const { t } = useTranslate('translation');

  /* -------------------- COLUMNS -------------------- */
  const allTableColumns = useMemo(() => getTemplateColumns(t), [t]);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'TEMPLATE',
    fields: ['templateName', 'templateMsg'],
    defaultSort: 'templateName',
  });

  /* -------------------- UI STATE -------------------- */
  const [selectedTemplate, setSelectedTemplate] = useState<any>(undefined);
  const createTemplateDialog = useBoolean();

  /* -------------------- HANDLERS -------------------- */
  const handleEditContact = (id: string) => {
    const findSelectedTemplate = _templateList?.find((tam) => tam.id === id) ?? undefined;
    setSelectedTemplate(findSelectedTemplate);
    createTemplateDialog.onTrue();
    return '';
  };

  const handleNewButtonClick = () => {
    createTemplateDialog.onTrue();
    setSelectedTemplate(defaultTemplate);
  };

  return {
    tableConfig,
    allTableColumns,
    data: _templateList,
    selectedTemplate,
    createTemplateDialog,
    handlers: {
      handleEditContact,
      handleNewButtonClick,
    },
    t,
  };
}
