const Vehicle = require('../models/vehicle.model');
const Provider = require('../models/provider.model');
const { NotFoundError, BadRequestError } = require('../core/error.response');

class VehicleService {
    /* Get provider's own vehicles */
    async getMyVehicles(userId, { search, status, type } = {}) {
        const provider = await Provider.findOne({ userId, status: 'approved' });
        if (!provider) throw new BadRequestError('Tài khoản chưa được duyệt nhà cung cấp.');

        const query = { provider: provider._id };
        if (status && ['available', 'booked', 'maintenance'].includes(status)) query.status = status;
        if (type) query.type = type;

        let list = await Vehicle.find(query).sort({ createdAt: -1 });
        if (search) {
            const q = search.toLowerCase();
            list = list.filter(v =>
                v.name?.toLowerCase().includes(q) ||
                v.brand?.toLowerCase().includes(q) ||
                v.location?.toLowerCase().includes(q)
            );
        }
        return { provider, vehicles: list };
    }

    /* Add a new vehicle */
    async create(userId, data) {
        const provider = await Provider.findOne({ userId, status: 'approved' });
        if (!provider) throw new BadRequestError('Tài khoản chưa được duyệt nhà cung cấp.');
        const vehicle = await Vehicle.create({ ...data, provider: provider._id });
        return vehicle;
    }

    /* Update a vehicle (only owner) */
    async update(userId, vehicleId, data) {
        const provider = await Provider.findOne({ userId, status: 'approved' });
        if (!provider) throw new BadRequestError('Tài khoản chưa được duyệt nhà cung cấp.');

        const vehicle = await Vehicle.findOne({ _id: vehicleId, provider: provider._id });
        if (!vehicle) throw new NotFoundError('Không tìm thấy xe hoặc bạn không có quyền chỉnh sửa.');

        Object.assign(vehicle, data);
        await vehicle.save();
        return vehicle;
    }

    /* Delete a vehicle (only owner) */
    async remove(userId, vehicleId) {
        const provider = await Provider.findOne({ userId, status: 'approved' });
        if (!provider) throw new BadRequestError('Tài khoản chưa được duyệt nhà cung cấp.');

        const vehicle = await Vehicle.findOneAndDelete({ _id: vehicleId, provider: provider._id });
        if (!vehicle) throw new NotFoundError('Không tìm thấy xe hoặc bạn không có quyền xóa.');
        return vehicle;
    }

    /* ── Admin / public: Get all vehicles ── */
    async getAll({ search, status, type, location, brand, seat, fuel, transmission, minPrice, maxPrice, rating, isFeatured } = {}) {
        const query = {};
        if (status) query.status = status;
        if (type) query.type = type;
        if (location) query.location = new RegExp(location, 'i');
        if (brand) query.brand = new RegExp(brand, 'i');
        if (seat) query.seat = parseInt(seat, 10);
        if (fuel) query.fuel = fuel;
        if (transmission) query.transmission = transmission;
        if (isFeatured !== undefined) query.isFeatured = isFeatured === 'true' || isFeatured === true;
        if (rating) query.rating = { $gte: parseFloat(rating) };

        // Handle price range
        if (minPrice || maxPrice) {
            query.pricePerDay = {};
            if (minPrice) query.pricePerDay.$gte = parseInt(minPrice, 10);
            if (maxPrice) query.pricePerDay.$lte = parseInt(maxPrice, 10);
        }

        let list = await Vehicle.find(query).populate('provider', 'name phone').sort({ createdAt: -1 });
        if (search) {
            const q = search.toLowerCase();
            list = list.filter(v =>
                v.name?.toLowerCase().includes(q) ||
                v.brand?.toLowerCase().includes(q)
            );
        }
        return list;
    }

    /* ── Admin / public: Get single vehicle by ID ── */
    async getById(id) {
        const vehicle = await Vehicle.findById(id).populate('provider', 'name phone region description');
        if (!vehicle) throw new NotFoundError('Không tìm thấy xe');
        return vehicle;
    }

    // ─── Admin Methods ────────────────────────────────────────────────────
    async adminGetAll(filters = {}) {
        const query = {};
        if (filters.status) query.status = filters.status;
        if (filters.type) query.type = filters.type;
        if (filters.isActive !== undefined) query.isActive = filters.isActive === 'true' || filters.isActive === true;

        let list = await Vehicle.find(query)
            .populate({ path: 'provider', select: 'name phone region' })
            .sort({ createdAt: -1 })
            .lean();

        if (filters.search) {
            const q = filters.search.toLowerCase();
            list = list.filter(v =>
                (v.name || '').toLowerCase().includes(q) ||
                (v.brand || '').toLowerCase().includes(q) ||
                (v.location || '').toLowerCase().includes(q)
            );
        }

        // Tính stats từ toàn bộ DB (không bị filter ảnh hưởng)
        const Booking = require('../models/booking.model');
        const now = new Date();

        const [totalCount, maintenanceCount, rentingVehicleIds] = await Promise.all([
            Vehicle.countDocuments({}),
            Vehicle.countDocuments({ status: 'maintenance' }),
            // Xe đang có booking active (đang thuê thực tế)
            Booking.distinct('vehicle', {
                status: { $in: ['confirmed', 'preparing', 'in_progress'] },
                startDate: { $lte: now },
                endDate: { $gte: now },
            }),
        ]);

        const rentingCount = rentingVehicleIds.length;
        const availableCount = totalCount - rentingCount - maintenanceCount;

        const stats = {
            total: totalCount,
            available: Math.max(0, availableCount),
            renting: rentingCount,
            maintenance: maintenanceCount,
        };

        return { vehicles: list, stats };
    }

    async adminToggleActive(vehicleId) {
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) throw new NotFoundError('Không tìm thấy xe');
        vehicle.isActive = !vehicle.isActive;
        await vehicle.save();
        return vehicle;
    }

    async adminToggleFeatured(vehicleId) {
        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) throw new NotFoundError('Không tìm thấy xe');
        vehicle.isFeatured = !vehicle.isFeatured;
        await vehicle.save();
        return vehicle;
    }

    async adminDelete(vehicleId) {
        const vehicle = await Vehicle.findByIdAndDelete(vehicleId);
        if (!vehicle) throw new NotFoundError('Không tìm thấy xe');
        return vehicle;
    }
}

module.exports = new VehicleService();
