export type Role = 'TENANT' | 'LANDLORD' | 'ADMIN';
export type PropertyStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type Availability = 'AVAILABLE' | 'RENTED';
export type PaymentPeriod = 'MONTHLY' | 'YEARLY';
export type EnquiryStatus = 'NEW' | 'READ' | 'RESPONDED';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}
export interface AdminUser extends User {
  _count: { properties: number };
}

export interface PropertyImage {
  id: string;
  imageUrl: string;
  propertyId?: string;
  createdAt?: string;
}

export interface Landlord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface Property {
  id: string;
  landlordId: string;
  title: string;
  description: string;
  propertyType: string;
  price: number;
  paymentPeriod: PaymentPeriod;
  state: string;
  city: string;
  area: string;
  address: string;
  bedrooms: number;
  bathrooms: number;
  toilets: number;
  amenities: string[];
  status: PropertyStatus;
  availability: Availability;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  images: PropertyImage[];
  isFavourite?: boolean;
  _count?: { enquiries: number };
}

/** Full property with the landlord's contact details (details page) */
export interface PropertyWithLandlord extends Property {
  landlord: Landlord;
}
/** Property row in the admin listing */
export interface AdminProperty extends Property {
  landlord: Pick<Landlord, 'id' | 'fullName' | 'email'>;
}
/** The subset of a property needed to render a card (also what "recently viewed" stores) */
export type PropertySummary = Pick<
  Property,
  'id' | 'title' | 'price' | 'paymentPeriod' | 'city' | 'area' | 'state' | 'propertyType' | 'bedrooms' | 'bathrooms' | 'availability' | 'images'
> & { isFavourite?: boolean };

export interface Enquiry {
  id: string;
  tenantId: string | null;
  landlordId: string;
  propertyId: string;
  fullName: string;
  email: string;
  phone: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
  property: { id: string; title: string; city?: string; area?: string };
  landlord?: { id: string; fullName: string };
}

export interface Category {
  id: string;
  name: string;
  isActive?: boolean;
  propertyCount?: number;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
export interface Paginated<T> {
  success: boolean;
  data: T[];
  pagination: Pagination;
}

export interface PublicStats {
  properties: number;
  landlords: number;
  cities: number;
}

export interface TenantDashboard {
  favouritesCount: number;
  enquiriesCount: number;
  pendingEnquiries: number;
  respondedEnquiries: number;
  recentFavourites: PropertySummary[];
  recentEnquiries: Enquiry[];
}
export interface LandlordDashboard {
  totalProperties: number;
  activeListings: number;
  pendingListings: number;
  rejectedListings: number;
  totalEnquiries: number;
  newEnquiries: number;
  recentEnquiries: Enquiry[];
}
export interface AdminDashboard {
  totalUsers: number;
  totalLandlords: number;
  totalTenants: number;
  totalProperties: number;
  pendingApprovals: number;
  approvedProperties: number;
  rejectedProperties: number;
  rentedProperties: number;
  totalEnquiries: number;
  totalContactMessages: number;
  recentUsers: Pick<User, 'id' | 'fullName' | 'email' | 'role' | 'createdAt'>[];
  recentPending: (Property & { landlord: { fullName: string } })[];
  propertiesByType: { type: string; count: number }[];
  topCities: { city: string; count: number }[];
}

/** Query-string values accepted by list endpoints */
export type QueryParams = Record<string, string | number | undefined | null>;
