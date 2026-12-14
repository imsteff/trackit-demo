import api from './api';

const sendReply = async ({ ticketId, to, cc, message, includeTicketDetails = false, attachments = [] }) => {
  const res = await api.post('/email/send', { ticketId, to, cc, message, includeTicketDetails, attachments });
  return res.data.data;
};

const getGallery = async (ticketId) => {
  const res = await api.get(`/email/gallery/${ticketId}`);
  return res.data.data;
};

let _configCache = null;

const getConfig = async () => {
  if (_configCache) return _configCache;
  const res = await api.get('/config');
  _configCache = res.data.data;
  return _configCache;
};

const refreshThread = async (ticketId, force = false) => {
  const res = await api.post('/email/thread', { ticket_id: ticketId, force });
  return res.data.data;
};

export default { sendReply, getConfig, refreshThread, getGallery };
