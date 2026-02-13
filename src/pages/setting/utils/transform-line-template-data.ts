export function createLineTemplateTransform(t: any) {
  return function transformLineTemplateData(template: any) {
    return {
      templateName: template?.components?.template?.title ?? template?.name,
      templateType:
        template?.components?.type === 'video'
          ? t('VIDEO_TEMPLATE')
          : template?.components?.type === 'template'
            ? t('CAROUSEL_TEMPLATE')
            : (t('IMAGE_TEMPLATE') ?? ''),
      ...template,
    };
  };
}
