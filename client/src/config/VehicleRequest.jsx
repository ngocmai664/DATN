import { apiClient } from './axiosClient';
import { request } from './request';

const apiVehicle = '/api/vehicles';

export const requestGetAllVehicles = async (params) => {
    // Call public endpoint
    const res = await request.get(apiVehicle, { params });
    return res.data;
};

export const requestGetVehicleById = async (id) => {
    // Call public endpoint
    const res = await request.get(`${apiVehicle}/${id}`);
    return res.data;
};

export const requestGetMyVehicles = async (params) => {
    const res = await apiClient.get(`${apiVehicle}/my`, { params });
    return res.data;
};

export const requestCreateVehicle = async (data) => {
    const res = await apiClient.post(apiVehicle, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
};

export const requestUpdateVehicle = async (id, data) => {
    const res = await apiClient.put(`${apiVehicle}/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
};

export const requestDeleteVehicle = async (id) => {
    const res = await apiClient.delete(`${apiVehicle}/${id}`);
    return res.data;
};
