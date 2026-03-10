import api from './api.js';

export const fetchPaymentStatus = ({ clientId, month, year }) =>
  api
    .get('/payments', {
      params: { clientId, month, year }
    })
    .then((r) => r.data);

export const upsertPaymentStatus = (payload) =>
  api.put('/payments', payload).then((r) => r.data);

