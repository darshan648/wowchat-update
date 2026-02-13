/**
 * Centralized error handling for Reports module
 * Provides consistent error messages, logging, and user feedback
 */

import { toast } from 'sonner';

import type { ReportError, ErrorMessageMap } from '../types';

// ============================================================================
// Error Message Maps
// ============================================================================

/**
 * Default error messages for common scenarios
 */
const DEFAULT_ERROR_MAP: ErrorMessageMap = {
  // Network errors
  'Network Error': 'NETWORK_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',

  // Authentication errors
  Unauthorized: 'UNAUTHORIZED',
  Forbidden: 'FORBIDDEN',

  // Data errors
  'Not Found': 'DATA_NOT_FOUND',
  'No data found': 'NO_DATA_FOUND',

  // Validation errors
  'Validation failed': 'VALIDATION_ERROR',
  'Invalid parameters': 'INVALID_PARAMETERS',

  // Server errors
  'Internal Server Error': 'SERVER_ERROR',
  'Service Unavailable': 'SERVICE_UNAVAILABLE',

  // Timeout errors
  'Request timeout': 'REQUEST_TIMEOUT',
  'Gateway Timeout': 'GATEWAY_TIMEOUT',
};

/**
 * Module-specific error messages
 */
const MODULE_ERROR_MAPS: Record<string, ErrorMessageMap> = {
  'call-logs': {
    'CDR sync already in progress for tenant.': 'CALL_SYNC_ALREADY_IN_PROGRESS',
    'No recording available': 'NO_RECORDING_FOUND',
    'Recording not found': 'NO_RECORDING_FOUND',
  },

  conversation: {
    'Conversation not found': 'CONVERSATION_NOT_FOUND',
  },

  message: {
    'Message report unavailable': 'MESSAGE_REPORT_UNAVAILABLE',
  },
};

// ============================================================================
// Error Handler Class
// ============================================================================

export class ReportErrorHandler {
  private moduleName: string;
  private customErrorMap: ErrorMessageMap;
  private t: (key: string) => string;

  constructor(
    moduleName: string,
    t: (key: string) => string,
    customErrorMap: ErrorMessageMap = {}
  ) {
    this.moduleName = moduleName;
    this.t = t;
    this.customErrorMap = customErrorMap;
  }

  /**
   * Gets the appropriate error message key
   */
  private getErrorMessageKey(error: ReportError): string {
    const errorMessage = error.data?.message || error.error || 'Unknown error';

    // Check custom error map first
    if (this.customErrorMap[errorMessage]) {
      return this.customErrorMap[errorMessage];
    }

    // Check module-specific error map
    const moduleMap = MODULE_ERROR_MAPS[this.moduleName];
    if (moduleMap && moduleMap[errorMessage]) {
      return moduleMap[errorMessage];
    }

    // Check default error map
    if (DEFAULT_ERROR_MAP[errorMessage]) {
      return DEFAULT_ERROR_MAP[errorMessage];
    }

    // Check by status code
    if (error.status) {
      switch (error.status) {
        case 400:
          return 'BAD_REQUEST';
        case 401:
          return 'UNAUTHORIZED';
        case 403:
          return 'FORBIDDEN';
        case 404:
          return 'NOT_FOUND';
        case 408:
          return 'REQUEST_TIMEOUT';
        case 500:
          return 'SERVER_ERROR';
        case 502:
          return 'BAD_GATEWAY';
        case 503:
          return 'SERVICE_UNAVAILABLE';
        case 504:
          return 'GATEWAY_TIMEOUT';
        default:
          return `${this.moduleName.toUpperCase()}_ERROR`;
      }
    }

    // Fallback to module-specific error
    return `${this.moduleName.toUpperCase()}_ERROR`;
  }

  /**
   * Handles error with toast notification
   */
  public handleError(error: ReportError, context?: string): void {
    const errorKey = this.getErrorMessageKey(error);
    const errorMessage = this.t(errorKey);

    // Show toast
    toast.error(errorMessage);

    // Log error for debugging
    this.logError(error, context);
  }

  /**
   * Handles error with custom message
   */
  public handleErrorWithMessage(error: ReportError, message: string, context?: string): void {
    toast.error(message);
    this.logError(error, context);
  }

  /**
   * Logs error to console (can be extended to send to monitoring service)
   */
  private logError(error: ReportError, context?: string): void {
    const logData = {
      module: 'reports',
      submodule: this.moduleName,
      context,
      error: {
        message: error.data?.message || error.error,
        status: error.status,
        data: error.data,
      },
      timestamp: new Date().toISOString(),
    };

    console.error(`[Reports/${this.moduleName}] Error:`, logData);

    // TODO: Send to monitoring service (e.g., Sentry, LogRocket)
    // if (window.Sentry) {
    //   window.Sentry.captureException(error, { extra: logData });
    // }
  }

  /**
   * Handles success with toast notification
   */
  public handleSuccess(messageKey: string): void {
    const message = this.t(messageKey);
    toast.success(message);
  }
}

// ============================================================================
// Convenience Functions
// ============================================================================

/**
 * Creates an error handler for a specific module
 */
export function createErrorHandler(
  moduleName: string,
  t: (key: string) => string,
  customErrorMap?: ErrorMessageMap
): ReportErrorHandler {
  return new ReportErrorHandler(moduleName, t, customErrorMap);
}

/**
 * Quick error handler for simple cases
 */
export function handleReportError(
  error: ReportError,
  moduleName: string,
  t: (key: string) => string,
  context?: string
): void {
  const handler = new ReportErrorHandler(moduleName, t);
  handler.handleError(error, context);
}

/**
 * Handles fetch errors specifically
 */
export function handleFetchError(
  error: ReportError,
  moduleName: string,
  t: (key: string) => string
): void {
  handleReportError(error, moduleName, t, 'fetch');
}

/**
 * Handles export errors specifically
 */
export function handleExportError(
  error: ReportError,
  moduleName: string,
  t: (key: string) => string
): void {
  handleReportError(error, moduleName, t, 'export');
}

/**
 * Handles sync errors specifically (for call logs)
 */
export function handleSyncError(
  error: ReportError,
  moduleName: string,
  t: (key: string) => string
): void {
  handleReportError(error, moduleName, t, 'sync');
}

// ============================================================================
// Success Handlers
// ============================================================================

/**
 * Handles export success
 */
export function handleExportSuccess(moduleName: string, t: (key: string) => string): void {
  const handler = new ReportErrorHandler(moduleName, t);
  handler.handleSuccess(`${moduleName.toUpperCase()}_EXPORT_SUCCESS`);
}

/**
 * Handles sync success
 */
export function handleSyncSuccess(moduleName: string, t: (key: string) => string): void {
  const handler = new ReportErrorHandler(moduleName, t);
  handler.handleSuccess(`${moduleName.toUpperCase()}_SYNC_SUCCESS`);
}

/**
 * Handles fetch success (optional, for consistency)
 */
export function handleFetchSuccess(moduleName: string, t: (key: string) => string): void {
  const handler = new ReportErrorHandler(moduleName, t);
  handler.handleSuccess(`${moduleName.toUpperCase()}_FETCH_SUCCESS`);
}

// ============================================================================
// Error Boundary Support
// ============================================================================

/**
 * Formats error for error boundary display
 */
export function formatErrorForDisplay(error: ReportError): {
  title: string;
  message: string;
  details?: string;
} {
  return {
    title: 'An error occurred',
    message: error.data?.message || error.error || 'Something went wrong',
    details: error.status ? `Status: ${error.status}` : undefined,
  };
}

/**
 * Checks if error is recoverable
 */
export function isRecoverableError(error: ReportError): boolean {
  const recoverableStatuses = [408, 429, 502, 503, 504];
  return error.status ? recoverableStatuses.includes(error.status) : false;
}

// ============================================================================
// Export All
// ============================================================================

export const errorHandlers = {
  createErrorHandler,
  handleReportError,
  handleFetchError,
  handleExportError,
  handleSyncError,
  handleExportSuccess,
  handleSyncSuccess,
  handleFetchSuccess,
  formatErrorForDisplay,
  isRecoverableError,
};
