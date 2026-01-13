import api from './api';

export const getNGOs = async (filters = {}) => {
  const response = await api.get('/ngos', { params: filters });
  return response.data;
};

export const getNGOById = async (id) => {
  const response = await api.get(`/ngos/${id}`);
  return response.data;
};

export const createNGO = async (ngoData) => {
  const response = await api.post('/ngos', ngoData);
  return response.data;
};

export const updateNGO = async (id, ngoData) => {
  const response = await api.patch(`/ngos/${id}`, ngoData);
  return response.data;
};

export const getCampaigns = async (ngoId, filters = {}) => {
  const response = await api.get(`/ngos/${ngoId}/campaigns`, { params: filters });
  return response.data;
};

export const createCampaign = async (ngoId, campaignData) => {
  const response = await api.post(`/ngos/${ngoId}/campaigns`, campaignData);
  return response.data;
};

export const reportFundUsage = async (campaignId, usageData) => {
  const response = await api.post(`/campaigns/${campaignId}/fund-usage`, usageData);
  return response.data;
};
