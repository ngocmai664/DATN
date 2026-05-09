const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
    {
        conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'conversation', required: true, index: true },
        sender: { type: mongoose.Schema.Types.ObjectId, required: true },
        senderRole: { type: String, enum: ['customer', 'provider'], required: true },
        senderName: { type: String },
        text: { type: String, required: true, trim: true },
        readAt: { type: Date, default: null },
    },
    { timestamps: true },
);

module.exports = mongoose.model('message', messageSchema);
