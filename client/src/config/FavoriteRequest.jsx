import { apiClient } from './axiosClient';

const apiFav = '/api/favorites';

export const requestGetFavorites = async () => {
    const res = await apiClient.get(apiFav);
    return res.data;
};

export const requestToggleFavorite = async (vehicleId) => {
    const res = await apiClient.post(`${apiFav}/toggle/${vehicleId}`);
    return res.data;
};

export const requestCheckFavorite = async (vehicleId) => {
    const res = await apiClient.get(`${apiFav}/check/${vehicleId}`);
    return res.data;
};
