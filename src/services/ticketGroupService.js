import api from './api';

const list = async () => (await api.get('/groups')).data.data;
const create = async (payload) => (await api.post('/groups', payload)).data.data;
const update = async (id, payload) => (await api.put(`/groups/${id}`, payload)).data.data;
const remove = async (id) => (await api.delete(`/groups/${id}`)).data.data;
const addTickets = async (id, tickets) => (await api.post(`/groups/${id}/tickets`, { tickets })).data.data;
const removeTickets = async (id, tickets) => (await api.post(`/groups/${id}/tickets/remove`, { tickets })).data.data;

export default { list, create, update, remove, addTickets, removeTickets };
