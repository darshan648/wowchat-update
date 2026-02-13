/**
 * Validation utilities for Reports module
 * Centralizes validation logic for filters, date ranges, and data integrity
 */

import type { DateRange, ReportCustomFilters } from '../components/shared/hooks/types';
import type { ValidationResult, ReportFilterParams, DateRangeValidation } from '../types';

// ============================================================================
// Date Utility Functions
// ============================================================================

/**
 * Check if a date is valid
 */
function isValidDate(date: Date): boolean {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

/**
 * Check if first date is after second date
 */
function isAfterDate(date1: Date, date2: Date): boolean {
  return date1.getTime() > date2.getTime();
}

/**
 * Calculate difference in days between two dates
 */
function differenceInDays(date1: Date, date2: Date): number {
  const diffTime = Math.abs(date1.getTime() - date2.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// ============================================================================
// Constants
// ============================================================================

const MAX_DATE_RANGE_DAYS = 365;
const MIN_DATE_RANGE_DAYS = 1;

// ============================================================================
// Date Range Validation
// ============================================================================

/**
 * Validates date range for report filters
 *
 * @param dateRange - Date range to validate
 * @returns Validation result with error message if invalid
 *
 * @example
 * const result = validateDateRange(dateRange);
 * if (!result.valid) {
 *   toast.error(t(result.error));
 * }
 */
export function validateDateRange(dateRange: DateRange | null): DateRangeValidation {
  // Check if date range exists
  if (!dateRange) {
    return {
      valid: false,
      error: 'DATE_RANGE_REQUIRED',
    };
  }

  // Check if dates are provided
  if (!dateRange.from || !dateRange.to) {
    return {
      valid: false,
      error: 'DATE_RANGE_INCOMPLETE',
    };
  }

  // Convert to Date objects
  const fromDate = new Date(dateRange.from);
  const toDate = new Date(dateRange.to);

  // Validate date objects
  if (!isValidDate(fromDate) || !isValidDate(toDate)) {
    return {
      valid: false,
      error: 'INVALID_DATE_FORMAT',
    };
  }

  // Check if from date is before to date
  if (isAfterDate(fromDate, toDate)) {
    return {
      valid: false,
      error: 'INVALID_DATE_RANGE',
    };
  }

  // Check minimum range
  const daysDiff = differenceInDays(toDate, fromDate);
  if (daysDiff < MIN_DATE_RANGE_DAYS) {
    return {
      valid: false,
      error: 'DATE_RANGE_TOO_SMALL',
    };
  }

  // Check maximum range
  if (daysDiff > MAX_DATE_RANGE_DAYS) {
    return {
      valid: false,
      error: 'DATE_RANGE_TOO_LARGE',
      maxDays: MAX_DATE_RANGE_DAYS,
    };
  }

  // Check if dates are in the future
  const now = new Date();
  if (isAfterDate(fromDate, now) || isAfterDate(toDate, now)) {
    return {
      valid: false,
      error: 'DATE_RANGE_IN_FUTURE',
    };
  }

  return { valid: true };
}

// ============================================================================
// Filter Validation
// ============================================================================

/**
 * Validates custom filter combinations
 * Ensures filter dependencies are respected
 */
export function validateFilterCombination(filters: ReportCustomFilters): ValidationResult {
  // Channel and channel_type are mutually exclusive
  if (filters.channel && filters.channel_type) {
    return {
      valid: false,
      error: 'INVALID_FILTER_COMBINATION_CHANNEL',
    };
  }

  // User and teams are mutually exclusive
  if (filters.user && filters.teams) {
    return {
      valid: false,
      error: 'INVALID_FILTER_COMBINATION_ASSIGNEE',
    };
  }

  // If channel is selected, teams/user should not be selected
  if (filters.channel && (filters.teams || filters.user)) {
    return {
      valid: false,
      error: 'INVALID_FILTER_COMBINATION_CHANNEL_ASSIGNEE',
    };
  }

  return { valid: true };
}

/**
 * Validates report filter parameters before API call
 */
export function validateReportParams(
  params: ReportFilterParams,
  dateRange: DateRange | null
): ValidationResult {
  // Validate date range
  const dateValidation = validateDateRange(dateRange);
  if (!dateValidation.valid) {
    return dateValidation;
  }

  // Validate groupBy if present
  if (params.groupby_type) {
    const validGroupByTypes = ['message_type', 'channel_type', 'user', 'team'];
    if (!validGroupByTypes.includes(params.groupby_type)) {
      return {
        valid: false,
        error: 'INVALID_GROUP_BY_TYPE',
      };
    }
  }

  return { valid: true };
}

// ============================================================================
// Data Validation
// ============================================================================

/**
 * Validates API response structure
 */
export function validateReportResponse<T>(
  response: any,
  requiredFields: string[] = ['data']
): ValidationResult {
  if (!response) {
    return {
      valid: false,
      error: 'EMPTY_RESPONSE',
    };
  }

  for (const field of requiredFields) {
    if (!(field in response)) {
      return {
        valid: false,
        error: `MISSING_FIELD_${field.toUpperCase()}`,
      };
    }
  }

  return { valid: true };
}

/**
 * Validates list response structure
 */
export function validateListResponse<T>(response: any): ValidationResult {
  const validation = validateReportResponse(response, ['list', 'total']);
  if (!validation.valid) {
    return validation;
  }

  if (!Array.isArray(response.list)) {
    return {
      valid: false,
      error: 'INVALID_LIST_FORMAT',
    };
  }

  if (typeof response.total !== 'number') {
    return {
      valid: false,
      error: 'INVALID_TOTAL_FORMAT',
    };
  }

  return { valid: true };
}

// ============================================================================
// Field Validation
// ============================================================================

/**
 * Validates required fields in an object
 */
export function validateRequiredFields<T extends Record<string, any>>(
  data: T,
  requiredFields: (keyof T)[]
): ValidationResult {
  const missingFields = requiredFields.filter(
    (field) => data[field] === null || data[field] === undefined || data[field] === ''
  );

  if (missingFields.length > 0) {
    return {
      valid: false,
      error: `MISSING_REQUIRED_FIELDS: ${missingFields.join(', ')}`,
    };
  }

  return { valid: true };
}

/**
 * Validates ID format (UUID or numeric)
 */
export function validateId(id: string | number | null | undefined): ValidationResult {
  if (!id) {
    return {
      valid: false,
      error: 'INVALID_ID_EMPTY',
    };
  }

  const idString = String(id);

  // Check if UUID format
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (uuidRegex.test(idString)) {
    return { valid: true };
  }

  // Check if numeric
  if (/^\d+$/.test(idString)) {
    return { valid: true };
  }

  return {
    valid: false,
    error: 'INVALID_ID_FORMAT',
  };
}

// ============================================================================
// Export Validation
// ============================================================================

/**
 * Validates export parameters
 */
export function validateExportParams(
  totalRecords: number,
  maxExportRecords: number = 10000
): ValidationResult {
  if (totalRecords === 0) {
    return {
      valid: false,
      error: 'NO_DATA_TO_EXPORT',
    };
  }

  if (totalRecords > maxExportRecords) {
    return {
      valid: false,
      error: 'EXPORT_LIMIT_EXCEEDED',
    };
  }

  return { valid: true };
}

// ============================================================================
// Composite Validators
// ============================================================================

/**
 * Validates all report prerequisites before fetching
 */
export function validateReportPrerequisites(
  dateRange: DateRange | null,
  customFilters: ReportCustomFilters
): ValidationResult {
  // Validate date range
  const dateValidation = validateDateRange(dateRange);
  if (!dateValidation.valid) {
    return dateValidation;
  }

  // Validate filter combination
  const filterValidation = validateFilterCombination(customFilters);
  if (!filterValidation.valid) {
    return filterValidation;
  }

  return { valid: true };
}

// ============================================================================
// Export All
// ============================================================================

export const validators = {
  // Date validation
  validateDateRange,

  // Filter validation
  validateFilterCombination,
  validateReportParams,

  // Data validation
  validateReportResponse,
  validateListResponse,
  validateRequiredFields,
  validateId,

  // Export validation
  validateExportParams,

  // Composite
  validateReportPrerequisites,
};
