import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export function formatDateTime(value?: string | null, fallback = 'N/A'): string {
  return value ? dayjs(value).format('DD MMM YYYY, HH:mm') : fallback;
}

export function formatDate(value?: string | null, fallback = 'N/A'): string {
  return value ? dayjs(value).format('DD MMM YYYY') : fallback;
}

export function formatRelativeTime(value?: string | null, fallback = 'N/A'): string {
  return value ? dayjs(value).fromNow() : fallback;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact' }).format(value);
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
