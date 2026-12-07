import api from './axios';

export const getProducts = (params) => api.get('/products', { params }).then((r) => r.data);
export const getNearbyProducts = (params) =>
  api.get('/products/nearby', { params }).then((r) => r.data);
export const getProductById = (id) => api.get(`/products/${id}`).then((r) => r.data);
export const getMyProducts = () => api.get('/products/my-products').then((r) => r.data);
const multipartConfig = (data) =>
  typeof FormData !== 'undefined' && data instanceof FormData
    ? { headers: { 'Content-Type': undefined } }
    : undefined;

export const createProduct = (data) =>
  api.post('/products', data, multipartConfig(data)).then((r) => r.data);
export const updateProduct = (id, data) =>
  api.put(`/products/${id}`, data, multipartConfig(data)).then((r) => r.data);
export const deleteProduct = (id) => api.delete(`/products/${id}`).then((r) => r.data);
