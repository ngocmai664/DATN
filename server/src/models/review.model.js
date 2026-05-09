const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
    {
        // 🔹 Người đánh giá
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'user',
            required: true,
        },

        // 🔹 Xe được đánh giá
        vehicle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'vehicle',
            required: true,
        },

        // 🔹 Booking liên quan (QUAN TRỌNG)
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'booking',
            required: true,
        },

        // 🔹 Số sao
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5,
        },

        // 🔹 Nội dung đánh giá
        comment: {
            type: String,
            trim: true,
        },

        // 🔹 Ảnh (optional)
        images: [String],

        // 🔹 Trạng thái
        isEdited: {
            type: Boolean,
            default: false,
        },

        isDeleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    },
);

// 🔥 Mỗi booking chỉ được đánh giá 1 lần
reviewSchema.index({ booking: 1 }, { unique: true });

// 🔥 Query nhanh theo xe
reviewSchema.index({ vehicle: 1 });

module.exports = mongoose.model('Review', reviewSchema);
