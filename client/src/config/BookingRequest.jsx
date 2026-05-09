import { apiClient } from './axiosClient';
import { request } from './request';

const apiBooking = '/api/bookings';

export const requestPreviewBooking = async (data) => {
    // Call public or protected endpoint
    const res = await request.post(`${apiBooking}/preview`, data);
    return res.data;
};

export const requestCreateBooking = async (data, token) => {
    // Use apiClient which has credentials configuration, or pass token
    const res = await apiClient.post(apiBooking, data, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return res.data;
};

export const requestGetBookingById = async (id) => {
    const res = await apiClient.get(`${apiBooking}/${id}`);
    return res.data;
};

export const requestGetProviderBookings = async (params) => {
    const res = await apiClient.get(`${apiBooking}/provider/my-bookings`, { params });
    return res.data;
};

export const requestUpdateBookingStatus = async (id, data) => {
    const res = await apiClient.put(`${apiBooking}/provider/${id}/status`, data);
    return res.data;
};

export const requestPayRemainingBooking = async (id, data) => {
    const res = await apiClient.post(`${apiBooking}/${id}/pay-remaining`, data);
    return res.data;
};

export const requestPayDepositBooking = async (id, data) => {
    const res = await apiClient.post(`${apiBooking}/${id}/pay-deposit`, data);
    return res.data;
};

export const requestGetVehicleBookedDates = async (vehicleId) => {
    const res = await request.get(`${apiBooking}/vehicle/${vehicleId}/booked-dates`);
    return res.data;
};

export const requestPreviewCancelBooking = async (id) => {
    const res = await apiClient.get(`${apiBooking}/${id}/cancel-preview`);
    return res.data;
};

export const requestCancelBooking = async (id, data) => {
    const res = await apiClient.post(`${apiBooking}/${id}/cancel`, data);
    return res.data;
};
