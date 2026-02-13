import { useBoolean } from 'minimal-shared/hooks';
import { useRef, useState, useEffect } from 'react';

interface FileData {
  fileContent: string;
  fileName: string;
  isCustom: boolean;
}

export const useChatUtilities = () => {
  // ================= File Upload =================
  const [fileData, setFileData] = useState<FileData | null>(null);
  const fileSelectRef = useRef<HTMLInputElement>(null);

  // ============== Template Dialog ================
  const TamplateDiaLog = useBoolean();
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  const handleChangeFile = (data: FileData) => {
    TamplateDiaLog.onFalse();
    setSelectedTemplate(null);
    setFileData(data);
  };

  const handleCancelMedia = () => {
    setFileData(null);
    if (fileSelectRef.current) {
      fileSelectRef.current.value = '';
    }
  };

  const handleSelectTemplate = (template: any) => {
    setSelectedTemplate(template);
    setFileData(null);
  };

  const handleCancelTemplate = () => {
    setSelectedTemplate(null);
  };

  useEffect(() => {
    if (TamplateDiaLog.value && selectedTemplate) {
      setSelectedTemplate(null);
    }
  }, [TamplateDiaLog.value]);

  // ============ Template Variables ==============
  const [selectedVariable, setSelectedVariable] = useState<any>({});

  const handleTemplateVariableChange = (variable: any) => {
    setSelectedVariable(variable);
  };

  // ============== Return Everything =============
  return {
    // File upload
    fileData,
    setFileData,
    fileSelectRef,
    handleChangeFile,
    handleCancelMedia,

    // Template dialog
    TamplateDiaLog,
    selectedTemplate,
    setSelectedTemplate,
    handleSelectTemplate,
    handleCancelTemplate,

    // Template variables
    selectedVariable,
    handleTemplateVariableChange,
  };
};
