// Error handling utilities

/**
 * Retry a function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    initialDelay?: number;
    maxDelay?: number;
    onRetry?: (attempt: number, error: Error) => void;
  } = {}
): Promise<T> {
  const { maxRetries = 3, initialDelay = 1000, maxDelay = 10000, onRetry } = options;

  let lastError: Error;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxRetries) {
        const delay = Math.min(initialDelay * Math.pow(2, attempt), maxDelay);

        if (onRetry) {
          onRetry(attempt + 1, lastError);
        }

        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: any): boolean {
  return (
    error?.message?.includes('Network') ||
    error?.message?.includes('fetch') ||
    error?.code === 'ECONNREFUSED' ||
    error?.code === 'ETIMEDOUT'
  );
}

/**
 * Check if error is a timeout error
 */
export function isTimeoutError(error: any): boolean {
  return (
    error?.message?.includes('timeout') ||
    error?.code === 'ETIMEDOUT' ||
    error?.name === 'TimeoutError'
  );
}

/**
 * Check if error is an AbortError (from RTK Query or fetch)
 */
export function isAbortError(error: any): boolean {
  return (
    error?.name === 'AbortError' ||
    error?.message?.includes('abort') ||
    error?.code === 'ERR_CANCELED'
  );
}

/**
 * Get user-friendly error message
 */
export function getUserFriendlyErrorMessage(error: any): string {
  if (isAbortError(error)) {
    return ''; // Silent for abort errors
  }

  if (isNetworkError(error)) {
    return 'Network connection issue. Please check your internet connection.';
  }

  if (isTimeoutError(error)) {
    return 'Request timed out. Please try again.';
  }

  if (error?.response?.status === 401 || error?.data?.status === 401) {
    return 'Session expired. Please log in again.';
  }

  if (error?.response?.status === 403 || error?.data?.status === 403) {
    return 'You do not have permission to perform this action.';
  }

  if (error?.response?.status === 404 || error?.data?.status === 404) {
    return 'The requested resource was not found.';
  }

  if (error?.response?.status >= 500 || error?.data?.status >= 500 || error?.status >= 500) {
    return 'Server error. Please try again later.';
  }

  return error?.message || error?.data?.message || 'An unexpected error occurred.';
}

/**
 * Handle API errors with context and return user-friendly message
 */
export function handleApiError(error: any, context: string): string {
  // Don't show messages for abort errors
  if (isAbortError(error)) {
    return '';
  }

  const message = getUserFriendlyErrorMessage(error);

  // Log error for debugging
  console.error(`[${context}] API Error:`, {
    message: error?.message,
    status: error?.status || error?.response?.status || error?.data?.status,
    data: error?.data,
    error,
  });

  return message;
}

/**
 * Centralized error logging utility
 */
export function logError(error: any, context: string, metadata?: Record<string, any>): void {
  // Don't log abort errors (expected behavior)
  if (isAbortError(error)) {
    return;
  }

  const errorInfo = {
    context,
    message: error?.message,
    name: error?.name,
    status: error?.status || error?.response?.status || error?.data?.status,
    timestamp: new Date().toISOString(),
    ...metadata,
  };

  console.error(`[Error] ${context}:`, errorInfo, error);

  // TODO: Send to error tracking service (e.g., Sentry, LogRocket)
  // if (window.errorTracker) {
  //   window.errorTracker.captureException(error, { extra: errorInfo });
  // }
}

/**
 * Get channel-specific error messages
 */
export function getChannelErrorMessage(channelType: string, error: any): string {
  // Check for specific error messages from API
  if (error?.data?.message === 'Channel not found') {
    return 'Channel not found or unassigned. Please check your channel configuration.';
  }

  // Channel-specific messages
  const channelMessages: Record<string, string> = {
    WHATSAPP: 'Failed to send WhatsApp message. Please try again.',
    EMAIL: 'Failed to send email. Please try again.',
    MESSENGER: 'Failed to send Messenger message. Please try again.',
    INSTAGRAM: 'Failed to send Instagram message. Please try again.',
    SMS: 'Failed to send SMS. Please try again.',
    LINE: 'Failed to send LINE message. Please try again.',
    TELEGRAM: 'Failed to send Telegram message. Please try again.',
    LIVE_CHAT: 'Failed to send live chat message. Please try again.',
    MICROSOFTTEAMS: 'Failed to send Microsoft Teams message. Please try again.',
  };

  // Return channel-specific message or generic error
  return channelMessages[channelType] || getUserFriendlyErrorMessage(error);
}

/**
 * Error recovery strategy for media URL fetches
 */
export function handleMediaUrlError(error: any, fileName: string, fallbackUrl?: string): string {
  logError(error, 'getMediaUrl', { fileName });

  // Return fallback URL or original fileName
  return fallbackUrl || fileName;
}
