export interface RoleConfig {
  screens: string[];
  canCreateUser: boolean;
  canEditBranch: boolean;
  canManageRolesAndPermissions: boolean; // true, but excludes editing Admin's role — enforce in Roles.tsx
}

const ROLE_CONFIG: Record<number, RoleConfig> = {
  1: {
    // Admin
    screens: [
      "/dashboard",
      "/orders",
      "/users",
      "/roles",
      "/branches",
      "/products",
      "/products/categories",
      "/products/variations",
    ],
    canCreateUser: true,
    canEditBranch: true,
    canManageRolesAndPermissions: true,
  },
  2: {
    // Manager
    screens: [
      "/dashboard",
      "/orders",
      "/roles",
      "/products",
      "/products/categories",
      "/products/variations",
    ],
    canCreateUser: false,
    canEditBranch: false,
    canManageRolesAndPermissions: true,
  },
  3: {
    // Staff
    screens: [
      "/dashboard",
      "/orders",
      "/products",
      "/products/categories",
      "/products/variations",
    ],
    canCreateUser: false,
    canEditBranch: false,
    canManageRolesAndPermissions: false,
  },
};

const DEFAULT_CONFIG: RoleConfig = {
  screens: ["/dashboard"],
  canCreateUser: false,
  canEditBranch: false,
  canManageRolesAndPermissions: false,
};

export const getRoleConfig = (roleId: number | undefined): RoleConfig =>
  (roleId !== undefined && ROLE_CONFIG[roleId]) || DEFAULT_CONFIG;

export const canAccess = (
  path: string,
  roleId: number | undefined,
): boolean => {
  return getRoleConfig(roleId).screens.includes(path);
};
