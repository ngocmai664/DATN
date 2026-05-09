const cron = require('node-cron');
const Booking = require('../models/booking.model');

/**
 * Cron Jobs cho hệ thống đặt xe
 *
 * 1. Khi đến startDate → chuyển từ confirmed/preparing → in_progress
 * 2. Khi đến endDate   → chuyển từ in_progress → completed
 * 3. Đơn pending quá 30 phút chưa thanh toán → tự động hủy
 */

function startBookingCronJobs() {
    // ─── Chạy mỗi phút ──────────────────────────────────────────────────
    cron.schedule('* * * * *', async () => {
        const now = new Date();

        try {
            // 1. Đến giờ nhận xe → chuyển sang in_progress
            const startResult = await Booking.updateMany(
                {
                    status: { $in: ['confirmed', 'preparing'] },
                    startDate: { $lte: now },
                    isDeleted: false,
                },
                {
                    $set: { status: 'in_progress' },
                },
            );

            if (startResult.modifiedCount > 0) {
                console.log(`[CRON] ✅ ${startResult.modifiedCount} đơn chuyển sang "đang thuê" (in_progress)`);
            }

            // 2. Hết giờ thuê → chuyển sang completed
            const endResult = await Booking.updateMany(
                {
                    status: 'in_progress',
                    endDate: { $lte: now },
                    isDeleted: false,
                },
                {
                    $set: { status: 'completed' },
                },
            );

            if (endResult.modifiedCount > 0) {
                console.log(`[CRON] 🏁 ${endResult.modifiedCount} đơn chuyển sang "hoàn thành" (completed)`);
            }

            // 3. Đơn pending quá 30 phút → tự động hủy
            const expireTime = new Date(now.getTime() - 30 * 60 * 1000); // 30 phút trước
            const expireResult = await Booking.updateMany(
                {
                    status: 'pending',
                    paymentStatus: 'pending',
                    createdAt: { $lte: expireTime },
                    isDeleted: false,
                },
                {
                    $set: {
                        status: 'cancelled',
                        cancelledBy: 'admin',
                        cancelReason: 'Tự động hủy - quá 30 phút chưa thanh toán',
                        cancelledAt: now,
                    },
                },
            );

            if (expireResult.modifiedCount > 0) {
                console.log(`[CRON] ❌ ${expireResult.modifiedCount} đơn pending quá hạn đã tự động hủy`);
            }
        } catch (err) {
            console.error('[CRON] Lỗi cron job booking:', err.message);
        }
    });

    console.log('[CRON] 🕐 Booking cron jobs đã khởi động (chạy mỗi phút)');
}

module.exports = startBookingCronJobs;
