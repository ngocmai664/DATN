const mongoose = require('mongoose');

const Schema = mongoose.Schema;

const modelUser = new Schema(
    {
        fullName: { type: String, require: true },
        email: { type: String, require: true },
        password: { type: String, require: true },
        isAdmin: { type: Boolean, default: false },
        isProvider: { type: Boolean, default: false }, // Nhà cung cấp xe
        providerStatus: { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none' },
        address: { type: String, require: false, default: '' },
        phone: { type: String, require: false, default: '' },
        birthDay: { type: Date, require: false, default: null },
        typeLogin: { type: String, enum: ['email', 'google'] },
        // Xác thực danh tính (KYC)
        idCardFront: { type: String, default: '' },
        idCardBack: { type: String, default: '' },
        drivingLicense: { type: String, default: '' },
        kycStatus: { type: String, enum: ['none', 'pending', 'approved', 'rejected'], default: 'none' },
        kycNote: { type: String, default: '' },
        
        avatar: { type: String, require: false, default: '' },
        balance: { type: Number, default: 0 },             // Doanh thu provider (có thể rút)
        walletCredit: { type: Number, default: 0 },         // Tiền hoàn cọc (chỉ dùng đặt xe, kông rút)
        favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'vehicle' }],
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('user', modelUser);
