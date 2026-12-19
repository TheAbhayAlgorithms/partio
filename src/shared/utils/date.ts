const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatShortDate(timestamp: number): string {
  const date = new Date(timestamp);
  const day = date.getDate();
  const month = SHORT_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatMonthKey(timestamp: number): string {
  const date = new Date(timestamp);
  const month = SHORT_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${month} ${year}`;
}

export function defaultSplitTitle(timestamp: number = Date.now()): string {
  return `Split ${formatShortDate(timestamp)}`;
}

export function daysSince(timestamp: number, now: number = Date.now()): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.floor((now - timestamp) / msPerDay);
}
