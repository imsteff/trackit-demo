import api from './api';

const list = async () => (await api.get('/views')).data.data;
const create = async (payload) => (await api.post('/views', payload)).data.data;
const update = async (id, payload) => (await api.put(`/views/${id}`, payload)).data.data;
const remove = async (id) => (await api.delete(`/views/${id}`)).data.data;

export default { list, create, update, remove };
