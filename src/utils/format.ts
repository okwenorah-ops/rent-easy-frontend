import type { PaymentPeriod } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#E4EBE7"/><path d="M300 330l100-80 100 80v90a8 8 0 0 1-8 8h-60v-60h-64v60h-60a8 8 0 0 1-8-8z" fill="#A7BDB4"/></svg>'
  );

// Uploaded images are served by the API (/uploads/...); seed images are full URLs
export const imageUrl = (url?: string | null): string => {
  if (!url) return PLACEHOLDER;
  return url.startsWith('http') ? url : `${API_ORIGIN}${url}`;
};
export const FALLBACK_IMAGE = PLACEHOLDER;

export const formatPrice = (price: number): string => `₦${Number(price).toLocaleString('en-NG')}`;
export const periodLabel = (period: PaymentPeriod): string => (period === 'MONTHLY' ? 'month' : 'year');

export const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });

export const timeAgo = (iso: string): string => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 3600) return `${Math.max(1, Math.floor(s / 60))} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} day${Math.floor(s / 86400) > 1 ? 's' : ''} ago`;
  return formatDate(iso);
};

export const locationLabel = (p: { area?: string; city?: string; state?: string }): string =>
  [p.area, p.city, p.state].filter(Boolean).join(', ');
