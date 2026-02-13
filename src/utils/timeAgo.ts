export const timeAgo = (createdAt: string, t: (key: string, options?: Record<string, any>) => string) => {
  const now = new Date();
  const createdDate = new Date(createdAt);
  let secondsAgo = Math.floor((now.getTime() - createdDate.getTime()) / 1000);

  // Prevent negative values
  if (secondsAgo < 0) secondsAgo = 0;

  if (secondsAgo < 60) return t('SECONDS_AGO', { count: secondsAgo });

  const minutesAgo = Math.floor(secondsAgo / 60);
  if (minutesAgo < 60) return t('MINUTES_AGO', { count: minutesAgo });

  const hoursAgo = Math.floor(minutesAgo / 60);
  if (hoursAgo < 24) return t('HOURS_AGO', { count: hoursAgo });

  const daysAgo = Math.floor(hoursAgo / 24);
  if (daysAgo < 30) return t('DAYS_AGO', { count: daysAgo });

  const monthsAgo = Math.floor(daysAgo / 30);
  if (monthsAgo < 12) return t('MONTHS_AGO', { count: monthsAgo });

  const yearsAgo = Math.floor(monthsAgo / 12);
  return t('YEARS_AGO', { count: yearsAgo });
};
