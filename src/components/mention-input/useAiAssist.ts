import { toast } from 'sonner';
// useAiAssist.ts
import { useRef, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useGenerateResponseMutation } from 'src/pages/chat/slice/chatApi';

import { generateAIReply } from 'src/components/mention-input/aiAssist';

export function useAiAssist() {
  const { t } = useTranslate('translation');
  const [generateResponse, { isLoading }] = useGenerateResponseMutation();

  // store mutation promise reference
  const requestRef = useRef<any>(null);

  // cancel function
  const cancelAIRequest = useCallback(() => {
    if (requestRef.current?.abort) {
      requestRef.current.abort(); // RTK Query abort
      requestRef.current = null;
    }
  }, []);

  async function runAiAssist(params: any) {
    // Cancel previous request if running
    cancelAIRequest();

    try {
      // Build prompt using your existing logic
      const prompt = await generateAIReply(params);

      // Trigger RTK mutation and store reference
      const req = generateResponse(prompt);
      requestRef.current = req;

      // Await result
      const result = await req.unwrap();

      return result || '';
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        console.log('AI Assist request aborted');
        return '';
      }

      console.error('AI Assist Error:', err);
      toast.error(t('USAGE_LIMIT_REACHED'));
      return '';
    } finally {
      requestRef.current = null;
    }
  }

  return { runAiAssist, cancelAIRequest, loading: isLoading };
}
