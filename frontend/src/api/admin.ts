import { api } from '../lib/api';
import type { AdminUser, Permission, Role, UpsertRoleInput } from '../types/admin';
import type { ApiResponse, PagedResponse } from '../types/game';

export interface SearchUsersParams {
  email?: string;
  page?: number;
  perPage?: number;
}

export function searchUsers(params: SearchUsersParams = {}): Promise<PagedResponse<AdminUser>> {
  const query = new URLSearchParams();
  if (params.email) query.set('email', params.email);
  if (params.page !== undefined) query.set('page', String(params.page));
  if (params.perPage !== undefined) query.set('perPage', String(params.perPage));

  const qs = query.toString();
  return api.get<PagedResponse<AdminUser>>(`/api/v1/admin/users${qs ? `?${qs}` : ''}`);
}

export function assignRole(userId: string, roleId: string): Promise<ApiResponse<AdminUser>> {
  return api.patch<ApiResponse<AdminUser>>(`/api/v1/admin/users/${encodeURIComponent(userId)}/role`, { roleId });
}

export function listRoles(): Promise<ApiResponse<Role[]>> {
  return api.get<ApiResponse<Role[]>>('/api/v1/admin/roles');
}

export function createRole(input: UpsertRoleInput): Promise<ApiResponse<Role>> {
  return api.post<ApiResponse<Role>>('/api/v1/admin/roles', input);
}

export function updateRole(roleId: string, input: UpsertRoleInput): Promise<ApiResponse<Role>> {
  return api.put<ApiResponse<Role>>(`/api/v1/admin/roles/${encodeURIComponent(roleId)}`, input);
}

export function deleteRole(roleId: string): Promise<void> {
  return api.delete<void>(`/api/v1/admin/roles/${encodeURIComponent(roleId)}`);
}

export function listPermissions(): Promise<ApiResponse<Permission[]>> {
  return api.get<ApiResponse<Permission[]>>('/api/v1/admin/permissions');
}
