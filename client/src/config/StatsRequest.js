import { apiClient } from './axiosClient';

const BASE = '/api/stats';

export const requestGetStatsOverview = () => apiClient.get(`${BASE}/overview`);
export const requestGetRevenueChart = (months = 12) => apiClient.get(`${BASE}/revenue-chart?months=${months}`);
export const requestGetBookingStatus = () => apiClient.get(`${BASE}/booking-status`);
export const requestGetUserGrowth = (months = 6) => apiClient.get(`${BASE}/user-growth?months=${months}`);
export const requestGetVehicleStats = () => apiClient.get(`${BASE}/vehicle-stats`);
export const requestGetProviderStats = () => apiClient.get(`${BASE}/provider-stats`);
export const requestGetRatingDistribution = () => apiClient.get(`${BASE}/rating-distribution`);
