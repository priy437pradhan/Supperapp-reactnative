import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

export const formatDate = (dateStr?: string | null) => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return format(date, 'dd MMM yyyy, hh:mm a');
};

export const formatRelative = (dateStr?: string | null) => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (isToday(date)) return format(date, 'hh:mm a');
  if (isYesterday(date)) return 'Yesterday';
  return formatDistanceToNow(date, { addSuffix: true });
};

export const calculateWaitingTime = (createdDate: string) => {
  const created = new Date(createdDate);
  const now = new Date();
  const diffMs = now.getTime() - created.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};