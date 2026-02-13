export function createLabelTransform() {
  return function transformLabelData(item: any) {
    return {
      ...item,
    };
  };
}

export function createWebhookTransform() {
  return function transformWebhookData(item: any) {
    return {
      ...item,
    };
  };
}

export function createDidTransform() {
  return function transformDidData(item: any) {
    return {
      ...item,
      team: item.team?.name || '',
    };
  };
}
