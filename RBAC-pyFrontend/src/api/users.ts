import axios from "axios";

const BASE_URL = "/api";

const authHeader = (token: string) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const getAllUsers = async (token: string) => {
  const response = await axios.get(`${BASE_URL}/users-test`, authHeader(token));
  return response.data;
};

export const createUser = async (
  token: string,
  name: string,
  email: string,
  password: string,
  role_id: number,
  is_active: boolean = true,
) => {
  const response = await axios.post(
    `${BASE_URL}/users`,
    { name, email, password, role_id, is_active },
    authHeader(token),
  );
  return response.data;
};

export const updateUser = async (
  token: string,
  id: number,
  updates: Partial<{
    name: string;
    email: string;
    role_id: number;
    is_active: boolean;
  }>,
) => {
  const response = await axios.put(
    `${BASE_URL}/users/${id}`,
    updates,
    authHeader(token),
  );
  return response.data;
};

export const deleteUser = async (token: string, id: number) => {
  await axios.delete(`${BASE_URL}/users/${id}`, authHeader(token));
};
