const express = require('express');
const router = express.Router();
const { asyncHandler, authUser, authAdmin } = require('../auth/checkAuth');
const ReviewController = require('../controller/review.controller');

/* Public: lấy đánh giá của xe */
router.get('/vehicle/:vehicleId', asyncHandler(ReviewController.getVehicleReviews.bind(ReviewController)));

/* Protected: kiểm tra quyền đánh giá */
router.get('/can-review/:bookingId', authUser, asyncHandler(ReviewController.checkCanReview.bind(ReviewController)));
router.get('/booking/:bookingId', authUser, asyncHandler(ReviewController.getByBooking.bind(ReviewController)));

/* Protected: tạo đánh giá */
router.post('/', authUser, asyncHandler(ReviewController.createReview.bind(ReviewController)));

/* Admin */
router.get('/admin/all', authAdmin, asyncHandler(ReviewController.adminGetAll.bind(ReviewController)));
router.patch(
    '/admin/:id/toggle',
    authAdmin,
    asyncHandler(ReviewController.adminToggleVisibility.bind(ReviewController)),
);
router.delete('/admin/:id', authAdmin, asyncHandler(ReviewController.adminDeleteReview.bind(ReviewController)));

module.exports = router;
