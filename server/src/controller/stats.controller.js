const { OK } = require('../core/success.response');
const Booking = require('../models/booking.model');
const User = require('../models/users.model');
const Provider = require('../models/provider.model');
const Vehicle = require('../models/vehicle.model');
const Review = require('../models/review.model');
const Transaction = require('../models/transaction.model');

class StatsController {
    async getOverview(req, res) {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

        const [
            totalUsers,
            newUsersThisMonth,
            newUsersLastMonth,
            totalProviders,
            pendingProviders,
            totalVehicles,
            activeVehicles,
            totalBookings,
            bookingsThisMonth,
            bookingsLastMonth,
            revenueThisMonth,
            revenueLastMonth,
            totalRevenue,
            pendingWithdrawals,
            totalReviews,
            avgRatingResult,
        ] = await Promise.all([
            User.countDocuments({ isAdmin: false }),
            User.countDocuments({ createdAt: { $gte: startOfMonth }, isAdmin: false }),
            User.countDocuments({ createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }, isAdmin: false }),
            Provider.countDocuments({ status: 'approved' }),
            Provider.countDocuments({ status: 'pending' }),
            Vehicle.countDocuments(),
            Vehicle.countDocuments({ isActive: true }),
            Booking.countDocuments({ isDeleted: false }),
            Booking.countDocuments({ createdAt: { $gte: startOfMonth }, isDeleted: false }),
            Booking.countDocuments({ createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }, isDeleted: false }),
            Booking.aggregate([
                { $match: { status: 'completed', createdAt: { $gte: startOfMonth } } },
                { $group: { _id: null, total: { $sum: '$totalPrice' } } },
            ]),
            Booking.aggregate([
                { $match: { status: 'completed', createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
                { $group: { _id: null, total: { $sum: '$totalPrice' } } },
            ]),
            Booking.aggregate([
                { $match: { status: 'completed' } },
                { $group: { _id: null, total: { $sum: '$totalPrice' } } },
            ]),
            Transaction.countDocuments({ type: 'withdrawal', status: 'pending' }),
            Review.countDocuments({ isDeleted: false }),
            Review.aggregate([{ $group: { _id: null, avg: { $avg: '$rating' } } }]),
        ]);

        const revThisM = revenueThisMonth[0]?.total || 0;
        const revLastM = revenueLastMonth[0]?.total || 0;
        const revGrowth = revLastM === 0 ? 100 : ((revThisM - revLastM) / revLastM) * 100;
        const bookGrowth =
            bookingsLastMonth === 0 ? 100 : ((bookingsThisMonth - bookingsLastMonth) / bookingsLastMonth) * 100;
        const userGrowth =
            newUsersLastMonth === 0 ? 100 : ((newUsersThisMonth - newUsersLastMonth) / newUsersLastMonth) * 100;

        new OK({
            message: 'OK',
            metadata: {
                totalUsers,
                newUsersThisMonth,
                userGrowth: +userGrowth.toFixed(1),
                totalProviders,
                pendingProviders,
                totalVehicles,
                activeVehicles,
                totalBookings,
                bookingsThisMonth,
                bookGrowth: +bookGrowth.toFixed(1),
                totalRevenue: totalRevenue[0]?.total || 0,
                revenueThisMonth: revThisM,
                revenueLastMonth: revLastM,
                revenueGrowth: +revGrowth.toFixed(1),
                pendingWithdrawals,
                totalReviews,
                avgRating: +(avgRatingResult[0]?.avg || 0).toFixed(2),
            },
        }).send(res);
    }

    async getRevenueChart(req, res) {
        const months = parseInt(req.query.months) || 12;
        const now = new Date();
        const from = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

        const data = await Booking.aggregate([
            { $match: { status: 'completed', createdAt: { $gte: from } } },
            {
                $group: {
                    _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                    revenue: { $sum: '$totalPrice' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]);

        // Fill missing months with 0
        const result = [];
        for (let i = months - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const year = d.getFullYear();
            const month = d.getMonth() + 1;
            const found = data.find((x) => x._id.year === year && x._id.month === month);
            result.push({
                label: `${month}/${year}`,
                revenue: found?.revenue || 0,
                count: found?.count || 0,
            });
        }

        new OK({ message: 'OK', metadata: result }).send(res);
    }

    async getBookingStatus(req, res) {
        const data = await Booking.aggregate([
            { $match: { isDeleted: false } },
            { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);

        const statusMap = {
            pending: 'Chờ xác nhận',
            confirmed: 'Đã xác nhận',
            preparing: 'Đang chuẩn bị',
            in_progress: 'Đang thuê',
            completed: 'Hoàn thành',
            cancelled: 'Đã hủy',
        };

        const result = data.map((d) => ({ status: d._id, label: statusMap[d._id] || d._id, count: d.count }));
        new OK({ message: 'OK', metadata: result }).send(res);
    }

    async getUserGrowth(req, res) {
        const months = parseInt(req.query.months) || 6;
        const now = new Date();
        const from = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

        const data = await User.aggregate([
            { $match: { createdAt: { $gte: from }, isAdmin: false } },
            {
                $group: {
                    _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]);

        const result = [];
        for (let i = months - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const year = d.getFullYear();
            const month = d.getMonth() + 1;
            const found = data.find((x) => x._id.year === year && x._id.month === month);
            result.push({ label: `${month}/${year}`, count: found?.count || 0 });
        }
        new OK({ message: 'OK', metadata: result }).send(res);
    }

    async getVehicleStats(req, res) {
        const [byType, byFuel, topBookings] = await Promise.all([
            Vehicle.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
            Vehicle.aggregate([{ $group: { _id: '$fuel', count: { $sum: 1 } } }]),
            Vehicle.find({ isActive: true })
                .sort({ totalBookings: -1 })
                .limit(5)
                .select('name brand type totalBookings rating pricePerDay thumbnail'),
        ]);

        const fuelMap = { xang: 'Xăng', dien: 'Điện', hybrid: 'Hybrid' };
        new OK({
            message: 'OK',
            metadata: {
                byType: byType.map((d) => ({ type: d._id || 'Khác', count: d.count })),
                byFuel: byFuel.map((d) => ({ fuel: fuelMap[d._id] || d._id || 'Khác', count: d.count })),
                topBookings,
            },
        }).send(res);
    }

    async getProviderStats(req, res) {
        const [byRegion, byStatus, topProviders] = await Promise.all([
            Provider.aggregate([
                { $match: { status: 'approved' } },
                { $group: { _id: '$region', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 10 },
            ]),
            Provider.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
            Booking.aggregate([
                { $match: { status: 'completed' } },
                { $group: { _id: '$provider', totalRevenue: { $sum: '$totalPrice' }, totalBookings: { $sum: 1 } } },
                { $sort: { totalRevenue: -1 } },
                { $limit: 5 },
                {
                    $lookup: {
                        from: 'providers',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'provider',
                    },
                },
                { $unwind: '$provider' },
                {
                    $project: {
                        name: '$provider.name',
                        region: '$provider.region',
                        totalRevenue: 1,
                        totalBookings: 1,
                    },
                },
            ]),
        ]);

        const statusMap = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' };
        new OK({
            message: 'OK',
            metadata: {
                byRegion: byRegion.map((d) => ({ region: d._id || 'Khác', count: d.count })),
                byStatus: byStatus.map((d) => ({ status: statusMap[d._id] || d._id, count: d.count })),
                topProviders,
            },
        }).send(res);
    }

    async getRatingDistribution(req, res) {
        const data = await Review.aggregate([
            { $match: { isDeleted: false } },
            { $group: { _id: '$rating', count: { $sum: 1 } } },
            { $sort: { _id: -1 } },
        ]);

        const result = [5, 4, 3, 2, 1].map((star) => {
            const found = data.find((d) => d._id === star);
            return { star, count: found?.count || 0 };
        });
        new OK({ message: 'OK', metadata: result }).send(res);
    }

    async getProviderOverview(req, res) {
        const userId = req.user.id;
        const providerDoc = await Provider.findOne({ userId }).lean();
        if (!providerDoc) return new OK({ message: 'OK', metadata: null }).send(res);

        const providerId = providerDoc._id;
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        const months = 6;
        const from6m = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

        const [
            totalVehicles,
            totalBookings,
            bookingsThisMonth,
            bookingsLastMonth,
            activeBookings,
            revenueThis,
            revenueLast,
            totalRevenue,
            avgRatingArr,
            totalReviews,
            ratingDist,
            bookingStatusArr,
            revenueChart,
            topVehicles,
            recentBookings,
        ] = await Promise.all([
            Vehicle.countDocuments({ provider: providerId }),
            Booking.countDocuments({ provider: providerId, isDeleted: false }),
            Booking.countDocuments({ provider: providerId, createdAt: { $gte: startOfMonth }, isDeleted: false }),
            Booking.countDocuments({
                provider: providerId,
                createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
                isDeleted: false,
            }),
            Booking.countDocuments({
                provider: providerId,
                status: { $in: ['pending', 'confirmed', 'preparing', 'in_progress'] },
            }),
            Booking.aggregate([
                { $match: { provider: providerId, status: 'completed', createdAt: { $gte: startOfMonth } } },
                { $group: { _id: null, total: { $sum: '$totalPrice' } } },
            ]),
            Booking.aggregate([
                {
                    $match: {
                        provider: providerId,
                        status: 'completed',
                        createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
                    },
                },
                { $group: { _id: null, total: { $sum: '$totalPrice' } } },
            ]),
            Booking.aggregate([
                { $match: { provider: providerId, status: 'completed' } },
                { $group: { _id: null, total: { $sum: '$totalPrice' } } },
            ]),
            Review.aggregate([
                { $lookup: { from: 'vehicles', localField: 'vehicle', foreignField: '_id', as: 'veh' } },
                { $unwind: '$veh' },
                { $match: { 'veh.provider': providerId, isDeleted: false } },
                { $group: { _id: null, avg: { $avg: '$rating' } } },
            ]),
            Review.aggregate([
                { $lookup: { from: 'vehicles', localField: 'vehicle', foreignField: '_id', as: 'veh' } },
                { $unwind: '$veh' },
                { $match: { 'veh.provider': providerId, isDeleted: false } },
                { $count: 'count' },
            ]),
            Review.aggregate([
                { $lookup: { from: 'vehicles', localField: 'vehicle', foreignField: '_id', as: 'veh' } },
                { $unwind: '$veh' },
                { $match: { 'veh.provider': providerId, isDeleted: false } },
                { $group: { _id: '$rating', count: { $sum: 1 } } },
            ]),
            Booking.aggregate([
                { $match: { provider: providerId, isDeleted: false } },
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            Booking.aggregate([
                { $match: { provider: providerId, status: 'completed', createdAt: { $gte: from6m } } },
                {
                    $group: {
                        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                        revenue: { $sum: '$totalPrice' },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { '_id.year': 1, '_id.month': 1 } },
            ]),
            Vehicle.find({ provider: providerId })
                .sort({ totalBookings: -1 })
                .limit(5)
                .select('name brand type totalBookings rating pricePerDay thumbnail'),
            Booking.find({ provider: providerId, isDeleted: false })
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('user', 'fullName')
                .populate('vehicle', 'name thumbnail'),
        ]);

        // Fill revenue chart
        const revenueChartFilled = [];
        for (let i = months - 1; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const year = d.getFullYear();
            const month = d.getMonth() + 1;
            const found = revenueChart.find((x) => x._id.year === year && x._id.month === month);
            revenueChartFilled.push({
                label: `${month}/${year}`,
                revenue: found?.revenue || 0,
                count: found?.count || 0,
            });
        }

        const statusMap = {
            pending: 'Chờ xác nhận',
            confirmed: 'Đã xác nhận',
            preparing: 'Đang chuẩn bị',
            in_progress: 'Đang thuê',
            completed: 'Hoàn thành',
            cancelled: 'Đã hủy',
        };
        const ratingDistFilled = [5, 4, 3, 2, 1].map((star) => ({
            star,
            count: ratingDist.find((d) => d._id === star)?.count || 0,
        }));

        const revThisM = revenueThis[0]?.total || 0;
        const revLastM = revenueLast[0]?.total || 0;
        const revGrowth = revLastM === 0 ? 100 : ((revThisM - revLastM) / revLastM) * 100;
        const bookGrowth =
            bookingsLastMonth === 0 ? 100 : ((bookingsThisMonth - bookingsLastMonth) / bookingsLastMonth) * 100;

        new OK({
            message: 'OK',
            metadata: {
                provider: providerDoc,
                kpi: {
                    totalVehicles,
                    totalBookings,
                    bookingsThisMonth,
                    bookGrowth: +bookGrowth.toFixed(1),
                    activeBookings,
                    totalRevenue: totalRevenue[0]?.total || 0,
                    revenueThisMonth: revThisM,
                    revenueLastMonth: revLastM,
                    revenueGrowth: +revGrowth.toFixed(1),
                    avgRating: +(avgRatingArr[0]?.avg || 0).toFixed(2),
                    totalReviews: totalReviews[0]?.count || 0,
                },
                revenueChart: revenueChartFilled,
                bookingStatus: bookingStatusArr.map((d) => ({
                    status: d._id,
                    label: statusMap[d._id] || d._id,
                    count: d.count,
                })),
                ratingDist: ratingDistFilled,
                topVehicles,
                recentBookings,
            },
        }).send(res);
    }
}

module.exports = new StatsController();
