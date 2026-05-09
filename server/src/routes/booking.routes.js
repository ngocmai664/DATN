const express = require('express');
const router = express.Router();
const { asyncHandler, authUser, authAdmin } = require('../auth/checkAuth');
const BookingController = require('../controller/booking.controller');

/* Preview price doesn't necessarily need auth, but could */
router.post('/preview', asyncHandler(BookingController.previewPrice.bind(BookingController)));

/* Get booked dates for a vehicle — public */
router.get('/vehicle/:vehicleId/booked-dates', asyncHandler(BookingController.getVehicleBookedDates.bind(BookingController)));

/* Create booking needs auth */
router.post('/', authUser, asyncHandler(BookingController.createBooking.bind(BookingController)));

router.get('/vnpay/return', asyncHandler(BookingController.vnpayReturn.bind(BookingController)));

router.get('/momo/ipn', asyncHandler(BookingController.momoIpn.bind(BookingController)));
// POST: MoMo server-to-server IPN notification
router.post('/momo/ipn', asyncHandler(BookingController.momoIpn.bind(BookingController)));

router.get('/provider/my-bookings', authUser, asyncHandler(BookingController.getProviderBookings.bind(BookingController)));
router.put('/provider/:id/status', authUser, asyncHandler(BookingController.updateBookingStatus.bind(BookingController)));
router.post('/:id/pay-remaining', authUser, asyncHandler(BookingController.payRemaining.bind(BookingController)));
router.post('/:id/pay-deposit', authUser, asyncHandler(BookingController.payDeposit.bind(BookingController)));

router.get('/user/my-bookings', authUser, asyncHandler(BookingController.getUserBookings.bind(BookingController)));

/* Cancel booking */
router.get('/:id/cancel-preview', authUser, asyncHandler(BookingController.previewCancelBooking.bind(BookingController)));
router.post('/:id/cancel', authUser, asyncHandler(BookingController.cancelBooking.bind(BookingController)));

/* Get booking by ID */
router.get('/:id', authUser, asyncHandler(BookingController.getBookingById.bind(BookingController)));

/* Admin routes */
router.get('/admin/all', authAdmin, asyncHandler(BookingController.adminGetAllBookings.bind(BookingController)));
router.put('/admin/:id/status', authAdmin, asyncHandler(BookingController.adminUpdateBookingStatus.bind(BookingController)));

module.exports = router;
