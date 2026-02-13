import type { LabelColor } from 'src/components/label/types';

// Global color mapping for all status types
export const statusColors: Record<string, LabelColor> = {
  active: 'success',
  completed: 'success',
  approved: 'success',
  answered: 'success',
  paid: 'success',
  read: 'success',

  pending: 'warning',
  'in progress': 'warning',
  delivered: 'warning',

  banned: 'error',
  inactive: 'error',
  rejected: 'error',
  failed: 'error',
  open: 'error',
  payment_due: 'error',
  close: 'error',

  'on hold': 'info',
  sent: 'info',
};

// Priority color mapping
export const priorityColors: Record<string, LabelColor> = {
  normal: 'success',
  low: 'warning',
  high: 'error',
  urgent: 'error',
};
