const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const REGIONS = [
    'Hà Nội', 'Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ',
    'Bình Dương', 'Đồng Nai', 'Long An', 'Quảng Ninh', 'Nha Trang',
    'Huế', 'Vũng Tàu', 'Buôn Ma Thuột', 'Đà Lạt', 'Khác',
];

const providerSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'user', required: true },
        // Thông tin cá nhân / doanh nghiệp
        name: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String, required: true },
        // Thông tin hoạt động
        address: { type: String, required: true },
        region: { type: String, required: true },
        description: { type: String, default: '' },
        // Giấy tờ (lưu URL Cloudinary)
        idCardUrl: { type: String, default: '' },          // CCCD/CMND
        businessLicenseUrl: { type: String, default: '' }, // Giấy phép KD (optional)
        // Trạng thái
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        note: { type: String, default: '' }, // Lý do từ chối của admin
    },
    { timestamps: true },
);

module.exports = mongoose.model('provider', providerSchema);
