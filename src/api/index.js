import api from './axiosInstance';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  logout:   ()     => api.post('/auth/logout'),
  getMe:    ()     => api.get('/auth/me'),
};

export const userApi = {
  search:        (q) => api.get(`/users/search?q=${encodeURIComponent(q)}`),
  getById:       (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.patch('/users/profile', data),
};

export const chatApi = {
  getChats:          ()          => api.get('/chats'),
  accessOrCreate:    (userId)    => api.post('/chats', { userId }),
  getChatById:       (chatId)    => api.get(`/chats/${chatId}`),
  createGroup:       (data)      => api.post('/chats/group', data),
};

export const messageApi = {
  getMessages:  (chatId, page = 1, limit = 30) =>
    api.get(`/messages/${chatId}?page=${page}&limit=${limit}`),
  sendMessage:  (data)      => api.post('/messages', data),
  deleteMessage:(messageId) => api.delete(`/messages/${messageId}`),
  markAsRead:   (chatId)    => api.patch(`/messages/read/${chatId}`),
  reactToMessage:(messageId, emoji) => api.post(`/messages/${messageId}/react`, { emoji }),
  uploadFile:   (formData)  => api.post('/messages/upload', formData),
};
