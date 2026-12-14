import api from './api';

const list = async (limit = 20) => {
  const res = await api.get('/notifications', { params: { limit } });
  return res.data.data;
};

const count = async () => {
  const res = await api.get('/notifications/count');
  return res.data.data.count;
};

const markRead = async (id) => {
  const res = await api.put(`/notifications/${id}/read`);
  return res.data.data;
};

const markAllRead = async () => {
  const res = await api.put('/notifications/read-all');
  return res.data.data;
};

export default { list, count, markRead, markAllRead };
