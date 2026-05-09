const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
    {
        // 🔹 Người thuê
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'user',
            required: true,
        },

        // 🔹 Xe
        vehicle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'vehicle',
            required: true,
        },

        // 🔹 Nhà cung cấp
        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'provider',
            required: true,
        },

        // 🔹 Thời gian thuê
        startDate: {
            type: Date,
            required: true,
        },

        endDate: {
            type: Date,
            required: true,
        },

        totalDays: Number,

        // 🔹 Giá
        pricePerDay: {
            type: Number,
            required: true,
        },

        totalPrice: {
            type: Number,
            required: true,
        },

        // 🔥 ĐẶT CỌC
        depositPercent: {
            type: Number,
            default: 30, // % cọc
        },

        depositAmount: {
            type: Number,
            required: true,
        },

        remainingAmount: {
            type: Number,
            required: true,
        },

        // 🔹 Trạng thái đơn
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'preparing', 'in_progress', 'completed', 'cancelled'],
            default: 'pending',
        },

        // 🔥 TRẠNG THÁI THANH TOÁN
        paymentStatus: {
            type: String,
            enum: ['pending', 'deposited', 'paid', 'failed'],
            default: 'pending',
        },

        paymentMethod: {
            type: String,
            enum: ['momo', 'vnpay', 'wallet'],
            default: 'momo',
        },

        // 🔹 Thông tin nhận xe
        pickupLocation: String,
        returnLocation: String,

        // 🔹 Voucher áp dụng
        voucherCode: { type: String },
        discountAmount: { type: Number, default: 0 },

        // 🔹 GPLX
        driverLicenseImage: String,

        // 🔹 Ghi chú
        note: String,

        // 🔹 Trạng thái xóa mềm
        isDeleted: {
            type: Boolean,
            default: false,
        },

        // 🔹 Đã đánh giá
        isReviewed: {
            type: Boolean,
            default: false,
        },

        // 🔹 Hủy đơn & hoàn tiền
        cancelledAt: Date,
        cancelledBy: {
            type: String,
            enum: ['user', 'provider', 'admin'],
        },
        cancelReason: String,
        refundAmount: {
            type: Number,
            default: 0,
        },
        penaltyPercent: {
            type: Number,
            default: 0,
        },
        penaltyAmount: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    },
);

// 🔥 index check trùng lịch
bookingSchema.index({ vehicle: 1, startDate: 1, endDate: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
