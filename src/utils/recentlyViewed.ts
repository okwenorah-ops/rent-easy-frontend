import type { Property, PropertySummary } from '../types';

const KEY = 'renteasy_recent';
const MAX = 8;

export const getRecentlyViewed = (): PropertySummary[] => {
  try {
    return (JSON.parse(localStorage.getItem(KEY) || '[]') as PropertySummary[]) || [];
  } catch {
    return [];
  }
};

export const addRecentlyViewed = (p: Property): void => {
  try {
    const item: PropertySummary = {
      id: p.id, title: p.title, price: p.price, paymentPeriod: p.paymentPeriod, city: p.city, area: p.area, state: p.state,
      propertyType: p.propertyType, bedrooms: p.bedrooms, bathrooms: p.bathrooms, availability: p.availability,
      images: p.images?.slice(0, 1) || [],
    };
    const next = [item, ...getRecentlyViewed().filter((x) => x.id !== p.id)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch { /* storage unavailable */ }
};
