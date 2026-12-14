import api from './api';

const getTickets = async (params = {}) => {
  const res = await api.get('/tickets', { params });
  return res.data.data;
};

const getCounts = async () => {
  const res = await api.get('/tickets/counts');
  return res.data.data;
};

const getMerged = async (params = {}) => {
  const res = await api.get('/tickets/merged', { params });
  return res.data.data;
};

const searchGlobal = async (q) => {
  const res = await api.get('/tickets/search', { params: { q } });
  return res.data.data;
};

const getTicket = async (ticketId) => {
  const res = await api.get(`/tickets/${ticketId}`);
  return res.data.data;
};

const updateStatus = async (ticketId, status, remarks) => {
  const res = await api.put(`/tickets/${ticketId}/status`, { status, remarks });
  return res.data.data;
};

const resolveTicket = async (ticketId, payload) => {
  const res = await api.put(`/tickets/${ticketId}/resolve`, payload);
  return res.data.data;
};

const getDevices = async () => {
  const res = await api.get('/devices');
  return res.data.data;
};

const getDeviceReplacements = async (params = {}) => {
  const res = await api.get('/devices/replacements', { params });
  return res.data.data;
};

const updateReplacementDevice = async (id, deviceId) => {
  const res = await api.put(`/devices/replacements/${id}`, { deviceId });
  return res.data.data;
};

const assignTicket = async (ticketId, assignee) => {
  const res = await api.put(`/tickets/${ticketId}/assign`, { assignee });
  return res.data.data;
};

const updatePriority = async (ticketId, priority) => {
  const res = await api.put(`/tickets/${ticketId}/priority`, { priority });
  return res.data.data;
};

const updateType = async (ticketId, type) => {
  const res = await api.put(`/tickets/${ticketId}/type`, { type });
  return res.data.data;
};

const getUsers = async (dept) => {
  const res = await api.get('/tickets/users', { params: { dept } });
  return res.data.data;
};

const mergeTicket = async (ticketId, parentId) => {
  const res = await api.put(`/tickets/${ticketId}/merge`, { parentId });
  return res.data.data;
};

const unmergeTicket = async (ticketId) => {
  const res = await api.put(`/tickets/${ticketId}/unmerge`);
  return res.data.data;
};

const updateRemarks = async (ticketId, remarks) => {
  const res = await api.put(`/tickets/${ticketId}/remarks`, { remarks });
  return res.data.data;
};

const addJiraLink = async (ticketId, jiraUrl) => {
  const res = await api.put(`/tickets/${ticketId}/jira`, { jiraUrl });
  return res.data.data;
};

const removeJiraLink = async (ticketId, link) => {
  const res = await api.delete(`/tickets/${ticketId}/jira`, { data: { link } });
  return res.data.data;
};

const getJiraStatus = async (ticketId) => {
  const res = await api.get(`/tickets/${ticketId}/jira-status`);
  return res.data.data;
};

const getActivity = async (ticketId, config) => {
  const res = await api.get(`/tickets/${ticketId}/activity`, config);
  return res.data.data;
};

const getNotes = async (ticketId) => {
  const res = await api.get(`/tickets/${ticketId}/notes`);
  return res.data.data;
};

const addNote = async (ticketId, body) => {
  const res = await api.post(`/tickets/${ticketId}/notes`, { body });
  return res.data.data;
};

const updateNote = async (ticketId, noteId, body) => {
  const res = await api.put(`/tickets/${ticketId}/notes/${noteId}`, { body });
  return res.data.data;
};

let _catCache = null;
const getCategories = async () => {
  if (_catCache) return _catCache;
  const res = await api.get('/tickets/categories');
  _catCache = res.data.data;
  return _catCache;
};

const updateCategory = async (ticketId, catId) => {
  const res = await api.put(`/tickets/${ticketId}/category`, { catId });
  return res.data.data;
};

const updateTicket = async (ticketId, payload) => {
  const res = await api.put(`/tickets/${ticketId}`, payload);
  return res.data.data;
};

export default { getActivity, getTickets, getCounts, getMerged, searchGlobal, getTicket, updateStatus, resolveTicket, getDevices, getDeviceReplacements, updateReplacementDevice, assignTicket, updatePriority, updateType, getUsers, mergeTicket, unmergeTicket, updateRemarks, addJiraLink, removeJiraLink, getJiraStatus, getNotes, addNote, updateNote, getCategories, updateCategory, updateTicket };
