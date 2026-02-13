import { base64ToBlob, handleUpload, getBase64Info, uploadFileToGCS } from './file-upload-gsc';

type Props = {
  message?: string;
  me: any;
  recipients: any;
  fileData?: string;
  fileName: string;
  getSignedUrl: any;
  selectedTemplate: any;
  selectedVariable?: any;
  getMediaUrl?: any;
  selectedQuotedMessage?: any;
  isPrivate?: boolean;
  mentionedUserIds?: string[];
  mentionedTeamIds?: string[];
};

async function createWhatsAppPayload(template: any, getSignedUrl: any, getMediaUrl: any) {
  if (!template || !template.components) return [];
  return Promise.all(
    template.components.map(async (component: any) => {
      if (component.type.toLowerCase() === 'body') {
        return { type: 'body' };
      } else if (component.type.toLowerCase() === 'carousel') {
        return {
          type: 'carousel',
          cards: await Promise.all(
            component.cards.map(async (card: any, index: any) => ({
              card_index: index.toString(),
              components: (
                await Promise.all(
                  card.components.map(async (comp: any) => {
                    if (comp.type.toLowerCase() === 'header' && comp.format) {
                      const formatType = comp.format.toLowerCase();
                      let parameter;

                      if (formatType === 'text' && comp.text) {
                        parameter = { type: 'text', text: comp.text };
                      } else if (['image', 'video', 'document'].includes(formatType)) {
                        const mediaUrl = comp.example?.header_handle?.[0] || '';

                        const filePath = mediaUrl
                          ? await handleUpload(mediaUrl, getSignedUrl, getMediaUrl)
                          : '';
                        parameter = {
                          type: formatType,
                          image: { link: filePath || mediaUrl }, // Ensuring correct image structure
                        };
                      }

                      return {
                        type: 'header',
                        parameters: parameter ? [parameter] : [],
                      };
                    } else if (comp.type.toLowerCase() === 'body') {
                      return {
                        type: 'body',
                        parameters: [{ type: 'text', text: comp.text || '' }],
                      };
                    } else if (comp.type.toLowerCase() === 'buttons') {
                      return comp.buttons.map((button: any, btnIndex: any) => ({
                        type: 'button',
                        sub_type: button.type === 'QUICK_REPLY' ? 'quick_reply' : 'url',
                        index: btnIndex.toString(),
                        parameters:
                          button.type === 'QUICK_REPLY'
                            ? [{ type: 'payload', payload: button.text }]
                            : [{ type: 'text', text: button.url }],
                      }));
                    }
                    return null;
                  })
                )
              )
                .flat()
                .filter(Boolean), // Flatten and remove null values
            }))
          ),
        };
      }
      return null;
    })
  ).then((result) => result.filter(Boolean)); // Remove null values
}

export async function generateWhatsAppPayload(
  template: any,
  parameters: any,
  getSignedUrl: any,
  getMediaUrl: any
) {
  const components = await Promise.all(
    template.components.map(async (component: any) => {
      if (component.type.toUpperCase() === 'HEADER' && component?.format) {
        let parameter;
        const formatType = component.format.toLowerCase();

        if (formatType === 'text' && component.text && component?.example) {
          const headerText = parameters.header?.[0] || '';
          parameter = { type: 'text', text: headerText };
        } else if (['image', 'video', 'document'].includes(formatType)) {
          const mediaUrl = component.example?.header_handle?.[0] || '';

          const filePath = mediaUrl ? await handleUpload(mediaUrl, getSignedUrl, getMediaUrl) : '';
          parameter = {
            type: formatType,
            [formatType]: { link: filePath || mediaUrl }, // ✅ use computed property name
          };
        }

        return {
          type: 'header',
          parameters: parameter ? [parameter] : [],
        };
      } else if (component.type.toUpperCase() === 'BODY' && component?.example) {
        let text = component.text;
        parameters.body.forEach((param: any, index: number) => {
          text = text.replace(`{{${index + 1}}}`, param);
        });

        return {
          type: 'body',
          parameters: parameters.body.map((param: any) => ({
            type: 'text',
            text: param,
          })),
        };
      } else if (component.type.toUpperCase() === 'BUTTONS') {
        const buttonParams = [...(parameters.buttons || [])]; // clone to consume only when needed

        const buttonPayloads = component.buttons
          .map((button: any, index: number) => {
            const btnType = button.type.toUpperCase();
            let paramText = '';

            if (btnType === 'QUICK_REPLY') {
              // QUICK_REPLY doesn't need external param, use button.text
              paramText = button.text || '';
              if (!paramText) return null;

              return {
                type: 'button',
                sub_type: 'quick_reply',
                index: index.toString(),
                parameters: [
                  {
                    type: 'text',
                    text: paramText,
                  },
                ],
              };
            }

            if (btnType === 'URL') {
              return null; // no parameters expected
            }

            if (btnType === 'COPY_CODE') {
              // Use the next parameter from input if available, else fallback to example
              paramText = buttonParams.length ? buttonParams.shift() : button.example?.[0] || '';
              if (!paramText) return null;

              return {
                type: 'button',
                sub_type: 'copy_code',
                index: index.toString(),
                parameters: [
                  {
                    type: 'COUPON_CODE',
                    coupon_code: paramText,
                  },
                ],
              };
            }
            if (btnType === 'FLOW') {
              return {
                type: 'button',
                sub_type: 'flow',
                index: button.index || index.toString(),
                parameters: [
                  {
                    type: 'action',
                    action: {
                      flow_token: button.flow_token || 'unused',
                      flow_action_data: {
                        flow_id: button.flow_id || '',
                        flow_action: 'navigate',
                        navigate_screen: button.navigate_screen || '',
                      },
                    },
                  },
                ],
              };
            }

            return null;
          })
          .filter(Boolean);

        return buttonPayloads;
      } else if (component.type.toUpperCase() === 'FOOTER') {
        return {
          type: 'footer',
          parameters: component.example ? [{ type: 'text', text: component.text }] : [],
        };
      } else if (component.type.toUpperCase() === 'CAROUSEL') {
        return await createWhatsAppPayload(template, getSignedUrl, getMediaUrl);
      }

      return null;
    })
  );

  return components.flat().filter((component) => component !== null);
}

export async function initialConversation({
  message = '',
  recipients,
  me,
  fileData,
  fileName,
  getSignedUrl,
  selectedTemplate,
  selectedVariable,
  getMediaUrl,
  selectedQuotedMessage,
  isPrivate,
  mentionedUserIds,
  mentionedTeamIds,
}: Props) {
  if (!recipients || !me) return { messageData: null };

  let messageData;

  if (selectedTemplate) {
    const components = await generateWhatsAppPayload(
      selectedTemplate,
      selectedVariable,
      getSignedUrl,
      getMediaUrl
    );

    // console.log('🚀 ~generateWhatsAppPayload  components:', JSON.stringify(components, null, 2));
    messageData = {
      conversationId: recipients.id,
      senderId: me.id,
      userId: me.id,
      messageType: 'OUTBOUND',
      type: 'template',
      templateName: selectedTemplate?.name,
      languageCode: selectedTemplate?.language,
      components,
    };
  } else {
    if (fileData) {
      const { mimeType } = getBase64Info(fileData);
      const blob = base64ToBlob(fileData);
      if (!blob) throw new Error('Failed to convert base64 to Blob');

      const file = new File([blob], fileName, { type: mimeType });

      const data = await getSignedUrl({ fileName });

      await uploadFileToGCS(file, data?.data?.url, data?.data?.mimeType);

      const mediaType = mimeType.split('/')[0] || 'document';

      const mediaTypes = [
        { type: 'image', extensions: ['png', 'jpg', 'jpeg', 'gif', 'bmp'] },
        { type: 'audio', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'flac'] },
        { type: 'video', extensions: ['mp4', 'webm', 'ogg'] },
        {
          type: 'document',
          extensions: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'],
        },
      ];
      const updatedMediaType =
        mediaTypes.find(({ type }) => type === mediaType)?.type || 'document';

      messageData = {
        caption: message,
        conversationId: recipients.id,
        senderId: me.id,
        userId: me.id,
        messageType: 'OUTBOUND',
        type: updatedMediaType,
        link: data?.data?.filePath,
        filename: fileName,
        ...(selectedQuotedMessage && { quotedId: selectedQuotedMessage.id }),
        ...(isPrivate && {
          type: 'PRIVATE',
          isPrivate,
          mentionedUserIds,
          mentionedTeamIds,
        }),
      };
    } else {
      messageData = {
        text: message,
        conversationId: recipients.id,
        senderId: me.id,
        userId: me.id,
        messageType: 'OUTBOUND',
        filename: '',
        type: 'text',
        ...(selectedQuotedMessage && { quotedId: selectedQuotedMessage.id }),
        ...(selectedQuotedMessage && { quotedId: selectedQuotedMessage.id }),
        ...(isPrivate && {
          type: 'PRIVATE',
          isPrivate,
          mentionedUserIds,
          mentionedTeamIds,
        }),
      };
    }
  }

  return { messageData };
}
