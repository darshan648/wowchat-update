export interface Attachment {
  fileName?: string;
  url?: string;
}

type ContentType = 'text' | 'image' | 'video' | 'audio' | 'file' | 'document';
type MessageType = 'INBOUND' | 'OUTBOUND';

export interface MessageRecord {
  messageType: MessageType;
  text?: string;
  contentType: ContentType;
  attachments?: Attachment[];

  // Email fields
  emailType?: MessageType;
  body?: string;
  subject?: string;
  senderEmail?: string;
}

interface ConversationEntry {
  sender: 'user' | 'agent';
  text: string;
}

export function buildConversationHistory(
  messages: MessageRecord[] = [],
  isEmailChannel: boolean = false
): ConversationEntry[] {
  return messages.map((msg) => {
    const messageType = isEmailChannel ? msg.emailType : msg.messageType;
    const sender: 'user' | 'agent' = messageType === 'INBOUND' ? 'user' : 'agent';

    let text = '';

    if (isEmailChannel) {
      const cleanBody = extractTextFromHtml(msg.body || '');

      text = `
Subject: ${msg.subject || '(no subject)'}
From: ${msg.senderEmail || 'unknown'}

${cleanBody}
      `.trim();
    } else if (msg.contentType === 'text') {
      text = msg.text?.trim() ?? '';
    } else if (msg.attachments?.length) {
      const file = msg.attachments[0];
      text = `[${msg.contentType.toUpperCase()} sent: ${file.fileName ?? file.url ?? 'file'}]`;
    } else {
      text = '[Unsupported message type]';
    }

    return { sender, text };
  });
}

function extractTextFromHtml(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  return doc.body.textContent || '';
}
