import type { Role } from '../types';

const PATHS: Record<Role, string> = { TENANT: '/tenant', LANDLORD: '/landlord', ADMIN: '/admin' };
export const dashboardPath = (role: Role): string => PATHS[role] ?? '/';
