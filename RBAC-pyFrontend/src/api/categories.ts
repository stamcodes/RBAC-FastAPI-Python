import axios from "axios";

const BASE_URL = "/api";

const authHeader = (token: string) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const getAllCategories = async (token: string) => {
  const response = await axios.get(`${BASE_URL}/categories`, authHeader(token));
  return response.data;
};

export const createCategory = async (
  token: string,
  name: string,
  description: string = "",
) => {
  const response = await axios.post(
    `${BASE_URL}/categories`,
    { name, description },
    authHeader(token),
  );
  return response.data;
};

export const getProductCategories = async (
  token: string,
  productId: number,
) => {
  const response = await axios.get(
    `${BASE_URL}/products/${productId}/categories`,
    authHeader(token),
  );
  return response.data;
};

export const assignCategoryToProduct = async (
  token: string,
  productId: number,
  categoryId: number,
) => {
  const response = await axios.post(
    `${BASE_URL}/products/${productId}/categories`,
    { category_id: categoryId },
    authHeader(token),
  );
  return response.data;
};

export const removeCategoryFromProduct = async (
  token: string,
  productId: number,
  categoryId: number,
) => {
  const response = await axios.delete(
    `${BASE_URL}/products/${productId}/categories/${categoryId}`,
    authHeader(token),
  );
  return response.data;
};
