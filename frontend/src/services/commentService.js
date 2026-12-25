import api from './api';

export const getComments = (bugId) => api.get(`/bugs/${bugId}/comments`);
export const addComment = (bugId, message) => api.post(`/bugs/${bugId}/comments`, { message });
