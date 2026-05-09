const { OK, Created } = require('../core/success.response');
const BookingService = require('../services/booking.service');

class BookingController {
    /* POST /api/bookings/preview */
    async previewPrice(req, res) {
        const { vehicleId, startDate, endDate } = req.body;
        const data = await BookingService.previewPrice({ vehicleId, startDate, endDate });
        new OK({ message: 'Tính giá thành công', metadata: data }).send(res);
    }

    /* GET /api/bookings/vehicle/:vehicleId/booked-dates */
    async getVehicleBookedDates(req, res) {
        const { vehicleId } = req.params;
        const data = await BookingService.getVehicleBookedDates(vehicleId);
        new OK({ message: 'Lấy lịch đặt xe thành công', metadata: data }).send(res);
    }

    /* POST /api/bookings */
    async createBooking(req, res) {
        const userId = req.user.id;
        const bookingData = req.body;

        const data = await BookingService.createBooking(userId, bookingData);

        new Created({ message: 'Tạo đơn hàng thành công', metadata: data }).send(res);
    }

    async vnpayReturn(req, res) {
        const { vnp_OrderInfo, vnp_ResponseCode } = req.query;
        if (vnp_ResponseCode === '00') {
            const idCart = vnp_OrderInfo.split(' ')[4];
            const order = await BookingService.vnpayReturn(idCart);
            res.redirect(`http://localhost:5173/orders/${order._id}?status=vnpay`);
        } else {
            return;
        }
    }

    async momoIpn(req, res) {
        // MoMo gửi cả redirect (GET) và IPN (POST) về cùng endpoint
        // orderId có dạng: MOMO_{bookingId}_{timestamp}
        const { orderId, resultCode } = req.query.orderId ? req.query : req.body;
        try {
            const order = await BookingService.handleMoMoIPN(orderId, resultCode);
            if (res.headersSent) return;
            res.redirect(`http://localhost:5173/orders/${order._id}?status=momo&result=${resultCode}`);
        } catch (err) {
            console.error('[MoMo IPN Error]', err.message);
            res.redirect(`http://localhost:5173/orders?error=momo_failed`);
        }
    }

    async getBookingById(req, res) {
        const bookingId = req.params.id;
        const data = await BookingService.getBookingById(bookingId);
        new OK({ message: 'Lấy thông tin đơn hàng thành công', metadata: data }).send(res);
    }

    async getProviderBookings(req, res) {
        const userId = req.user.id;
        const filters = req.query;
        const data = await BookingService.getProviderBookings(userId, filters);
        new OK({ message: 'Lấy danh sách đơn hàng thành công', metadata: data }).send(res);
    }

    async updateBookingStatus(req, res) {
        const userId = req.user.id;
        const bookingId = req.params.id;
        const { status } = req.body;
        const data = await BookingService.updateBookingStatus(userId, bookingId, status);
        new OK({ message: 'Cập nhật trạng thái thành công', metadata: data }).send(res);
    }

    async payRemaining(req, res) {
        const userId = req.user.id;
        const bookingId = req.params.id;
        const { paymentMethod } = req.body;
        const data = await BookingService.createRemainingPayment(userId, bookingId, paymentMethod);
        new OK({ message: 'Tạo URL thanh toán thành công', metadata: data.paymentUrl }).send(res);
    }

    async payDeposit(req, res) {
        const userId = req.user.id;
        const bookingId = req.params.id;
        const { paymentMethod } = req.body;
        const data = await BookingService.createDepositPayment(userId, bookingId, paymentMethod);
        new OK({ message: 'Tạo URL thanh toán cọc thành công', metadata: data.paymentUrl }).send(res);
    }
    async getUserBookings(req, res) {
        const userId = req.user.id;
        const data = await BookingService.getUserBookings(userId);
        new OK({ message: 'Lấy lịch sử thành công', metadata: data }).send(res);
    }

    /* GET /api/bookings/:id/cancel-preview */
    async previewCancelBooking(req, res) {
        const userId = req.user.id;
        const bookingId = req.params.id;
        const data = await BookingService.previewCancelBooking(userId, bookingId);
        new OK({ message: 'Xem trước chính sách hủy', metadata: data }).send(res);
    }

    /* POST /api/bookings/:id/cancel */
    async cancelBooking(req, res) {
        const userId = req.user.id;
        const bookingId = req.params.id;
        const { reason } = req.body;
        const data = await BookingService.cancelBooking(userId, bookingId, reason);
        new OK({ message: 'Hủy đơn thành công', metadata: data }).send(res);
    }

    // Admin endpoints
    async adminGetAllBookings(req, res) {
        const filters = req.query;
        const data = await BookingService.adminGetAllBookings(filters);
        new OK({ message: 'Lấy danh sách đơn thuê thành công', metadata: data }).send(res);
    }

    async adminUpdateBookingStatus(req, res) {
        const bookingId = req.params.id;
        const { status } = req.body;
        const data = await BookingService.adminUpdateBookingStatus(bookingId, status);
        new OK({ message: 'Cập nhật trạng thái thành công', metadata: data }).send(res);
    }
}

module.exports = new BookingController();
