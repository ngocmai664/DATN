const Voucher = require('../models/voucher.model');
const { BadRequestError, NotFoundError } = require('../core/error.response');

class VoucherService {
    /* Admin: create */
    async create(data) {
        const exists = await Voucher.findOne({ code: data.code.toUpperCase() });
        if (exists) throw new BadRequestError('Mã voucher đã tồn tại');
        return await Voucher.create(data);
    }

    /* Admin: get all */
    async getAll() {
        return await Voucher.find().sort({ createdAt: -1 }).lean();
    }

    /* Admin: update */
    async update(id, data) {
        const voucher = await Voucher.findByIdAndUpdate(id, data, { new: true });
        if (!voucher) throw new NotFoundError('Voucher không tồn tại');
        return voucher;
    }

    /* Admin: delete */
    async deleteVoucher(id) {
        const v = await Voucher.findByIdAndDelete(id);
        if (!v) throw new NotFoundError('Voucher không tồn tại');
        return v;
    }

    /* Public: get active vouchers (for display to customers) */
    async getActiveVouchers() {
        const now = new Date();
        // Set now to start of day for startDate comparison
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);

        return await Voucher.find({
            isActive: true,
            expiryDate: { $gte: now }, // haven't expired yet
            $or: [
                { startDate: { $exists: false } },
                { startDate: null },
                { startDate: { $lte: now } },
            ],
            $or: [
                { usageLimit: 0 },
                { $expr: { $lt: ['$usedCount', '$usageLimit'] } },
            ],
        })
            .select('code description type value minOrderValue maxDiscount usageLimit usedCount startDate expiryDate')
            .sort({ expiryDate: 1 })
            .lean();
    }

    /* Public: validate — returns discount amount for a given order total */
    async validate(code, orderTotal) {
        const voucher = await Voucher.findOne({ code: code.toUpperCase(), isActive: true });
        if (!voucher) throw new BadRequestError('Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa');

        const now = new Date();

        // Check startDate: voucher chưa bắt đầu
        if (voucher.startDate && voucher.startDate > now) {
            throw new BadRequestError('Mã giảm giá chưa đến ngày áp dụng');
        }

        // Check expiryDate: so sánh đến CUỐI ngày hết hạn (23:59:59)
        const expiry = new Date(voucher.expiryDate);
        expiry.setHours(23, 59, 59, 999);
        if (expiry < now) throw new BadRequestError('Mã giảm giá đã hết hạn');

        if (voucher.usageLimit > 0 && voucher.usedCount >= voucher.usageLimit)
            throw new BadRequestError('Mã giảm giá đã hết lượt sử dụng');
        if (orderTotal < voucher.minOrderValue)
            throw new BadRequestError(`Đơn hàng tối thiểu ${voucher.minOrderValue.toLocaleString('vi-VN')}đ để áp dụng mã này`);

        let discountAmount = 0;
        if (voucher.type === 'percent') {
            discountAmount = Math.round(orderTotal * voucher.value / 100);
            if (voucher.maxDiscount) discountAmount = Math.min(discountAmount, voucher.maxDiscount);
        } else {
            discountAmount = Math.min(voucher.value, orderTotal);
        }

        return {
            voucher,
            discountAmount,
            finalPrice: orderTotal - discountAmount,
        };
    }

    /* Internal: apply (increment usedCount) */
    async apply(code) {
        await Voucher.findOneAndUpdate({ code: code.toUpperCase() }, { $inc: { usedCount: 1 } });
    }
}

module.exports = new VoucherService();
