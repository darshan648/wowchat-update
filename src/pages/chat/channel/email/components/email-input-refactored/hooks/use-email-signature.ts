import { useState, useEffect } from 'react';

const SIGNATURE_STORAGE_KEY = 'email_signature_enabled';
const SIGNATURE_ID = 'email-signature-wrapper';

export function useEmailSignature(
  loginApiData: any,
  editorContent: string,
  setEditorContent: (content: string) => void,
  setValue: (field: string, value: any) => void,
  validateEmailBody: (body: string) => void,
  editorRef: any
) {
  const [signatureAdded, setSignatureAdded] = useState(false);

  const DEFAULT_SIGNATURE = `<div style="margin-top:16px;" id="${SIGNATURE_ID}"><br/><br/>-- <br/> ${loginApiData?.messageSignature ?? ''}</div>`;

  const toggleSignature = () => {
    const signature = loginApiData?.messageSignature ?? '';
    const isCurrentlyEnabled = localStorage.getItem(SIGNATURE_STORAGE_KEY) === 'true';

    if (!signature) {
      console.warn('No signature found in loginApiData.');
      return;
    }

    let updated = editorContent;

    if (isCurrentlyEnabled) {
      // Remove signature
      updated = updated.replace(signature + '<p><br/></p>', '').replace(signature, '');
      setSignatureAdded(false);
      localStorage.setItem(SIGNATURE_STORAGE_KEY, 'false');
    } else {
      // Add signature
      if (!editorContent.includes(signature)) {
        updated = updated + signature + '<p><br/></p>';
        setSignatureAdded(true);
        localStorage.setItem(SIGNATURE_STORAGE_KEY, 'true');
      }
    }

    setEditorContent(updated);
    setValue('message', updated);
    editorRef.current?.setEditorContent(updated);
    validateEmailBody(updated);
  };

  const applyInitialSignature = () => {
    const isSignatureEnabled = localStorage.getItem(SIGNATURE_STORAGE_KEY) === 'true';
    const alreadyHasSignature = editorContent.includes(SIGNATURE_ID);

    if (isSignatureEnabled && !alreadyHasSignature) {
      const updated = editorContent + DEFAULT_SIGNATURE + '<p><br/></p>';
      setEditorContent(updated);
      setValue('message', updated);
      editorRef.current?.setEditorContent(updated);
      validateEmailBody(updated);
      setSignatureAdded(true);
    }
  };

  return { toggleSignature, signatureAdded, applyInitialSignature, setSignatureAdded };
}
