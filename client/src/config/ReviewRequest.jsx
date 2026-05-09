import { apiClient } from './axiosClient';
import { request } from './request';

const apiReview = '/api/reviews';

// API công khai: ai cũng xem được → dùng request (không có interceptor redirect)
export const requestGetVehicleReviews = async (vehicleId, params = {}) => {
    const res = await request.get(`${apiReview}/vehicle/${vehicleId}`, { params });
    return res.data;
};

export const requestCheckCanReview = async (bookingId) => {
    const res = await apiClient.get(`${apiReview}/can-review/${bookingId}`);
    return res.data;
};

export const requestCreateReview = async (data) => {
    const res = await apiClient.post(apiReview, data);
    return res.data;
};
