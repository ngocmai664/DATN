const Booking = require('../models/booking.model');
const Vehicle = require('../models/vehicle.model');
const Provider = require('../models/provider.model');
const User = require('../models/users.model');
const Transaction = require('../models/transaction.model');
const VoucherService = require('./voucher.service');
const NotificationService = require('./notification.service');
const { BadRequestError, NotFoundError } = require('../core/error.response');
const { VNPay, ignoreLogger, ProductCode, VnpLocale, dateFormat } = require('vnpay');
const crypto = require('crypto');
const https = require('https');

function generatePayID() {
    // Tạo ID thanh toán bao gồm cả giây để tránh trùng lặp
    const now = new Date();
    const timestamp = now.getTime();
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const milliseconds = now.getMilliseconds().toString().padStart(3, '0');
    return `PAY${timestamp}${seconds}${milliseconds}`;
}

class BookingService {
    /* Helper: Calculate Pricing */
    _calculatePrice(startDate, endDate, vehicle) {
        const start = new Date(startDate);
        const end = new Date(endDate);

        if (start >= end) {
            throw new BadRequestError('Ngày kết thúc phải sau ngày bắt đầu');
        }

        // Calculate total days (ceiling to round up partial days like 1.5 days -> 2)
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const totalDays = diffDays > 0 ? diffDays : 1;

        // Apply discount if any
        const discountedPrice = Math.round(vehicle.pricePerDay * (1 - (vehicle.discount || 0) / 100));

        const totalPrice = totalDays * discountedPrice;

        // 30% deposit
        const depositPercent = 30;
        const depositAmount = Math.round(totalPrice * (depositPercent / 100));
        const remainingAmount = totalPrice - depositAmount;

        return {
            totalDays,
            pricePerDay: discountedPrice,
            totalPrice,
            depositPercent,
            depositAmount,
            remainingAmount,
        };
    }

    /* 1. Calculate price without saving (for Preview) */
    async previewPrice({ vehicleId, startDate, endDate }) {
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) throw new NotFoundError('Không tìm thấy xe');

        return this._calculatePrice(startDate, endDate, vehicle);
    }

    /* 2. Create booking */
    async createBooking(
        userId,
        { vehicleId, startDate, endDate, paymentMethod, pickupLocation, returnLocation, note, voucherCode },
    ) {
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) throw new NotFoundError('Không tìm thấy xe');
        if (vehicle.status !== 'available') throw new BadRequestError('Xe này hiện không sẵn sàng cho thuê');

        // Check scheduling collision — include all active statuses
        const collision = await Booking.findOne({
            vehicle: vehicleId,
            status: { $in: ['pending', 'confirmed', 'preparing', 'in_progress'] },
            $or: [{ startDate: { $lte: new Date(endDate) }, endDate: { $gte: new Date(startDate) } }],
        });

        if (collision) {
            const startFmt = new Date(collision.startDate).toLocaleDateString('vi-VN');
            const endFmt = new Date(collision.endDate).toLocaleDateString('vi-VN');
            throw new BadRequestError(
                `Xe đã được thuê từ ${startFmt} đến ${endFmt}. Vui lòng chọn khoảng thời gian khác.`,
            );
        }

        const pricing = this._calculatePrice(startDate, endDate, vehicle);

        // Validate & apply voucher if provided
        let discountAmount = 0;
        let appliedVoucherCode = null;
        if (voucherCode) {
            try {
                const voucherResult = await VoucherService.validate(voucherCode, pricing.totalPrice);
                discountAmount = voucherResult.discountAmount;
                appliedVoucherCode = voucherCode.toUpperCase();
                // Áp dụng giảm giá lên TOÀN BỘ tổng tiền
                pricing.totalPrice = pricing.totalPrice - discountAmount;
                // Tính lại tiền cọc và tiền còn lại dựa trên tổng tiền ĐÃ GIẢM
                pricing.depositAmount = Math.round((pricing.totalPrice * pricing.depositPercent) / 100);
                pricing.remainingAmount = pricing.totalPrice - pricing.depositAmount;
                if (pricing.remainingAmount < 0) pricing.remainingAmount = 0;
            } catch (err) {
                throw new BadRequestError(err.message || 'Mã voucher không hợp lệ');
            }
        }

        const newBooking = await Booking.create({
            user: userId,
            vehicle: vehicleId,
            provider: vehicle.provider,
            startDate,
            endDate,
            ...pricing,
            paymentMethod: paymentMethod,
            paymentStatus: 'pending',
            status: 'pending',
            pickupLocation,
            returnLocation,
            note,
            voucherCode: appliedVoucherCode,
            discountAmount,
        });

        // 🔔 Thông báo cho khách hàng
        const startFmtShort = new Date(startDate).toLocaleDateString('vi-VN');
        NotificationService.notify({
            userId,
            type: 'booking_confirmed',
            title: 'Tạo đơn thành công!',
            body: `Đơn thuê ${vehicle.name} từ ${startFmtShort} đã được tạo. Vui lòng hoàn tất thanh toán cọc.`,
            link: `/orders/${newBooking._id}`,
        });
        // 🔔 Thông báo cho chủ xe
        const providerUser = await Provider.findById(vehicle.provider).select('userId').lean();
        if (providerUser?.userId) {
            NotificationService.notify({
                userId: providerUser.userId,
                type: 'booking_confirmed',
                title: 'Bạn có đơn thuê mới!',
                body: `Khách đã đặt xe ${vehicle.name} từ ${startFmtShort}. Hãy kiểm tra và xác nhận đơn.`,
                link: `/provider/orders`,
            });
        }

        // --- Xử lý thanh toán bằng Số dư ví hoàn cọc ---
        if (paymentMethod === 'wallet') {
            const bookingUser = await User.findById(userId);
            if (!bookingUser || (bookingUser.walletCredit || 0) < pricing.depositAmount) {
                await newBooking.deleteOne(); // Xoá booking đã tạo tạm
                throw new BadRequestError('Số dư ví không đủ để thanh toán cọc');
            }

            // Trừ ví
            bookingUser.walletCredit -= pricing.depositAmount;
            await bookingUser.save();

            // Cập nhật trạng thái
            newBooking.paymentStatus = 'deposited';
            newBooking.status = 'confirmed';
            await newBooking.save();

            // Ghi nhận lịch sử giao dịch
            await Transaction.create({
                user: userId,
                amount: pricing.depositAmount,
                type: 'wallet_payment', // Use a standard string or just 'commission' if deposit_payment doesn't exist. Actually type is string.
                status: 'completed',
                booking: newBooking._id,
                note: 'Thanh toán cọc bằng ví hoàn tiền',
            });

            // Trừ lượt dùng voucher
            if (appliedVoucherCode) await VoucherService.apply(appliedVoucherCode);

            // Return empty url để frontend tự sang trang chi tiết
            return null; // Frontend sẽ bắt case (!paymentUrl) -> success
        }

        if (paymentMethod === 'vnpay') {
            const vnpay = new VNPay({
                tmnCode: 'DH2F13SW',
                secureSecret: '7VJPG70RGPOWFO47VSBT29WPDYND0EJG',
                vnpayHost: 'https://sandbox.vnpayment.vn',
                testMode: true, // tùy chọn
                hashAlgorithm: 'SHA512', // tùy chọn
                loggerFn: ignoreLogger, // tùy chọn
            });
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const vnpayResponse = await vnpay.buildPaymentUrl({
                vnp_Amount: pricing.depositAmount, //
                vnp_IpAddr: '127.0.0.1', //
                vnp_TxnRef: `${newBooking._id} + ${generatePayID()}`, // Sử dụng paymentId thay vì singlePaymentId
                vnp_OrderInfo: `Thanh toan don hang ${newBooking._id}`,
                vnp_OrderType: ProductCode.Other,
                vnp_ReturnUrl: `http://localhost:3000/api/bookings/vnpay/return`, //
                vnp_Locale: VnpLocale.VN, // 'vn' hoặc 'en'
                vnp_CreateDate: dateFormat(new Date()), // tùy chọn, mặc định là hiện tại
                vnp_ExpireDate: dateFormat(tomorrow), // tùy chọn
            });

            await newBooking.save();

            // Trừ lượt dùng voucher
            if (appliedVoucherCode) await VoucherService.apply(appliedVoucherCode);

            return vnpayResponse;
        }
        if (paymentMethod === 'momo') {
            return new Promise(async (resolve, reject) => {
                const accessKey = 'F8BBA842ECF85';
                const secretKey = 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
                const partnerCode = 'MOMO';
                // Đặt bookingId vào orderId để dễ extract khi MoMo redirect về
                const orderId = `MOMO_${newBooking._id}_${Date.now()}`;
                const requestId = orderId;
                const orderInfo = `Thanh toan don hang ${newBooking._id}`;
                const redirectUrl = 'http://localhost:3000/api/bookings/momo/ipn';
                const ipnUrl = 'http://localhost:3000/api/bookings/momo/ipn';
                const requestType = 'payWithMethod';
                const amount = pricing.depositAmount;
                const extraData = '';

                const rawSignature =
                    'accessKey=' +
                    accessKey +
                    '&amount=' +
                    amount +
                    '&extraData=' +
                    extraData +
                    '&ipnUrl=' +
                    ipnUrl +
                    '&orderId=' +
                    orderId +
                    '&orderInfo=' +
                    orderInfo +
                    '&partnerCode=' +
                    partnerCode +
                    '&redirectUrl=' +
                    redirectUrl +
                    '&requestId=' +
                    requestId +
                    '&requestType=' +
                    requestType;

                const signature = crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');

                const requestBody = JSON.stringify({
                    partnerCode,
                    partnerName: 'Test',
                    storeId: 'MomoTestStore',
                    requestId,
                    amount,
                    orderId,
                    orderInfo,
                    redirectUrl,
                    ipnUrl,
                    lang: 'vi',
                    requestType,
                    autoCapture: true,
                    extraData,
                    orderGroupId: '',
                    signature,
                });

                const options = {
                    hostname: 'test-payment.momo.vn',
                    port: 443,
                    path: '/v2/gateway/api/create',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Content-Length': Buffer.byteLength(requestBody),
                    },
                };

                const req = https.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => {
                        data += chunk;
                    });
                    res.on('end', () => {
                        try {
                            if (appliedVoucherCode) VoucherService.apply(appliedVoucherCode).catch(() => {});
                            resolve(JSON.parse(data));
                        } catch (err) {
                            reject(err);
                        }
                    });
                });

                req.on('error', (e) => reject(e));
                req.write(requestBody);
                req.end();
            });
        }
        // Create booking

        // Chỗ này bạn sẽ gọi service tạo link thanh toán VNPay / MoMo
        // Trả về booking details và link payment (dummy cho request này)
        const paymentUrl = `#dummy-payment-link-for-${newBooking._id}`;

        return {
            booking: newBooking,
            paymentUrl,
        };
    }

    async vnpayReturn(idCart) {
        const order = await Booking.findById(idCart);
        if (!order) throw new NotFoundError('Không tìm thấy đơn hàng');
        const wasDeposit = order.status === 'pending';
        if (wasDeposit) {
            order.paymentStatus = 'deposited';
            order.status = 'confirmed';
        } else {
            order.paymentStatus = 'paid';
        }
        await order.save();

        // 🔔 Thông báo khach hàng thanh toán thành công
        NotificationService.notify({
            userId: order.user,
            type: 'booking_confirmed',
            title: wasDeposit ? 'Thanh toán cọc thành công!' : 'Thanh toán hoàn tất!',
            body: wasDeposit
                ? `Đơn thuê #${String(order._id).slice(-8).toUpperCase()} đã được xác nhận. Chúc bạn có chuyến đi vui vẻ!`
                : `Bạn đã thanh toán đủ cho đơn thuê #${String(order._id).slice(-8).toUpperCase()}.`,
            link: `/orders/${order._id}`,
        });

        return order;
    }

    async handleMoMoIPN(orderId, resultCode) {
        // orderId có dạng: MOMO_{bookingId}_{timestamp}
        // Extract bookingId (MongoDB ObjectId = 24 hex chars)
        const parts = orderId ? orderId.split('_') : [];
        const bookingId = parts[1]; // index 1 after split by '_'

        if (!bookingId || bookingId.length !== 24) {
            throw new Error(`Không tìm thấy booking ID hợp lệ trong orderId: ${orderId}`);
        }

        // resultCode = 0: thanh toán thành công; khác 0: thất bại
        const isSuccess = String(resultCode) === '0';

        const order = await Booking.findById(bookingId);
        if (!order) throw new NotFoundError('Không tìm thấy đơn hàng');

        if (isSuccess) {
            const wasDeposit = order.status === 'pending';
            if (wasDeposit) {
                order.paymentStatus = 'deposited';
                order.status = 'confirmed';
            } else {
                order.paymentStatus = 'paid';
            }
            await order.save();

            // 🔔 Thông báo khách hàng
            NotificationService.notify({
                userId: order.user,
                type: 'booking_confirmed',
                title: wasDeposit ? 'Thanh toán cọc thành công!' : 'Thanh toán hoàn tất!',
                body: wasDeposit
                    ? `Đơn thuê #${String(order._id).slice(-8).toUpperCase()} đã được xác nhận. Chúc bạn có chuyến đi vui vẻ!`
                    : `Bạn đã thanh toán đủ cho đơn thuê #${String(order._id).slice(-8).toUpperCase()}.`,
                link: `/orders/${order._id}`,
            });
        }

        return order;
    }

    async getBookingById(bookingId) {
        const booking = await Booking.findById(bookingId)
            .populate('vehicle')
            .populate('provider', 'name email phone avatar')
            .populate('user', 'name email phone avatar');

        if (!booking) throw new NotFoundError('Không tìm thấy đơn hàng');
        return booking;
    }

    async getProviderBookings(userId, filters = {}) {
        const provider = await Provider.findOne({ userId });
        if (!provider) throw new NotFoundError('Không tìm thấy thông tin nhà cung cấp');

        const match = { provider: provider._id };
        if (filters.status && filters.status !== 'all') match.status = filters.status;

        return await Booking.find(match)
            .populate('vehicle', 'name thumbnail brand year licensePlate')
            .populate('user', 'name phone email avatar')
            .sort({ createdAt: -1 });
    }

    async getUserBookings(userId) {
        return await Booking.find({ user: userId })
            .populate('vehicle', 'name thumbnail brand type year')
            .populate('provider', 'name')
            .sort({ createdAt: -1 })
            .select('-__v');
    }

    async updateBookingStatus(userId, bookingId, status) {
        const provider = await Provider.findOne({ userId });
        if (!provider) throw new NotFoundError('Không tìm thấy thông tin nhà cung cấp');

        const booking = await Booking.findOne({ _id: bookingId, provider: provider._id });
        if (!booking) throw new NotFoundError('Không tìm thấy đơn hàng');

        // Logic chia sẻ doanh thu khi hoàn thành cuốc xe
        if (status === 'completed' && booking.status !== 'completed') {
            const providerEarning = Math.round(booking.totalPrice * 0.85);

            // Cộng tiền vào số dư của Provider
            await User.findByIdAndUpdate(provider.userId, {
                $inc: { balance: providerEarning },
            });

            // Ghi nhận giao dịch
            await Transaction.create({
                user: provider.userId,
                amount: providerEarning,
                type: 'commission',
                status: 'completed',
                booking: booking._id,
            });
        }

        booking.status = status;
        await booking.save();

        // 🔔 Thông báo cho khách hàng về thay đổi trạng thái
        const STATUS_MSG = {
            confirmed: { title: 'Đơn thuê được xác nhận!', body: 'Chủ xe đã xác nhận đơn của bạn.' },
            preparing: { title: 'Xe đang được chuẩn bị!', body: 'Chủ xe đang chuẩn bị xe cho bạn nhận.' },
            in_progress: {
                title: 'Chuyến thuê đã bắt đầu!',
                body: 'Xe đã được bàn giao. Chúc bạn có chuyến đi vui vẻ!',
            },
            completed: {
                title: 'Chuyến thuê hoàn thành!',
                body: 'Cảm ơn bạn đã sử dụng dịch vụ. Đừng quên đánh giá xe nhé!',
            },
            cancelled: { title: 'Chủ xe đã hủy đơn!', body: 'Rất tiếc, chủ xe đã huỷ đơn thuê của bạn.' },
        };
        const msg = STATUS_MSG[status];
        if (msg) {
            NotificationService.notify({
                userId: booking.user,
                type:
                    status === 'cancelled'
                        ? 'booking_cancelled'
                        : status === 'completed'
                          ? 'booking_completed'
                          : 'booking_confirmed',
                title: msg.title,
                body: msg.body,
                link: `/orders/${booking._id}`,
            });
        }

        return booking;
    }

    async createRemainingPayment(userId, bookingId, paymentMethod) {
        const booking = await Booking.findOne({ _id: bookingId, user: userId });
        if (!booking) throw new NotFoundError('Không tìm thấy đơn hàng');
        if (booking.status !== 'preparing') throw new BadRequestError('Chưa thể thanh toán phần còn lại lúc này');

        if (paymentMethod === 'vnpay') {
            const vnpay = new VNPay({
                tmnCode: 'DH2F13SW',
                secureSecret: '7VJPG70RGPOWFO47VSBT29WPDYND0EJG',
                vnpayHost: 'https://sandbox.vnpayment.vn',
                testMode: true,
                hashAlgorithm: 'SHA512',
                loggerFn: ignoreLogger,
            });
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const vnpayResponse = await vnpay.buildPaymentUrl({
                vnp_Amount: booking.remainingAmount,
                vnp_IpAddr: '127.0.0.1',
                vnp_TxnRef: `${booking._id} + ${generatePayID()}`,
                vnp_OrderInfo: `Thanh toan don hang ${booking._id}`,
                vnp_OrderType: ProductCode.Other,
                vnp_ReturnUrl: `http://localhost:3000/api/bookings/vnpay/return`,
                vnp_Locale: VnpLocale.VN,
                vnp_CreateDate: dateFormat(new Date()),
                vnp_ExpireDate: dateFormat(tomorrow),
            });
            return { paymentUrl: vnpayResponse };
        }

        if (paymentMethod === 'momo') {
            return new Promise(async (resolve, reject) => {
                const accessKey = 'F8BBA842ECF85';
                const secretKey = 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
                const partnerCode = 'MOMO';
                // Đặt bookingId vào orderId
                const orderId = `MOMO_${booking._id}_${Date.now()}`;
                const requestId = orderId;
                const orderInfo = `Thanh toan don hang ${booking._id}`;
                const redirectUrl = 'http://localhost:3000/api/bookings/momo/ipn';
                const ipnUrl = 'http://localhost:3000/api/bookings/momo/ipn';
                const requestType = 'payWithMethod';
                const amount = booking.remainingAmount;
                const extraData = '';

                const rawSignature =
                    'accessKey=' +
                    accessKey +
                    '&amount=' +
                    amount +
                    '&extraData=' +
                    extraData +
                    '&ipnUrl=' +
                    ipnUrl +
                    '&orderId=' +
                    orderId +
                    '&orderInfo=' +
                    orderInfo +
                    '&partnerCode=' +
                    partnerCode +
                    '&redirectUrl=' +
                    redirectUrl +
                    '&requestId=' +
                    requestId +
                    '&requestType=' +
                    requestType;
                const signature = crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');

                const requestBody = JSON.stringify({
                    partnerCode,
                    partnerName: 'Test',
                    storeId: 'MomoTestStore',
                    requestId,
                    amount,
                    orderId,
                    orderInfo,
                    redirectUrl,
                    ipnUrl,
                    lang: 'vi',
                    requestType,
                    autoCapture: true,
                    extraData,
                    orderGroupId: '',
                    signature,
                });

                const options = {
                    hostname: 'test-payment.momo.vn',
                    port: 443,
                    path: '/v2/gateway/api/create',
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(requestBody) },
                };

                const req = https.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => (data += chunk));
                    res.on('end', () => {
                        try {
                            resolve({ paymentUrl: JSON.parse(data).payUrl });
                        } catch (err) {
                            reject(err);
                        }
                    });
                });
                req.on('error', (e) => reject(e));
                req.write(requestBody);
                req.end();
            });
        }
        throw new BadRequestError('Phương thức thanh toán không hợp lệ');
    }

    async createDepositPayment(userId, bookingId, paymentMethod) {
        const booking = await Booking.findOne({ _id: bookingId, user: userId });
        if (!booking) throw new NotFoundError('Không tìm thấy đơn hàng');
        if (booking.status !== 'pending') throw new BadRequestError('Đơn hàng không ở trạng thái chờ thanh toán cọc');
        if (booking.paymentStatus !== 'pending') throw new BadRequestError('Đơn hàng đã được thanh toán cọc');

        const pm = paymentMethod || booking.paymentMethod;

        if (pm === 'wallet') {
            const bookingUser = await User.findById(userId);
            if (!bookingUser || (bookingUser.walletCredit || 0) < booking.depositAmount) {
                throw new BadRequestError('Số dư ví không đủ để thanh toán cọc');
            }
            bookingUser.walletCredit -= booking.depositAmount;
            await bookingUser.save();

            booking.paymentStatus = 'deposited';
            booking.status = 'confirmed';
            await booking.save();

            await Transaction.create({
                user: userId,
                amount: booking.depositAmount,
                type: 'wallet_payment',
                status: 'completed',
                booking: booking._id,
                note: 'Thanh toán cọc bằng ví hoàn tiền',
            });

            NotificationService.notify({
                userId,
                type: 'booking_confirmed',
                title: 'Thanh toán cọc thành công!',
                body: `Đơn thuê #${String(booking._id).slice(-8).toUpperCase()} đã được xác nhận. Chúc bạn có chuyến đi vui vẻ!`,
                link: `/orders/${booking._id}`,
            });

            return { paymentUrl: null };
        }

        if (pm === 'vnpay') {
            const vnpay = new VNPay({
                tmnCode: 'DH2F13SW',
                secureSecret: '7VJPG70RGPOWFO47VSBT29WPDYND0EJG',
                vnpayHost: 'https://sandbox.vnpayment.vn',
                testMode: true,
                hashAlgorithm: 'SHA512',
                loggerFn: ignoreLogger,
            });
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const vnpayResponse = await vnpay.buildPaymentUrl({
                vnp_Amount: booking.depositAmount,
                vnp_IpAddr: '127.0.0.1',
                vnp_TxnRef: `${booking._id} + ${generatePayID()}`,
                vnp_OrderInfo: `Thanh toan don hang ${booking._id}`,
                vnp_OrderType: ProductCode.Other,
                vnp_ReturnUrl: `http://localhost:3000/api/bookings/vnpay/return`,
                vnp_Locale: VnpLocale.VN,
                vnp_CreateDate: dateFormat(new Date()),
                vnp_ExpireDate: dateFormat(tomorrow),
            });
            return { paymentUrl: vnpayResponse };
        }

        if (pm === 'momo') {
            return new Promise(async (resolve, reject) => {
                const accessKey = 'F8BBA842ECF85';
                const secretKey = 'K951B6PE1waDMi640xX08PD3vg6EkVlz';
                const partnerCode = 'MOMO';
                const orderId = `MOMO_${booking._id}_${Date.now()}`;
                const requestId = orderId;
                const orderInfo = `Thanh toan don hang ${booking._id}`;
                const redirectUrl = 'http://localhost:3000/api/bookings/momo/ipn';
                const ipnUrl = 'http://localhost:3000/api/bookings/momo/ipn';
                const requestType = 'payWithMethod';
                const amount = booking.depositAmount;
                const extraData = '';

                const rawSignature =
                    'accessKey=' + accessKey +
                    '&amount=' + amount +
                    '&extraData=' + extraData +
                    '&ipnUrl=' + ipnUrl +
                    '&orderId=' + orderId +
                    '&orderInfo=' + orderInfo +
                    '&partnerCode=' + partnerCode +
                    '&redirectUrl=' + redirectUrl +
                    '&requestId=' + requestId +
                    '&requestType=' + requestType;

                const signature = crypto.createHmac('sha256', secretKey).update(rawSignature).digest('hex');

                const requestBody = JSON.stringify({
                    partnerCode, partnerName: 'Test', storeId: 'MomoTestStore',
                    requestId, amount, orderId, orderInfo, redirectUrl, ipnUrl,
                    lang: 'vi', requestType, autoCapture: true, extraData,
                    orderGroupId: '', signature,
                });

                const options = {
                    hostname: 'test-payment.momo.vn',
                    port: 443,
                    path: '/v2/gateway/api/create',
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(requestBody) },
                };

                const req = https.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => (data += chunk));
                    res.on('end', () => {
                        try {
                            resolve({ paymentUrl: JSON.parse(data).payUrl });
                        } catch (err) {
                            reject(err);
                        }
                    });
                });
                req.on('error', (e) => reject(e));
                req.write(requestBody);
                req.end();
            });
        }

        throw new BadRequestError('Phương thức thanh toán không hợp lệ');
    }

    // ─── Vehicle booked dates (public) ────────────────────────────────────
    async getVehicleBookedDates(vehicleId) {
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) throw new NotFoundError('Không tìm thấy xe');

        const bookings = await Booking.find({
            vehicle: vehicleId,
            status: { $in: ['pending', 'confirmed', 'preparing', 'in_progress'] },
            endDate: { $gte: new Date() }, // only future / ongoing bookings
        })
            .select('startDate endDate status')
            .sort({ startDate: 1 })
            .lean();

        return bookings.map((b) => ({
            startDate: b.startDate,
            endDate: b.endDate,
            status: b.status,
        }));
    }

    // ─── Cancellation Policy ─────────────────────────────────────────────
    /*
     * Chính sách huỷ:
     *  • Trước 24h so với giờ nhận xe   → Hoàn 100% tiền cọc (miễn phí)
     *  • Trước 6h – 24h                → Hoàn 90% tiền cọc (phạt 10%)
     *  • Dưới 6h                        → Hoàn 70% tiền cọc (phạt 30%)
     *  • Đã nhận xe / đang thuê         → Không cho phép hủy
     */
    _calculateCancelPenalty(booking) {
        const now = new Date();
        const startDate = new Date(booking.startDate);
        const hoursUntilStart = (startDate - now) / (1000 * 60 * 60);

        // Đã nhận xe hoặc đang thuê → không cho hủy
        if (booking.status === 'in_progress') {
            return { canCancel: false, reason: 'Không thể hủy khi đang trong chuyến thuê' };
        }
        if (booking.status === 'completed') {
            return { canCancel: false, reason: 'Đơn đã hoàn thành, không thể hủy' };
        }
        if (booking.status === 'cancelled') {
            return { canCancel: false, reason: 'Đơn đã được hủy trước đó' };
        }

        // Tính tiền đã thanh toán
        const paidAmount =
            booking.paymentStatus === 'paid'
                ? booking.totalPrice
                : booking.paymentStatus === 'deposited'
                  ? booking.depositAmount
                  : 0;

        let penaltyPercent = 0;
        let tier = '';

        if (hoursUntilStart > 24) {
            penaltyPercent = 0;
            tier = 'free';
        } else if (hoursUntilStart >= 6) {
            penaltyPercent = 10;
            tier = 'low';
        } else if (hoursUntilStart > 0) {
            penaltyPercent = 30;
            tier = 'high';
        } else {
            // Đã qua giờ nhận xe
            return { canCancel: false, reason: 'Đã quá giờ nhận xe, không thể hủy đơn' };
        }

        const penaltyAmount = Math.round(paidAmount * (penaltyPercent / 100));
        const refundAmount = paidAmount - penaltyAmount;

        return {
            canCancel: true,
            tier,
            hoursUntilStart: Math.max(0, Math.round(hoursUntilStart * 10) / 10),
            paidAmount,
            penaltyPercent,
            penaltyAmount,
            refundAmount,
        };
    }

    /* Preview cancel — xem trước phí huỷ */
    async previewCancelBooking(userId, bookingId) {
        const booking = await Booking.findOne({ _id: bookingId, user: userId });
        if (!booking) throw new NotFoundError('Không tìm thấy đơn hàng');

        return this._calculateCancelPenalty(booking);
    }

    /* Cancel booking — khách hàng tự hủy */
    async cancelBooking(userId, bookingId, reason) {
        const booking = await Booking.findOne({ _id: bookingId, user: userId });
        if (!booking) throw new NotFoundError('Không tìm thấy đơn hàng');

        const result = this._calculateCancelPenalty(booking);
        if (!result.canCancel) {
            throw new BadRequestError(result.reason);
        }

        // Cập nhật booking
        booking.status = 'cancelled';
        booking.cancelledAt = new Date();
        booking.cancelledBy = 'user';
        booking.cancelReason = reason || 'Khách hàng tự hủy';
        booking.refundAmount = result.refundAmount;
        booking.penaltyPercent = result.penaltyPercent;
        booking.penaltyAmount = result.penaltyAmount;
        await booking.save();

        // 🔔 Thông báo cho chủ xe khi khách huỷ
        const providerDoc = await Provider.findById(booking.provider).select('userId').lean();
        if (providerDoc?.userId) {
            NotificationService.notify({
                userId: providerDoc.userId,
                type: 'booking_cancelled',
                title: 'Khách hàng đã hủy đơn!',
                body: `Đơn thuê #${String(booking._id).slice(-8).toUpperCase()} bị huỷ: ${booking.cancelReason || 'Không rõ lý do'}.`,
                link: `/provider/orders`,
            });
        }
        // 🔔 Thông báo cho chính khách hàng
        NotificationService.notify({
            userId,
            type: 'booking_cancelled',
            title: 'Hủy đơn thành công',
            body:
                result.refundAmount > 0
                    ? `Đã hủy đơn. Bạn được hoàn ${result.refundAmount.toLocaleString('vi-VN')}đ vào tài khoản.`
                    : 'Đã hủy đơn. Không có khoản tiền được hoàn.',
            link: `/orders/${booking._id}`,
        });

        if (result.refundAmount > 0) {
            // Hoàn tiền vào VÍ TÍN DỤNG — chỉ dùng đặt xe lần sau, không rút ra được
            await User.findByIdAndUpdate(userId, {
                $inc: { walletCredit: result.refundAmount },
            });

            // Ghi nhận giao dịch hoàn tiền
            await Transaction.create({
                user: userId,
                amount: result.refundAmount,
                type: 'commission',
                status: 'completed',
                booking: booking._id,
                note: `Hoàn tiền hủy đơn vào ví (phạt ${result.penaltyPercent}%)`,
            });
        }

        return {
            booking,
            refundAmount: result.refundAmount,
            penaltyPercent: result.penaltyPercent,
            penaltyAmount: result.penaltyAmount,
        };
    }

    // ─── Admin Methods ───────────────────────────────────────────────────
    async adminGetAllBookings(filters = {}) {
        const query = { isDeleted: false };

        if (filters.status && filters.status !== 'all') {
            query.status = filters.status;
        }
        if (filters.paymentStatus && filters.paymentStatus !== 'all') {
            query.paymentStatus = filters.paymentStatus;
        }
        if (filters.search) {
            // search will be done via populate filter on JS side
        }

        const bookings = await Booking.find(query)
            .populate('user', 'fullName email phone avatar')
            .populate('vehicle', 'name brand thumbnail location')
            .populate({ path: 'provider', populate: { path: 'userId', select: 'fullName email' } })
            .sort({ createdAt: -1 })
            .lean();

        if (filters.search) {
            const q = filters.search.toLowerCase();
            return bookings.filter(
                (b) =>
                    (b.user?.fullName || '').toLowerCase().includes(q) ||
                    (b.user?.email || '').toLowerCase().includes(q) ||
                    (b.vehicle?.name || '').toLowerCase().includes(q),
            );
        }

        return bookings;
    }

    async adminUpdateBookingStatus(bookingId, status) {
        const validStatuses = ['pending', 'confirmed', 'preparing', 'in_progress', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            throw new BadRequestError('Trạng thái không hợp lệ');
        }
        const booking = await Booking.findById(bookingId);
        if (!booking) throw new BadRequestError('Đơn thuê không tồn tại');
        booking.status = status;
        await booking.save();
        return booking;
    }
}

module.exports = new BookingService();
