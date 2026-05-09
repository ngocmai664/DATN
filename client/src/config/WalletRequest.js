import { apiClient } from './axiosClient';

// For Provider
export const requestGetMyTransactions = async () => {
    try {
        const response = await apiClient.get('/api/wallet/my-transactions');
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const requestWithdrawal = async (data) => {
    try {
        const response = await apiClient.post('/api/wallet/withdraw', data);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// For Admin
export const requestGetAdminWithdrawals = async () => {
    try {
        const response = await apiClient.get('/api/wallet/admin/withdrawals');
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const requestApproveWithdrawal = async (id) => {
    try {
        const response = await apiClient.post(`/api/wallet/admin/withdrawals/${id}/approve`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const requestRejectWithdrawal = async (id, note) => {
    try {
        const response = await apiClient.post(`/api/wallet/admin/withdrawals/${id}/reject`, { note });
        return response.data;
    } catch (error) {
        throw error;
    }
};
