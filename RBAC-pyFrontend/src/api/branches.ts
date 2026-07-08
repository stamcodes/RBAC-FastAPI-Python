import axios from "axios";

// Unified base URL to avoid double-prefix issues
const BASE_URL = "/api";

const authHeader = (token: string) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const getAllBranches = async (token: string) => {
  const response = await axios.get(`${BASE_URL}/branches`, authHeader(token));
  return response.data;
};

export const createBranch = async (
  token: string,
  name: string,
  location: string,
) => {
  const response = await axios.post(
    `${BASE_URL}/branches`,
    { name, location, is_active: true },
    authHeader(token),
  );
  return response.data;
};

export const updateBranch = async (
  token: string,
  branchId: number,
  updates: Partial<{ name: string; location: string; is_active: boolean }>,
) => {
  const response = await axios.put(
    `${BASE_URL}/branches/${branchId}`,
    updates,
    authHeader(token),
  );
  return response.data;
};

export const deleteBranch = async (token: string, branchId: number) => {
  await axios.delete(`${BASE_URL}/branches/${branchId}`, authHeader(token));
};

// Maps cleanly to the user-based branches endpoint on your backend
export const getUserBranches = async (token: string, userId: number) => {
  const response = await axios.get(
    `${BASE_URL}/users/${userId}/branches`,
    authHeader(token),
  );
  return response.data;
};

// Maps to user branch creation payload layout schema structure
export const assignUserToBranch = async (
  token: string,
  userId: number,
  branchId: number,
) => {
  const response = await axios.post(
    `${BASE_URL}/users/${userId}/branches`,
    { branch_id: branchId },
    authHeader(token),
  );
  return response.data;
};

// Removes access mapping cleanly
export const removeUserFromBranch = async (
  token: string,
  userId: number,
  branchId: number,
) => {
  await axios.delete(
    `${BASE_URL}/users/${userId}/branches/${branchId}`,
    authHeader(token),
  );
};
