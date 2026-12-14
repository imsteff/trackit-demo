import api from './api';

const validate = async (accessToken) => {
  const res = await api.post('/auth/validate', { access_token: accessToken });
  return res.data.data;
};

const me = async () => {
  const res = await api.get('/auth/me');
  return res.data.data;
};

export default { validate, me };
