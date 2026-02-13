export function createWebhookTransform() {
  return function transformWebhookData(item: any) {
    return {
      ...item,
    };
  };
}
