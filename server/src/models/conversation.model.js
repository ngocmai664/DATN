const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
    {
        booking: { type: mongoose.Schema.Types.ObjectId, ref: 'booking' },
        customer: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
        provider: { type: mongoose.Schema.Types.ObjectId, ref: 'provider', required: true },
        lastMessage: { type: String, default: '' },
        lastMessageAt: { type: Date, default: Date.now },
        unread: {
            customer: { type: Number, default: 0 },
            provider: { type: Number, default: 0 },
        },
    },
    { timestamps: true },
);

// One conversation per booking between customer-provider pair
conversationSchema.index({ booking: 1 }, { sparse: true });
conversationSchema.index({ customer: 1, provider: 1 });

module.exports = mongoose.model('conversation', conversationSchema);
