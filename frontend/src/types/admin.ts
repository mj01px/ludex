export interface Permission {
  id: string;
  key: string;
  description: string | null;
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
  permissions: Permission[];
  /** How many accounts currently hold this role. */
  userCount: number;
}

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  roleId: string;
  roleName: string;
  active: boolean;
  /** Whether the account confirmed its e-mail. */
  emailVerified: boolean;
  createdAt: string;
}

export interface UpsertRoleInput {
  name: string;
  description?: string;
  permissionIds: string[];
}
