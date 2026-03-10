import api from './api.js';

export const fetchClients = () => api.get('/clients').then((r) => r.data);

export const createClient = (payload) =>
  api.post('/clients', payload).then((r) => r.data);

export const updateClient = (id, payload) =>
  api.put(`/clients/${id}`, payload).then((r) => r.data);

export const deleteClient = (id) =>
  api.delete(`/clients/${id}`).then((r) => r.data);

export const toggleClientActive = (id) =>
  api.patch(`/clients/${id}/toggle-active`).then((r) => r.data);

