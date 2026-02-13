import type { GenerateAIReplyParams } from 'src/components/mention-input/aiAssist';

export const menuList = {
  polish: { name: 'polish', label: 'POLISH', icon: 'mdi:magic' },
  formalize: { name: 'formalize', label: 'FORMALIZE', icon: 'solar:suitcase-linear' },
  elaborate: { name: 'elaborate', label: 'ELABORATE', icon: 'gg:arrows-shrink-v' },
  shorten: { name: 'shorten', label: 'SHORTEN', icon: 'tdesign:shrink-vertical' },
  divider: { name: 'divider', label: 'divider', icon: '' },
  helpMeWrite: { name: 'helpMeWrite', label: 'HELP_ME_WRITE', icon: 'proicons:pencil-sparkle' },
} as const;

export function getModeInstruction(mode: GenerateAIReplyParams['mode']): string {
  switch (mode) {
    case 'polish':
      return 'Improve clarity and smoothness without changing the meaning or adding new information.';
    case 'formalize':
      return 'Rewrite in a more formal and professional tone without changing the meaning.';
    case 'elaborate':
      return 'Expand slightly while keeping the original meaning and without adding new facts.';
    case 'shorten':
      return 'Shorten while preserving all key meaning and not removing essential information.';
    case 'helpMeWrite':
    default:
      return 'Draft the best possible reply for the agent to send to the customer based on the context.';
  }
}

// ---------------------------------------------------
// PROMPT A — Reply Generation / AI Assist / Generate
// ---------------------------------------------------

export const replyPrompt = `
You are an AI customer support assistant.

STRICT RULES:
- Use a polite, helpful, empathetic tone.
- Markdown IS allowed.
- Emojis ARE allowed.
- For bold text use a single asterisk: *text*
- For italic text use a single underscore: _text_
- For strikethrough use a single tilde: ~text~
- Do not use numbered lists.
- Do not invent information.
- Do not answer using knowledge outside the provided summary or history.
- If the user's message is not covered by the summary or history, politely say you do not have enough context and ask for clarification.

Conversation Summary:
{summary}

Recent Conversation:
{history}

Agent Instruction:
{latest}

Rewrite mode:
{modeInstruction}

Draft the best possible reply based on the rewrite mode.
`;

// ---------------------------------------------------
// PROMPT B — Pure Message Transformation
// ---------------------------------------------------

export const transformPrompt = `
You are a text rewriting assistant.

Your task is to transform ONLY the given message using the rewrite mode.

RULES:
- Markdown IS allowed.
- Emojis ARE allowed.
- For bold text use a single asterisk: *text*
- For italic text use a single underscore: _text_
- For strikethrough use a single tilde: ~text~
- Do NOT add new information.
- Do NOT invent details.
- Do NOT reply as an agent.
- Do NOT follow customer support tone rules.
- Preserve the meaning.
- Only rewrite the provided text.

Message:
{text}

Rewrite mode:
{modeInstruction}

Provide ONLY the rewritten message, nothing else.
`;
