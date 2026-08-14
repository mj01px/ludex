import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  assignRole,
  createRole,
  deleteRole,
  listPermissions,
  listRoles,
  searchUsers,
  updateRole,
  type SearchUsersParams,
} from '../api/admin';
import type { UpsertRoleInput } from '../types/admin';

export function useAdminUsersQuery(params: SearchUsersParams) {
  return useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => searchUsers(params),
  });
}

export function useAssignRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) => assignRole(userId, roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
  });
}

export function useRolesQuery() {
  return useQuery({
    queryKey: ['admin', 'roles'],
    queryFn: () => listRoles(),
  });
}

export function usePermissionsQuery() {
  return useQuery({
    queryKey: ['admin', 'permissions'],
    queryFn: () => listPermissions(),
  });
}

export function useCreateRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpsertRoleInput) => createRole(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'roles'] });
    },
  });
}

export function useUpdateRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, input }: { roleId: string; input: UpsertRoleInput }) => updateRole(roleId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'roles'] });
    },
  });
}

export function useDeleteRoleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roleId: string) => deleteRole(roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'roles'] });
    },
  });
}
