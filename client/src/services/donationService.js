import api from './api';

export const getDonations = async (filters = {}) => {
  const response = await api.get('/donations', { params: filters });
  return response.data;
};

export const getDonationById = async (id) => {
  const response = await api.get(`/donations/${id}`);
  return response.data;
};

export const getDonationsByCampaign = async (campaignId) => {
  try {
    const response = await api.get(`/donations`, { params: { campaignId } });
    return response.data.donations || [];
  } catch (error) {
    console.error('Error fetching campaign donations:', error);
    return [];
  }
};

export const createDonation = async (donationData) => {
  const response = await api.post('/donations', donationData);
  return response.data;
};

export const updateDonationStatus = async (id, status) => {
  const response = await api.patch(`/donations/${id}/status`, { status });
  return response.data;
};

export const trackDonation = async (id) => {
  const response = await api.get(`/donations/${id}/tracking`);
  return response.data;
};

export const getDonationImpact = async (donationId) => {
  const response = await api.get(`/donations/${donationId}/impact`);
  return response.data;
};
