import api from './api';

const getCategories = async () => {
  const res = await api.get('/cms/categories');
  return res.data.data;
};

const createCategory = async (payload) => {
  const res = await api.post('/cms/categories', payload);
  return res.data.data;
};

const updateCategory = async (id, payload) => {
  const res = await api.put(`/cms/categories/${id}`, payload);
  return res.data.data;
};

const getDevices = async () => {
  const res = await api.get('/cms/devices');
  return res.data.data;
};

const createDevice = async (payload) => {
  const res = await api.post('/cms/devices', payload);
  return res.data.data;
};

const updateDevice = async (id, payload) => {
  const res = await api.put(`/cms/devices/${id}`, payload);
  return res.data.data;
};

export default { getCategories, createCategory, updateCategory, getDevices, createDevice, updateDevice };
