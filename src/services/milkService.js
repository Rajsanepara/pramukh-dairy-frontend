import api from './api.js';

export const fetchDailyMilk = (date) =>
  api.get('/milk', { params: { date } }).then((r) => r.data);

export const upsertMilkEntry = ({ clientId, date, session, value }) =>
  api
    .put('/milk', {
      clientId,
      date,
      session,
      value
    })
    .then((r) => r.data);

export const fetchClientMonthlyMilk = ({ clientId, month, year }) =>
  api
    .get(`/milk/client-monthly/${clientId}`, {
      params: { month, year }
    })
    .then((r) => r.data);

