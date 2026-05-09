const express = require('express');
const router = express.Router();
const { asyncHandler, authUser, authProvider } = require('../auth/checkAuth');
const ChatController = require('../controller/chat.controller');

// Customer: tạo hoặc lấy conversation
router.post('/conversations', authUser, asyncHandler(ChatController.getOrCreateConversation.bind(ChatController)));

// Lấy danh sách conversations (cả customer và provider đều dùng - middleware tự phân biệt)
router.get('/conversations', authUser, asyncHandler(ChatController.getMyConversations.bind(ChatController)));

// Lịch sử messages
router.get('/:conversationId/messages', authUser, asyncHandler(ChatController.getMessages.bind(ChatController)));

module.exports = router;
