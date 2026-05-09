import { apiClient } from './axiosClient';

/** Tạo hoặc lấy lại conversation (customer gọi) */
export const requestGetOrCreateConversation = (providerId, bookingId) =>
    apiClient.post('/api/chat/conversations', { providerId, bookingId });

/** Danh sách conversations của current user */
export const requestGetConversations = (role = 'customer') =>
    apiClient.get('/api/chat/conversations', { params: { role } });

/** Lịch sử tin nhắn của 1 conversation */
export const requestGetMessages = (conversationId, page = 1) =>
    apiClient.get(`/api/chat/${conversationId}/messages`, { params: { page, limit: 60 } });
