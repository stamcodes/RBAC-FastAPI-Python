import axios from "axios";

// Unified base path to eliminate all double prefix 404s
const BASE_URL = "/api";

const authHeader = (token: string) => ({
  headers: { Authorization: `Bearer ${token}` },
});

export const getAllProducts = async (token: string) => {
  const response = await axios.get(`${BASE_URL}/products`, authHeader(token));
  return response.data;
};

export const createProduct = async (
  token: string,
  name: string,
  description: string,
  price: number,
  is_active: boolean,
  categoryIds?: number[],
) => {
  const response = await axios.post(
    `${BASE_URL}/products`,
    { name, description, price, is_active, categoryIds },
    authHeader(token),
  );
  return response.data;
};

// Fallback stub for variant structure since backend uses specific ProductCategory linkages
export const getAllVariantValues = async (
  token: string,
): Promise<{ data: any[] }> => {
  return { data: [] };
};

export const getProductVariants = async (token: string, productId: number) => {
  const response = await axios.get(
    `${BASE_URL}/products/${productId}/variants`,
    authHeader(token),
  );
  return response.data;
};

export const createProductVariant = async (
  token: string,
  productId: number,
  sku: string,
  price: number,
  stock_quantity: number,
  variantValueIds?: number[],
) => {
  const response = await axios.post(
    `${BASE_URL}/products/${productId}/variants`,
    { sku, price, stock_quantity },
    authHeader(token),
  );
  return response.data;
};

export const updateProductVariant = async (
  token: string,
  variantId: number,
  updates: {
    sku?: string;
    price?: number;
    stock_quantity?: number;
    variantValueIds?: number[];
  },
) => {
  // Aligned with the correct base router route path from product_variants.py
  const response = await axios.put(
    `${BASE_URL}/variants/${variantId}`,
    updates,
    authHeader(token),
  );
  return response.data;
};

export const toggleVariantActive = async (
  token: string,
  variantId: number,
  currentStatus: boolean,
) => {
  const response = await axios.put(
    `${BASE_URL}/variants/${variantId}`,
    { is_active: !currentStatus },
    authHeader(token),
  );
  return response.data;
};

export const deleteVariant = async (token: string, variantId: number) => {
  const response = await axios.delete(
    `${BASE_URL}/variants/${variantId}`,
    authHeader(token),
  );
  return response.data;
};

export const updateProduct = async (
  token: string,
  productId: number,
  updates: {
    name?: string;
    description?: string;
    price?: number;
    is_active?: boolean;
  },
) => {
  const response = await axios.put(
    `${BASE_URL}/products/${productId}`,
    updates,
    authHeader(token),
  );
  return response.data;
};
