const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true, index: true },
        type: {
            type: String,
            enum: [
                'booking_confirmed', 'booking_cancelled', 'booking_completed',
                'kyc_approved', 'kyc_rejected',
                'provider_approved', 'provider_rejected',
                'withdrawal_approved', 'withdrawal_rejected',
                'review_received', 'general',
            ],
            default: 'general',
        },
        title: { type: String, required: true },
        body: { type: String, required: true },
        link: { type: String }, // Frontend route to navigate to on click
        isRead: { type: Boolean, default: false, index: true },
    },
    { timestamps: true },
);

module.exports = mongoose.model('Notification', notificationSchema);
