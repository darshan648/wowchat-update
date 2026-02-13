import React, { useMemo, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import { alpha, IconButton } from '@mui/material';

import WhatsAppTemplates from 'src/components/tamplates/media-with-link';

import VariableSelectorCard from '../misc/variable-selector-card';

interface Component {
  type: string;
  text?: string;
  format?: string;
  example?: any;
  buttons?: { text: string; type: string; url?: string; example?: string[] }[];
}

interface Template {
  id: string;
  name: string;
  status: string;
  language: string;
  category: string;
  components: Component[];
  createdAt: string;
  updatedAt: string;
}

type Props = {
  selectedTemplate: Template;
  handleCancelTemplate: () => void;
  participants: any;
  handleTemplateVariableChange: (variable: any) => void;
  setSendDisable: (disable: boolean) => void;
};

export function extractTemplateData(template: Component[] = []) {
  const headerVariables: string[] = [];
  let bodyVariables: string[] = [];
  const buttonVariables: string[] = [];

  template.forEach((item) => {
    if (item.type === 'HEADER' && item.example?.header_text?.length > 0) {
      headerVariables.push(item.example.header_text[0]); // Ensure it's always an array
    }

    if (item.type === 'BODY' && item.example?.body_text?.length > 0) {
      bodyVariables = item.example.body_text[0];
    }

    if (item.type === 'BUTTONS' && item.buttons) {
      item.buttons.forEach((button, btnIndex) => {
        if (button?.example && button?.example?.length > 0) {
          button?.example.forEach((_, varIndex) => {
            buttonVariables.push(`Button ${btnIndex + 1} Variable ${varIndex + 1}`);
          });
        }
      });
    }
  });

  return { headerVariables, bodyVariables, buttonVariables };
}

export function SelectedTemplate({
  selectedTemplate,
  handleCancelTemplate,
  participants,
  handleTemplateVariableChange,
  setSendDisable,
}: Props) {
  const [selectedVariables, setSelectedVariables] = useState<{ [key: number]: string }>({});
  const [selectedContactValues, setSelectedContactValues] = useState<{ [key: number]: string }>({});
  const [customFieldInputs, setCustomFieldInputs] = useState<{ [key: number]: string }>({});

  const { headerVariables, bodyVariables, buttonVariables } = extractTemplateData(
    selectedTemplate?.components || []
  );

  const handleVariableChange = (index: number, event: any) => {
    const selectedKey = event.target.value;

    setSelectedVariables((prev) => ({
      ...prev,
      [index]: selectedKey,
    }));

    if (selectedKey === 'customField') {
      setSelectedContactValues((prev) => ({
        ...prev,
        [index]: '', // wait for input
      }));
    } else {
      const selectedObject = participants?.contact?.[selectedKey] || '';

      const selectedValue = selectedObject.labelName
        ? `${selectedObject.labelName} (${selectedObject.labelDescription ?? ''})`
        : selectedObject;

      setSelectedContactValues((prev) => ({
        ...prev,
        [index]: selectedValue,
      }));
      setCustomFieldInputs((prev) => ({
        ...prev,
        [index]: '',
      }));
    }
  };

  const handleCustomFieldInputChange = (index: number, value: string) => {
    setCustomFieldInputs((prev) => ({
      ...prev,
      [index]: value,
    }));

    setSelectedContactValues((prev) => ({
      ...prev,
      [index]: value,
    }));
  };

  const memoizedSelectedContactValues = useMemo(() => {
    const headerValues: string[] = [];
    const bodyValues: string[] = [];
    const buttonValues: string[] = [];

    Object.entries(selectedContactValues).forEach(([index, value]) => {
      const numIndex = Number(index);
      if (numIndex < headerVariables.length) {
        headerValues[numIndex] = value;
      } else if (numIndex < headerVariables.length + bodyVariables.length) {
        bodyValues[numIndex - headerVariables.length] = value;
      } else {
        buttonValues[numIndex - headerVariables.length - bodyVariables.length] = value;
      }
    });

    return { header: headerValues, body: bodyValues, buttons: buttonValues };
  }, [selectedContactValues, headerVariables.length, bodyVariables.length]);

  useEffect(() => {
    handleTemplateVariableChange(memoizedSelectedContactValues);
  }, [memoizedSelectedContactValues, handleTemplateVariableChange]);

  useEffect(() => {
    const totalVariableCount =
      headerVariables.length + bodyVariables.length + buttonVariables.length;

    const filledCount = Object.values(selectedContactValues).filter((v) => v?.trim()).length;

    const allFieldsFilled = filledCount === totalVariableCount;

    setSendDisable(!allFieldsFilled);
  }, [headerVariables.length, bodyVariables.length, buttonVariables.length]);

  useEffect(() => {
    const totalRequiredVariables =
      headerVariables.length + bodyVariables.length + buttonVariables.length;

    const filledValuesCount = Object.values(selectedContactValues).filter(
      (v) => v?.trim() !== ''
    ).length;

    setSendDisable(filledValuesCount !== totalRequiredVariables);
  }, [selectedContactValues, headerVariables, bodyVariables, buttonVariables]);

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: '56px',
        background: 'var(--palette-background-neutral)',
        zIndex: 999,
        pointerEvents: 'auto',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'center',
        alignItems: { xs: 'stretch', md: 'center' },
        gap: 2,
        p: 2,
        overflow: 'auto',
        height: '100%',
        '&::-webkit-scrollbar': { width: '8px' },
        '&::-webkit-scrollbar-track': {
          background: (theme) => alpha(theme.palette.grey[500], 0.16),
        },
        '&::-webkit-scrollbar-thumb': {
          background: (theme) => alpha(theme.palette.grey[500], 0.48),
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb:hover': {
          background: (theme) => alpha(theme.palette.grey[500], 0.64),
        },
      }}
    >
      {/* Close Button */}
      <IconButton
        sx={{
          position: 'absolute',
          top: { xs: 8, sm: 16 },
          right: { xs: 8, sm: 16 },
          zIndex: 1000,
          backgroundColor: (theme) => alpha(theme.palette.background.paper, 0.9),
          '&:hover': {
            backgroundColor: (theme) => theme.palette.background.paper,
          },
        }}
        onClick={handleCancelTemplate}
        size="small"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M6.4 19L5 17.6l5.6-5.6L5 6.4L6.4 5l5.6 5.6L17.6 5L19 6.4L13.4 12l5.6 5.6l-1.4 1.4l-5.6-5.6z"
          />
        </svg>
      </IconButton>

      {/* Variable Selector Section */}
      {(headerVariables?.length || bodyVariables?.length || buttonVariables?.length) > 0 && (
        <Box
          sx={{
            width: { xs: '100%', md: '50%' },
            height: { xs: 'auto', md: '100%' },
            minHeight: { xs: '200px', md: 'auto' },
            maxHeight: { xs: '50vh', md: '75%' },
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            p: { xs: 1, sm: 2 },
            alignItems: { xs: 'center', md: 'flex-start' },
            mb: 6,
            mt: { xs: 5, md: 0 },
          }}
        >
          <VariableSelectorCard
            headerVariables={headerVariables}
            bodyVariables={bodyVariables}
            buttonVariables={buttonVariables}
            participants={participants}
            selectedVariables={selectedVariables}
            handleVariableChange={handleVariableChange}
            customFieldInputs={customFieldInputs}
            handleCustomFieldInputChange={handleCustomFieldInputChange}
          />
        </Box>
      )}

      {/* Template Preview Section */}
      <Box
        sx={{
          width: { xs: '100%', md: '50%' },
          height: { xs: 'auto', md: '100%' },
          minHeight: { xs: '300px', md: 'auto' },
          maxHeight: { xs: '50vh', md: '75%' },
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          alignItems: { xs: 'center', md: 'flex-start' },
          mb: 6,
          p: { xs: 1, sm: 2 },
        }}
      >
        <Box
          sx={(theme) => ({
            width: '100%',
            height: '100%',
            flex: 1,
            backgroundColor:
              theme.palette.mode === 'dark'
                ? theme.palette.background.paper
                : theme.palette.common.white,
            color:
              theme.palette.mode === 'dark'
                ? theme.palette.common.white
                : theme.palette.text.primary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 1,
            overflow: 'auto',
            '&::-webkit-scrollbar': { width: '6px' },
            '&::-webkit-scrollbar-track': {
              background: alpha(theme.palette.grey[500], 0.16),
            },
            '&::-webkit-scrollbar-thumb': {
              background: alpha(theme.palette.grey[500], 0.48),
              borderRadius: '3px',
            },
            '&::-webkit-scrollbar-thumb:hover': {
              background: alpha(theme.palette.grey[500], 0.64),
            },
          })}
        >
          <WhatsAppTemplates
            templates={[selectedTemplate]}
            selectedVariables={selectedContactValues}
          />
        </Box>
      </Box>
    </Box>
  );
}
