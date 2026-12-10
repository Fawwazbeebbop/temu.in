import { apiClient } from './client';
import type {
  AdminAuditLog,
  Claim,
  ClaimStatus,
  Item,
  ItemStatus,
  ItemType,
  PaginatedResponse,
  User,
  UserRole,
} from '../types';

export interface AdminStats {
  users: {
    total: number;
    admins: number;
  };
  items: {
    total: number;
    open: number;
    claimed: number;
    lost: number;
    found: number;
  };
  claims: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

export interface GetAdminUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole | '';
}

export interface GetAdminClaimsParams {
  page?: number;
  limit?: number;
  status?: ClaimStatus | '';
}

export interface GetAdminItemsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ItemStatus | '';
  type?: ItemType | '';
  categoryId?: number | '';
  sort?: 'newest' | 'oldest';
}

export interface GetAdminAuditLogsParams {
  page?: number;
  limit?: number;
  action?: string;
}

function stripEmptyParams<T extends object>(params: T): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined),
  );
}

export async function getAdminStats(): Promise<AdminStats> {
  const { data } = await apiClient.get<AdminStats>('/admin/stats');
  return data;
}

export async function getAdminUsers(
  params: GetAdminUsersParams = {},
): Promise<PaginatedResponse<User>> {
  const { data } = await apiClient.get<PaginatedResponse<User>>(
    '/admin/users',
    { params: stripEmptyParams(params) },
  );
  return data;
}

export async function updateAdminUserRole(
  id: number,
  role: UserRole,
): Promise<User> {
  const { data } = await apiClient.patch<User>(`/admin/users/${id}/role`, {
    role,
  });
  return data;
}

export async function updateAdminUserStatus(
  id: number,
  isActive: boolean,
): Promise<User> {
  const { data } = await apiClient.patch<User>(`/admin/users/${id}/status`, {
    isActive,
  });
  return data;
}

export async function getAdminClaims(
  params: GetAdminClaimsParams = {},
): Promise<PaginatedResponse<Claim>> {
  const { data } = await apiClient.get<PaginatedResponse<Claim>>(
    '/admin/claims',
    { params: stripEmptyParams(params) },
  );
  return data;
}

export async function getAdminItems(
  params: GetAdminItemsParams = {},
): Promise<PaginatedResponse<Item>> {
  const { data } = await apiClient.get<PaginatedResponse<Item>>(
    '/admin/items',
    { params: stripEmptyParams(params) },
  );
  return data;
}

export async function getAdminAuditLogs(
  params: GetAdminAuditLogsParams = {},
): Promise<PaginatedResponse<AdminAuditLog>> {
  const { data } = await apiClient.get<PaginatedResponse<AdminAuditLog>>(
    '/admin/audit-logs',
    { params: stripEmptyParams(params) },
  );
  return data;
}
