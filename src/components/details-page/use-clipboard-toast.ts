import { toast } from 'sonner';

export function useClipboardToast(t: (key: string) => string) {
  return {
    copy: async (value: string, successKey: string) => {
      try {
        await navigator.clipboard.writeText(value);
        toast.success(t(successKey));
      } catch {
        toast.error('Failed to copy');
      }
    },
  };
}
