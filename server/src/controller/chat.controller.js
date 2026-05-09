const { OK, Created } = require('../core/success.response');
const Conversation = require('../models/conversation.model');
const Message = require('../models/message.model');
const Provider = require('../models/provider.model');

class ChatController {
    // Customer hoặc provider tạo conversation (hoặc lấy lại nếu đã có)
    async getOrCreateConversation(req, res) {
        const { providerId, bookingId } = req.body;
        const customerId = req.user.id;

        let conv = await Conversation.findOne({
            customer: customerId,
            provider: providerId,
            ...(bookingId ? { booking: bookingId } : {}),
        })
            .populate('provider', 'name avatar')
            .populate('customer', 'fullName avatar');

        if (!conv) {
            conv = await Conversation.create({
                customer: customerId,
                provider: providerId,
                ...(bookingId ? { booking: bookingId } : {}),
            });
            conv = await conv.populate('provider', 'name avatar');
            conv = await conv.populate('customer', 'fullName avatar');
        }

        new OK({ message: 'OK', metadata: conv }).send(res);
    }

    // Danh sách conversation của customer
    async getMyConversations(req, res) {
        const userId = req.user.id;
        const role = req.query.role || 'customer';

        let filter = {};
        if (role === 'provider') {
            // JWT chứa user._id, nhưng conversation.provider lưu provider model _id
            // => phải tìm provider doc qua userId
            const providerDoc = await Provider.findOne({ userId }).lean();
            if (!providerDoc) {
                return new OK({ message: 'OK', metadata: [] }).send(res);
            }
            filter = { provider: providerDoc._id };
        } else {
            filter = { customer: userId };
        }

        const conversations = await Conversation.find(filter)
            .populate('customer', 'fullName avatar')
            .populate('provider', 'name avatar')
            .populate('booking', 'startDate endDate')
            .sort({ lastMessageAt: -1 });

        new OK({ message: 'OK', metadata: conversations }).send(res);
    }

    // Lịch sử tin nhắn của 1 conversation
    async getMessages(req, res) {
        const { conversationId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const skip = (page - 1) * limit;

        const messages = await Message.find({ conversation: conversationId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        new OK({ message: 'OK', metadata: messages.reverse() }).send(res);
    }
}

module.exports = new ChatController();
