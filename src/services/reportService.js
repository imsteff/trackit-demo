import api from './api';

const getReports = async (params = {}) => {
  const res = await api.get('/reports', { params });
  return res.data.data;
};

const getSummary = async (params = {}) => {
  const res = await api.get('/reports/summary', { params });
  return res.data.data;
};

const exportReports = async (params = {}) => {
  const res = await api.get('/reports/export', { params });
  return res.data.data;
};

export default { getReports, getSummary, exportReports };
