const mongoose = require('mongoose');

const voucherSchema = new mongoose.Schema(
    {
        code: { type: String, required: true, unique: true, uppercase: true, trim: true },
        description: { type: String },

        // percent = % discount, fixed = flat VND amount
        type: { type: String, enum: ['percent', 'fixed'], required: true },
        value: { type: Number, required: true }, // % or VND

        minOrderValue: { type: Number, default: 0 },
        maxDiscount: { type: Number }, // cap for percent type (VND)

        usageLimit: { type: Number, default: 0 }, // 0 = unlimited
        usedCount: { type: Number, default: 0 },

        startDate: { type: Date }, // Ngày bắt đầu hiệu lực (tùy chọn)
        expiryDate: { type: Date, required: true }, // Hết hiệu lực đến cuối ngày này
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true },
);

module.exports = mongoose.model('Voucher', voucherSchema);
