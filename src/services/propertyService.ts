import api from './api';
import type { Category, Paginated, PropertySummary, PropertyWithLandlord, PublicStats, QueryParams, Enquiry, ContactMessage } from '../types';

// Drop empty filter values so the API only receives real filters
const clean = (params: QueryParams): QueryParams =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null));

export interface EnquiryPayload {
  propertyId: string;
  fullName: string;
  email: string;
  phone: string;
  message: string;
}
export interface ContactPayload {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}
interface MessageResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export const fetchProperties = (params: QueryParams) =>
  api.get<Paginated<PropertySummary>>('/properties', { params: clean(params) }).then((r) => r.data);
export const fetchProperty = (id: string) =>
  api.get<{ data: PropertyWithLandlord }>(`/properties/${id}`).then((r) => r.data.data);
export const fetchSimilar = (id: string) =>
  api.get<{ data: PropertySummary[] }>(`/properties/${id}/similar`).then((r) => r.data.data);
export const fetchCategories = () => api.get<{ data: Category[] }>('/categories').then((r) => r.data.data);
export const fetchStats = () => api.get<{ data: PublicStats }>('/stats').then((r) => r.data.data);
export const addFavourite = (id: string) => api.post(`/tenant/favourites/${id}`);
export const removeFavourite = (id: string) => api.delete(`/tenant/favourites/${id}`);
export const sendEnquiry = (payload: EnquiryPayload) =>
  api.post<MessageResponse<Enquiry>>('/enquiries', payload).then((r) => r.data);
export const sendContactMessage = (payload: ContactPayload) =>
  api.post<MessageResponse<ContactMessage>>('/contact', payload).then((r) => r.data);
