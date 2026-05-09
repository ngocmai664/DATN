const { OK, Created } = require('../core/success.response');
const ReviewService = require('../services/review.service');

class ReviewController {
    async checkCanReview(req, res) {
        const userId = req.user.id;
        const { bookingId } = req.params;
        const data = await ReviewService.checkCanReview(userId, bookingId);
        new OK({ message: 'Kiểm tra thành công', metadata: data }).send(res);
    }

    async getByBooking(req, res) {
        const userId = req.user.id;
        const { bookingId } = req.params;
        const data = await ReviewService.getByBooking(userId, bookingId);
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    async createReview(req, res) {
        const userId = req.user.id;
        const data = await ReviewService.createReview(userId, req.body);
        new Created({ message: 'Đánh giá thành công', metadata: data }).send(res);
    }

    async getVehicleReviews(req, res) {
        const { vehicleId } = req.params;
        const data = await ReviewService.getVehicleReviews(vehicleId, req.query);
        new OK({ message: 'Lấy đánh giá thành công', metadata: data }).send(res);
    }

    async adminGetAll(req, res) {
        const data = await ReviewService.adminGetAll(req.query);
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    async adminToggleVisibility(req, res) {
        const data = await ReviewService.adminToggleVisibility(req.params.id);
        new OK({ message: 'Cập nhật thành công', metadata: data }).send(res);
    }

    async adminDeleteReview(req, res) {
        const data = await ReviewService.adminDeleteReview(req.params.id);
        new OK({ message: 'Đã xóa', metadata: data }).send(res);
    }
}

module.exports = new ReviewController();
