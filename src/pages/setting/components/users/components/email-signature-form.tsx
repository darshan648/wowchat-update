import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';

import { Box, Card, Button, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Editor } from 'src/components/editor';
import { Form } from 'src/components/hook-form';
import { useSettingsContext } from 'src/components/settings';

// Import your Editor component (assumed to support value + onChange)

type EmailSignatureFormProps = {
  initialValue?: any;
  onSave: (signature: string) => void;
};

type FormValues = {
  signature: string;
};

function stripInvalidImages(html: string): string {
  return html.replace(/<img[^>]*src=["']\/[^>'"]*\/["'][^>]*>/gi, '');
}

export default function EmailSignatureForm({ initialValue = '', onSave }: EmailSignatureFormProps) {
  const settings = useSettingsContext();
  const { t } = useTranslate('translation');

  const methods = useForm<FormValues>({
    defaultValues: {
      signature: stripInvalidImages(initialValue),
    },
  });

  const { control, handleSubmit } = methods;

  const [saving, setSaving] = useState(false);

  const handleSave = async (data: FormValues) => {
    setSaving(true);
    try {
      await onSave(data.signature);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* <Typography sx={{ my: 1.5 }} variant="h6">
        {t('EMAIL_SIGNATURE')}
      </Typography> */}
      <Form methods={methods} onSubmit={handleSubmit(handleSave)}>
        <Controller
          name="signature"
          control={control}
          render={({ field }) => (
            <Editor
              value={field.value}
              onChange={field.onChange}
              direction={settings.state.direction === 'ltr' ? 'left' : 'right'}
              isEmailEditor
              isSignatureEditor
            />
          )}
        />

        <Box mt={2}>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? t('SAVING') : t('SAVE_EMAIL_SIGNATURE')}
          </Button>
        </Box>
      </Form>
    </>
  );
}
