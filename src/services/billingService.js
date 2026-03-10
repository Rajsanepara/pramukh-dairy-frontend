import api from './api.js';

export const fetchClientMonthlyBill = ({ clientId, month, year }) =>
  api
    .get(`/billing/client/${clientId}`, {
      params: { month, year }
    })
    .then((r) => r.data);

