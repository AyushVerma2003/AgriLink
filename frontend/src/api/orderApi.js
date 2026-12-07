import api from './axios';

export const createOrder = (data) => api.post('/orders', data).then((r) => r.data);
export const getMyOrders = () => api.get('/orders/my-orders').then((r) => r.data);
export const getFarmerOrders = () => api.get('/orders/farmer-orders').then((r) => r.data);
export const getOrderById = (id) => api.get(`/orders/${id}`).then((r) => r.data);
export const updateOrderStatus = (id, data) =>
  api.put(`/orders/${id}/status`, data).then((r) => r.data);
