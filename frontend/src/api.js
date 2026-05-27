import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

export const detectText = (text) =>
  api.post('/detect/text', { text }).then((r) => r.data);

export const detectFile = (file) => {
  const form = new FormData();
  form.append('file', file);
  return api.post('/detect/file', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data);
};

export const getDocuments = () =>
  api.get('/documents').then((r) => r.data);

export const addDocument = (doc) =>
  api.post('/documents', doc).then((r) => r.data);

export const deleteDocument = (id) =>
  api.delete(`/documents/${id}`).then((r) => r.data);

export default api;
