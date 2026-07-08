import axios from "axios";

const BASE_URL = "/api";

export const loginUser = async (email: string, password: string) => {
  const response = await axios.post(`${BASE_URL}/login`, { email, password });
  return response.data; // { access_token, token_type }
};

export const getMe = async (token: string) => {
  const response = await axios.get(`${BASE_URL}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data; // raw AuthUser + password hash — strip before storing
};

export const forgotPassword = async (email: string, newPassword: string) => {
  const response = await axios.post(`${BASE_URL}/forgot-password`, {
    email,
    new_password: newPassword,
  });
  return response.data; // { access_token, token_type }
};
