import type { TFunction } from 'i18next';

/**
 * Normalize options to consistent format
 * Handles both string arrays and object arrays
 */
export interface NormalizedOption {
  label: string;
  value: string | number;
}

export const normalizeOptions = (
  options: (string | number | NormalizedOption)[],
  t: TFunction
): NormalizedOption[] => {
  if (!Array.isArray(options)) {
    return [];
  }

  return options
    .filter((opt) => opt !== null && opt !== undefined)
    .map((opt) => {
      // Already an object with label and value
      if (typeof opt === 'object' && 'label' in opt && 'value' in opt) {
        return {
          label: t(String(opt.label)),
          value: opt.value,
        };
      }
      // String or number - use as both label and value
      return {
        label: t(String(opt)),
        value: opt,
      };
    });
};
