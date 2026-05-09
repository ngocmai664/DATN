const Review = require('../models/review.model');
const Booking = require('../models/booking.model');
const Vehicle = require('../models/vehicle.model');
const { NotFoundError, BadRequestError, ForbiddenError } = require('../core/error.response');

class ReviewService {
    /* ── Kiểm tra người dùng có thể đánh giá không ── */
    async checkCanReview(userId, bookingId) {
        const booking = await Booking.findOne({ _id: bookingId, user: userId, status: 'completed' });
        if (!booking) return { canReview: false, reason: 'Đơn hàng chưa hoàn thành hoặc không tồn tại' };

        const existing = await Review.findOne({ booking: bookingId });
        if (existing) return { canReview: false, reason: 'Bạn đã đánh giá đơn thuê này rồi' };

        return { canReview: true, vehicleId: booking.vehicle };
    }

    /* ── Lấy đánh giá của user theo bookingId ── */
    async getByBooking(userId, bookingId) {
        const review = await Review.findOne({ booking: bookingId })
            .populate('user', 'fullName name avatar')
            .populate('vehicle', 'name thumbnail brand')
            .lean();
        return review || null;
    }

    /* ── Tạo đánh giá ── */
    async createReview(userId, { bookingId, rating, comment, images = [] }) {
        const booking = await Booking.findOne({ _id: bookingId, user: userId, status: 'completed' });
        if (!booking) throw new BadRequestError('Đơn hàng chưa hoàn thành hoặc không tìm thấy');

        const existing = await Review.findOne({ booking: bookingId });
        if (existing) throw new BadRequestError('Bạn đã đánh giá đơn thuê này rồi');

        const review = await Review.create({
            user: userId,
            vehicle: booking.vehicle,
            booking: bookingId,
            rating,
            comment,
            images,
        });

        // Cập nhật rating trung bình của xe
        await this._updateVehicleRating(booking.vehicle);

        // Đánh dấu booking đã được đánh giá
        await Booking.findByIdAndUpdate(bookingId, { isReviewed: true });

        return await Review.findById(review._id)
            .populate('user', 'fullName name avatar')
            .populate('vehicle', 'name thumbnail');
    }

    /* ── Lấy tất cả đánh giá của một xe ── */
    async getVehicleReviews(vehicleId, { page = 1, limit = 10 } = {}) {
        const skip = (page - 1) * limit;
        const [reviews, total] = await Promise.all([
            Review.find({ vehicle: vehicleId, isDeleted: false })
                .populate('user', 'fullName name avatar')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),
            Review.countDocuments({ vehicle: vehicleId, isDeleted: false }),
        ]);

        const stats = await Review.aggregate([
            {
                $match: {
                    vehicle: require('mongoose').Types.ObjectId.createFromHexString(vehicleId.toString()),
                    isDeleted: false,
                },
            },
            { $group: { _id: null, avg: { $avg: '$rating' }, total: { $sum: 1 } } },
        ]);

        return {
            reviews,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / limit),
            avgRating: stats[0]?.avg ?? 0,
        };
    }

    /* ── Cập nhật rating cho xe ── */
    async _updateVehicleRating(vehicleId) {
        const agg = await Review.aggregate([
            { $match: { vehicle: vehicleId, isDeleted: false } },
            { $group: { _id: null, avg: { $avg: '$rating' }, total: { $sum: 1 } } },
        ]);
        const avg = agg[0]?.avg ?? 0;
        const total = agg[0]?.total ?? 0;
        await Vehicle.findByIdAndUpdate(vehicleId, { rating: parseFloat(avg.toFixed(1)), totalReviews: total });
    }
    /* ── Admin: Get all reviews ── */
    async adminGetAll(filters = {}) {
        const query = {};
        if (filters.rating) query.rating = Number(filters.rating);

        let reviews = await Review.find(query)
            .populate('user', 'fullName email avatar')
            .populate('vehicle', 'name brand thumbnail')
            .sort({ createdAt: -1 })
            .lean();

        if (filters.search) {
            const q = filters.search.toLowerCase();
            reviews = reviews.filter(
                (r) =>
                    (r.user?.fullName || '').toLowerCase().includes(q) ||
                    (r.vehicle?.name || '').toLowerCase().includes(q) ||
                    (r.comment || '').toLowerCase().includes(q),
            );
        }

        if (filters.hidden === 'true') reviews = reviews.filter((r) => r.isDeleted);
        else if (filters.hidden === 'false') reviews = reviews.filter((r) => !r.isDeleted);

        return reviews;
    }

    async adminToggleVisibility(reviewId) {
        const review = await Review.findById(reviewId);
        if (!review) throw new Error('Không tìm thấy đánh giá');
        review.isDeleted = !review.isDeleted;
        await review.save();
        // Recompute vehicle rating
        await this._updateVehicleRating(review.vehicle);
        return review;
    }

    async adminDeleteReview(reviewId) {
        const review = await Review.findByIdAndDelete(reviewId);
        if (!review) throw new Error('Không tìm thấy đánh giá');
        await this._updateVehicleRating(review.vehicle);
        return review;
    }
}

module.exports = new ReviewService();
