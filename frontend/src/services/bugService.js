import api from './api';

export const getProjectBugs = (projectId, params) =>
  api.get(`/projects/${projectId}/bugs`, { params });
export const getMyBugs = () => api.get('/bugs/my/assigned');
export const getBug = (id) => api.get(`/bugs/${id}`);
export const createBug = (projectId, data) => api.post(`/projects/${projectId}/bugs`, data);
export const updateBug = (id, data) => api.put(`/bugs/${id}`, data);
export const deleteBug = (id) => api.delete(`/bugs/${id}`);
