import { PromptTemplate } from '@langchain/core/prompts';

import { buildConversationHistory } from 'src/utils/conversationFormatter';

// import { VITE_GEMINI_MODEL, VITE_GEMINI_API_KEY } from 'src/config';
import { replyPrompt, transformPrompt, getModeInstruction } from 'src/components/mention-input';

// --------------------
// Type Definitions
// --------------------

export interface ConversationMessage {
  sender: 'user' | 'agent';
  text: string;
}

export interface GenerateAIReplyParams {
  type: 'reply' | 'transform';
  summary?: string | null;
  conversationHistory?: any;
  latestMessage: string; // for reply OR the text to transform
  mode?: 'polish' | 'formalize' | 'elaborate' | 'shorten' | 'helpMeWrite';
  signal?: AbortSignal;
  isEmailChannel?: boolean;
}

function formatHistory(historyArr: ConversationMessage[]): string {
  return historyArr
    .map((msg) => `${msg.sender === 'user' ? 'Customer' : 'Agent'}:\n${msg.text}`)
    .join('\n\n');
}

export const generateAIReply = async ({
  type,
  summary,
  conversationHistory,
  latestMessage,
  mode = 'helpMeWrite',
  signal,
  isEmailChannel = false,
}: GenerateAIReplyParams): Promise<string> => {
  let finalPrompt = '';

  // ---------------------------------------
  // CASE 1: Chat Reply Generation
  // ---------------------------------------
  if (type === 'reply') {
    const safeSummary = summary || 'No summary available.';
    const safeLatest = latestMessage || 'Please draft the best possible next reply.';

    const updatedHistory = buildConversationHistory(conversationHistory || [], isEmailChannel);
    const formattedHistory = formatHistory(updatedHistory);

    const template = new PromptTemplate({
      template: replyPrompt,
      inputVariables: ['summary', 'history', 'latest', 'modeInstruction'],
    });

    finalPrompt = await template.format({
      summary: safeSummary,
      history: formattedHistory,
      latest: safeLatest,
      modeInstruction: getModeInstruction(mode),
    });
  }

  // ---------------------------------------
  // CASE 2: Pure Transformation
  // ---------------------------------------
  if (type === 'transform') {
    const template = new PromptTemplate({
      template: transformPrompt,
      inputVariables: ['text', 'modeInstruction'],
    });

    finalPrompt = await template.format({
      text: latestMessage,
      modeInstruction: getModeInstruction(mode),
    });
  }

  return finalPrompt;
  // ---------------------------------------
  // GEMINI API REQUEST
  // ---------------------------------------
  // const response = await fetch(
  //   `https://generativelanguage.googleapis.com/v1beta/models/${VITE_GEMINI_MODEL}:generateContent?key=${VITE_GEMINI_API_KEY}`,
  //   {
  //     method: 'POST',
  //     signal,
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify({ contents: [{ parts: [{ text: finalPrompt }] }] }),
  //   }
  // );

  // if (!response.ok) {
  //   throw new Error('Gemini API Error');
  // }

  // const json = await response.json();

  // const text = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  // return text.trim();
};
