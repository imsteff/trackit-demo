import api from './api';

const getSla = async () => {
  const res = await api.get('/settings/sla');
  return res.data.data;
};

const updateSla = async (targets) => {
  const res = await api.put('/settings/sla', targets);
  return res.data.data;
};

export default { getSla, updateSla };
