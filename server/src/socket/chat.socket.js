const Message = require('../models/message.model');
const Conversation = require('../models/conversation.model');

module.exports = function registerChatSocket(io) {
    io.on('connection', (socket) => {
        // Join a conversation room
        socket.on('join_conversation', ({ conversationId }) => {
            socket.join(conversationId);
        });

        // Leave a conversation room
        socket.on('leave_conversation', ({ conversationId }) => {
            socket.leave(conversationId);
        });

        // Send a message
        socket.on('send_message', async ({ conversationId, senderId, senderRole, senderName, text }) => {
            try {
                if (!text?.trim()) return;

                const msg = await Message.create({
                    conversation: conversationId,
                    sender: senderId,
                    senderRole,
                    senderName,
                    text: text.trim(),
                });

                // Update conversation last message + unread count
                const unreadField = senderRole === 'customer' ? 'unread.provider' : 'unread.customer';
                await Conversation.findByIdAndUpdate(conversationId, {
                    lastMessage: text.trim(),
                    lastMessageAt: new Date(),
                    $inc: { [unreadField]: 1 },
                });

                // Broadcast to all in the room
                io.to(conversationId).emit('new_message', {
                    _id: msg._id,
                    conversation: conversationId,
                    sender: senderId,
                    senderRole,
                    senderName,
                    text: msg.text,
                    createdAt: msg.createdAt,
                    readAt: null,
                });
            } catch (err) {
                console.error('[Socket send_message error]', err.message);
                socket.emit('chat_error', { message: 'Gửi tin nhắn thất bại' });
            }
        });

        // Mark messages as read
        socket.on('mark_read', async ({ conversationId, role }) => {
            try {
                const now = new Date();
                await Message.updateMany(
                    { conversation: conversationId, senderRole: { $ne: role }, readAt: null },
                    { readAt: now },
                );
                const unreadField = role === 'customer' ? 'unread.customer' : 'unread.provider';
                await Conversation.findByIdAndUpdate(conversationId, { [unreadField]: 0 });

                socket.to(conversationId).emit('messages_read', { conversationId, role, readAt: now });
            } catch (err) {
                console.error('[Socket mark_read error]', err.message);
            }
        });
    });
};
