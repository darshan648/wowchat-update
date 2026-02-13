import { useRef, useEffect } from 'react';

import { Box } from '@mui/material';

type Props = {
  body?: string; // raw email HTML or plain text
  isHtml?: boolean;
};

// Escape plain text for safe rendering inside <pre>
const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default function EmailRenderer({ body = '', isHtml }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const htmlDetected = isHtml ?? /<\/?[a-z][\s\S]*>/i.test(body);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentDocument) return;

    const doc = iframe.contentDocument;
    doc.open();

    if (htmlDetected) {
      const hasHtmlTag = /<html[\s>]/i.test(body);
      const finalHtml = hasHtmlTag
        ? body
        : `<!DOCTYPE html>
          <html>
            <head>
              <meta charset="UTF-8" />
              <style>
                body {
                  margin: 0;
                  padding: 16px;
                  font-family: sans-serif;
                }
              </style>
            </head>
            <body>${body}</body>
          </html>`;
      doc.write(finalHtml);
    } else {
      const safeText = escapeHtml(body);
      doc.write(`<!DOCTYPE html>
        <html>
          <head>
            <meta charset="UTF-8" />
            <style>
            html, body {
                margin: 0;
                padding: 16px;
                font-family: sans-serif;
               overflow: auto;
              height: 100%;
              }
              pre {
                white-space: pre-wrap;
                word-break: break-word;
                font-family: monospace;
                font-size: 14px;
              border-radius: 4px;
              box-sizing: border-box;
                max-width: 100%;
              }
            </style>
          </head>
          <body>
          <pre>${safeText}</pre>
          </body>
      </html>`);
    }

    doc.close();

    // Delay resizing to allow content to render
    setTimeout(() => {
      if (iframe && iframe.contentWindow && iframe.contentWindow.document.body) {
        const contentHeight = iframe.contentWindow.document.body.scrollHeight;
        // const maxHeight = 400; // Removed limit for full view
        iframe.style.height = `${contentHeight + 20}px`; // Add buffer
      }
    }, 100);
  }, [body, htmlDetected]);

  if (!body) {
    return <Box sx={{ p: 2, color: 'text.secondary' }}>No content</Box>;
  }

  return (
    <Box sx={{ width: '100%', overflow: 'hidden' }}>
      <iframe
        ref={iframeRef}
        title="email-renderer"
        style={{
          width: '100%',
          overflowX: 'hidden',
          border: 'none',
          display: 'block',
          backgroundColor: 'transparent', // Allow parent bg to show if possible, though doc.write usually sets white
        }}
        sandbox="allow-same-origin allow-popups allow-forms"
      />
    </Box>
  );
}
