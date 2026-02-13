export function createWhatsappTemplateTransform() {
  return function transformWhatsappTemplateData(tam: any) {
    return {
      ...tam,
      templateName: tam.name,
      channelname: tam.channel?.channelName,
    };
  };
}
