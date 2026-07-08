import axios from "axios";

const BASE_URL = "/api";

export const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("rbac_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const orderApi = {
  getAllOrders: async () => {
    const response = await api.get("/orders");
    return response.data;
  },
  getOrderById: async (id: number | string) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  createOrder: async (payload: any) => {
    const response = await api.post("/orders", payload);
    return response.data;
  },

  updateOrder: async (
    id: number | string,
    payload: { customer_name?: string; status?: string },
  ) => {
    const response = await api.put(`/orders/${id}`, payload);
    return response.data;
  },

  addOrderItem: async (
    orderId: number | string,
    payload: {
      product_variant_id: number;
      quantity: number;
      price_at_purchase: number;
    },
  ) => {
    const response = await api.post(`/orders/${orderId}/items`, payload);
    return response.data;
  },

  updateOrderItem: async (
    itemId: number | string,
    payload: { quantity?: number; price_at_purchase?: number },
  ) => {
    const response = await api.put(`/order-items/${itemId}`, payload);
    return response.data;
  },

  deleteOrderItem: async (itemId: number | string) => {
    const response = await api.delete(`/order-items/${itemId}`);
    return response.data;
  },

  updateOrderStatus: async (id: number | string, status: string) => {
    const response = await api.patch(`/orders/${id}/status`, { status });
    return response.data;
  },

  deleteOrder: async (id: number | string) => {
    const response = await api.delete(`/orders/${id}`);
    return response.data;
  },
};
