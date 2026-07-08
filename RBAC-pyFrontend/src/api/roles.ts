import axios from "axios";

const BASE_URL = "/api";

const authHeader = (token: string) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const getAllRoles = async (token: string) => {
  const response = await axios.get(`${BASE_URL}/roles`, authHeader(token));
  return response.data;
};

export const getAllPermissions = async (token: string) => {
  // Point back to your working standalone endpoint from permissions.py
  const response = await axios.get(
    `${BASE_URL}/permissions`,
    authHeader(token),
  );
  return response.data;
};

export const createRole = async (
  token: string,
  name: string,
  description?: string,
) => {
  const response = await axios.post(
    `${BASE_URL}/roles`,
    { name, description },
    authHeader(token),
  );
  return response.data;
};

export const updateRole = async (
  token: string,
  id: number,
  updates: Partial<{ name: string; description: string }>,
) => {
  const response = await axios.put(
    `${BASE_URL}/roles/${id}`,
    updates,
    authHeader(token),
  );
  return response.data;
};

export const deleteRole = async (token: string, id: number) => {
  await axios.delete(`${BASE_URL}/roles/${id}`, authHeader(token));
};

export const getRolePermissions = async (token: string, roleId: number) => {
  const response = await axios.get(
    `${BASE_URL}/roles/${roleId}/permissions`,
    authHeader(token),
  );
  return response.data;
};

export const assignPermissionsToRole = async (
  token: string,
  roleId: number,
  permissionIds: number[],
) => {
  const response = await axios.post(
    `${BASE_URL}/roles/${roleId}/permissions`,
    { permission_ids: permissionIds },
    authHeader(token),
  );
  return response.data;
};

export const removePermissionFromRole = async (
  token: string,
  roleId: number,
  permissionId: number,
) => {
  await axios.delete(
    `${BASE_URL}/roles/${roleId}/permissions/${permissionId}`,
    authHeader(token),
  );
};
