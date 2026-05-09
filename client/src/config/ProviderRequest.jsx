import { apiClient } from './axiosClient';
import { request } from './request';

const apiProvider = '/api/providers';

export const requestGetAllProvidersPublic = async () => {
    // Call public endpoint
    const res = await request.get(apiProvider);
    return res.data;
};

export const requestRegisterProviderForm = async (data) => {
    const res = await apiClient.post(`${apiProvider}/register`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
};

export const requestGetAllProvidersAdmin = async (params) => {
    const res = await apiClient.get(`${apiProvider}/admin`, { params });
    return res.data;
};

export const requestUpdateProviderStatusAdmin = async (endpoint, data) => {
    // endpoint includes the provider ID, e.g. /api/providers/admin/xyz/approve
    const res = await apiClient.post(endpoint, data);
    return res.data;
};

export const requestGetProviderProfile = async () => {
    const res = await apiClient.get(`${apiProvider}/me`);
    return res.data;
};

export const requestUpdateProviderProfile = async (data) => {
    const res = await apiClient.put(`${apiProvider}/me`, data);
    return res.data;
};
