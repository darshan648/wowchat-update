/**
 * Calculates the number of days until a subscription renewal date.
 *
 * @param endDate - Subscription end date (ISO string or Date)
 * @returns Number of days until renewal (0 if expired)
 *
 * @example
 * ```typescript
 * const days = calculateDaysUntilRenewal('2026-02-15');
 * // Returns: 27 (if today is 2026-01-19)
 * ```
 */
export function calculateDaysUntilRenewal(endDate: string | Date): number {
  if (!endDate) return 0;

  try {
    const end = new Date(endDate);
    const today = new Date();

    // Reset time to start of day for accurate day calculation
    end.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return Math.max(0, diffDays);
  } catch (error) {
    console.error('Error calculating days until renewal:', error);
    return 0;
  }
}

/**
 * Calculates the progress percentage of a billing cycle.
 *
 * @param startDate - Billing cycle start date
 * @param endDate - Billing cycle end date
 * @returns Progress percentage (0-100)
 *
 * @example
 * ```typescript
 * const progress = calculateProgressPercentage('2026-01-01', '2026-01-31');
 * // Returns: 61 (if today is 2026-01-19)
 * ```
 */
export function calculateProgressPercentage(
  startDate: string | Date,
  endDate: string | Date
): number {
  if (!startDate || !endDate) return 0;

  try {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();

    const totalDuration = end.getTime() - start.getTime();
    const elapsedDuration = today.getTime() - start.getTime();

    if (totalDuration <= 0) return 0;

    const percentage = (elapsedDuration / totalDuration) * 100;

    return Math.min(100, Math.max(0, Math.round(percentage)));
  } catch (error) {
    console.error('Error calculating progress percentage:', error);
    return 0;
  }
}

/**
 * Formats a billing date according to locale preferences.
 *
 * @param date - Date to format
 * @param locale - Locale code (default: 'en-US')
 * @param options - Intl.DateTimeFormat options
 * @returns Formatted date string
 *
 * @example
 * ```typescript
 * const formatted = formatBillingDate('2026-01-19', 'en-US');
 * // Returns: "Jan 19, 2026"
 * ```
 */
export function formatBillingDate(
  date: string | Date,
  locale: string = 'en-US',
  options?: Intl.DateTimeFormatOptions
): string {
  if (!date) return '';

  try {
    const dateObj = new Date(date);

    const defaultOptions: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...options,
    };

    return new Intl.DateTimeFormat(locale, defaultOptions).format(dateObj);
  } catch (error) {
    console.error('Error formatting billing date:', error);
    return String(date);
  }
}

/**
 * Formats a date range for billing periods.
 *
 * @param startDate - Period start date
 * @param endDate - Period end date
 * @param locale - Locale code
 * @returns Formatted date range string
 *
 * @example
 * ```typescript
 * const range = formatDateRange('2026-01-01', '2026-01-31');
 * // Returns: "Jan 1 - Jan 31, 2026"
 * ```
 */
export function formatDateRange(
  startDate: string | Date,
  endDate: string | Date,
  locale: string = 'en-US'
): string {
  if (!startDate || !endDate) return '';

  try {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const sameYear = start.getFullYear() === end.getFullYear();
    const sameMonth = sameYear && start.getMonth() === end.getMonth();

    if (sameMonth) {
      // Same month: "Jan 1 - 31, 2026"
      const monthYear = new Intl.DateTimeFormat(locale, {
        month: 'short',
        year: 'numeric',
      }).format(end);
      return `${start.getDate()} - ${end.getDate()} ${monthYear}`;
    } else if (sameYear) {
      // Same year: "Jan 1 - Feb 15, 2026"
      const startStr = new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
      }).format(start);
      const endStr = new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(end);
      return `${startStr} - ${endStr}`;
    } else {
      // Different years: "Dec 15, 2025 - Jan 31, 2026"
      const startStr = formatBillingDate(start, locale);
      const endStr = formatBillingDate(end, locale);
      return `${startStr} - ${endStr}`;
    }
  } catch (error) {
    console.error('Error formatting date range:', error);
    return '';
  }
}

/**
 * Formats currency amount with proper symbol and formatting.
 *
 * @param amount - Amount in smallest currency unit (paise/halalas)
 * @param currency - Currency code (e.g., 'SAR', 'USD')
 * @param locale - Locale code
 * @returns Formatted currency string
 *
 * @example
 * ```typescript
 * const formatted = formatCurrency(50000, 'SAR');
 * // Returns: "SAR 500.00"
 * ```
 */
export function formatCurrency(
  amount: number,
  currency: string = 'SAR',
  locale: string = 'en-US'
): string {
  if (typeof amount !== 'number' || isNaN(amount)) return '0.00';

  try {
    // Convert from smallest unit to major unit
    const majorAmount = amount / 100;

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(majorAmount);
  } catch (error) {
    console.error('Error formatting currency:', error);
    // Fallback to basic formatting
    const majorAmount = (amount / 100).toFixed(2);
    return `${currency} ${majorAmount}`;
  }
}

/**
 * Calculates and formats the remaining time until renewal.
 *
 * @param endDate - Renewal date
 * @param t - Translation function
 * @returns Formatted remaining time string
 *
 * @example
 * ```typescript
 * const remaining = formatRemainingTime('2026-02-15', t);
 * // Returns: "27 days remaining"
 * ```
 */
export function formatRemainingTime(
  endDate: string | Date,
  t: (key: string, options?: any) => string
): string {
  const days = calculateDaysUntilRenewal(endDate);

  if (days === 0) {
    return t('EXPIRED');
  } else if (days === 1) {
    return t('ONE_DAY_REMAINING');
  } else if (days < 30) {
    return t('DAYS_REMAINING', { count: days });
  } else {
    const months = Math.floor(days / 30);
    if (months === 1) {
      return t('ONE_MONTH_REMAINING');
    }
    return t('MONTHS_REMAINING', { count: months });
  }
}

/**
 * Formats period unit for display.
 *
 * @param periodUnit - Period unit ('month', 'year', etc.)
 * @param t - Translation function
 * @returns Formatted period string
 */
export function formatPeriodUnit(periodUnit: string, t: (key: string) => string): string {
  const unitMap: Record<string, string> = {
    month: 'MONTHLY',
    year: 'YEARLY',
    week: 'WEEKLY',
    day: 'DAILY',
  };

  const key = unitMap[periodUnit?.toLowerCase()] || 'MONTHLY';
  return t(key);
}
