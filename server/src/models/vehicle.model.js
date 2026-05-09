const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
    {
        // 🔹 Thông tin cơ bản
        name: {
            type: String,
            required: true,
            trim: true,
        },

        brand: {
            type: String,
            index: true,
        },

        type: {
            type: String,
            enum: ['SUV', 'Sedan', 'Hatchback', 'Truck', 'Van'],
            index: true,
        },

        // 🔹 Thông số xe
        seat: {
            type: Number,
            default: 4,
        },

        transmission: {
            type: String,
            enum: ['automatic', 'manual'],
        },

        fuel: {
            type: String,
            enum: ['xang', 'dien', 'hybrid'],
        },

        year: Number,
        color: String,

        // 🔹 Giá thuê
        pricePerDay: {
            type: Number,
            required: true,
            index: true,
        },

        discount: {
            type: Number,
            default: 0,
        },

        // 🔹 Hình ảnh
        thumbnail: {
            type: String,
            required: true,
        },

        images: [String],

        // 🔹 Địa điểm
        location: {
            type: String,
            required: true,
            index: true,
        },

        // 🔹 Các điểm đón/trả xe (nhiều địa điểm cụ thể)
        pickupLocations: {
            type: [String],
            default: [],
        },

        // 🔹 Trạng thái
        status: {
            type: String,
            enum: ['available', 'booked', 'maintenance'],
            default: 'available',
        },

        // 🔹 Mô tả
        description: String,

        // 🔹 Đánh giá
        rating: {
            type: Number,
            default: 0,
        },

        totalReviews: {
            type: Number,
            default: 0,
        },

        // 🔹 Thống kê (phục vụ TOP + AI)
        totalBookings: {
            type: Number,
            default: 0,
        },

        totalFavorites: {
            type: Number,
            default: 0,
        },

        views: {
            type: Number,
            default: 0,
        },

        // 🔹 Hiển thị
        isFeatured: {
            type: Boolean,
            default: false,
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        // 🔹 Liên kết nhà cung cấp
        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'provider',
            required: true,
        },
    },
    {
        timestamps: true,
    },
);

// 🔥 FULL TEXT SEARCH
vehicleSchema.index({
    name: 'text',
    brand: 'text',
    location: 'text',
});

module.exports = mongoose.model('vehicle', vehicleSchema);
