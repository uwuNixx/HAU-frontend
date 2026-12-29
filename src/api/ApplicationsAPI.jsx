import httpClient from './httpClient';

const ApplicationsAPI = {
  fetchAll: async () => {
    const response = await httpClient.get('/applications');
    return response.data;
  },

  get: async (id) => {
    const response = await httpClient.get(`/applications/${id}`);
    return response.data;
  },

  add: async (application) => {
    const response = await httpClient.post('/applications', application);
    return response.data;
  },

  update: async (application) => {
    const response = await httpClient.put(`/applications/${application.id}`, application);
    return response.data;
  },

  delete: async (id) => {
    const response = await httpClient.delete(`/applications/${id}`);
    return response.data.success;
  },
};

export default ApplicationsAPI;
