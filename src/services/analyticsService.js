import api from './api.js';

export const fetchMonthlySummary = ({ month, year }) =>
  api
    .get('/analytics/monthly', {
      params: { month, year }
    })
    .then((r) => r.data);

