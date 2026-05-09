const { OK, Created } = require('../core/success.response');
const VehicleService = require('../services/vehicle.service');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

class VehicleController {
    /* GET /api/vehicles/my  [auth user / provider] */
    async getMyVehicles(req, res) {
        const { search, status, type } = req.query;
        const data = await VehicleService.getMyVehicles(req.user.id, { search, status, type });
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    /* POST /api/vehicles  [auth user / provider] */
    async create(req, res) {
        const {
            name,
            brand,
            type,
            seat,
            transmission,
            fuel,
            year,
            color,
            pricePerDay,
            discount,
            location,
            status,
            description,
        } = req.body;

        // thumbnail upload (required)
        let thumbnail = '';
        const hasCloudinary = !!process.env.CLOUDINARY_API_KEY;
        if (hasCloudinary && req.files?.thumbnail?.[0]) {
            thumbnail = await uploadToCloudinary(req.files.thumbnail[0].buffer, 'vehicle-images');
        } else if (req.files?.thumbnail?.[0]) {
            // fallback: store filename if no cloudinary
            thumbnail = req.files.thumbnail[0].originalname;
        }

        // extra images (optional)
        let images = [];
        if (hasCloudinary && req.files?.images?.length) {
            images = await Promise.all(req.files.images.map((f) => uploadToCloudinary(f.buffer, 'vehicle-images')));
        }

        const data = await VehicleService.create(req.user.id, {
            name,
            brand,
            type,
            seat: Number(seat) || 4,
            transmission,
            fuel,
            year: year ? Number(year) : undefined,
            color,
            pricePerDay: Number(pricePerDay),
            discount: Number(discount) || 0,
            thumbnail: thumbnail || 'placeholder',
            location,
            status,
            description,
            images,
        });
        new Created({ message: 'Đã thêm xe thành công!', metadata: data }).send(res);
    }

    /* PUT /api/vehicles/:id  [auth user / provider] */
    async update(req, res) {
        const { id } = req.params;
        const updates = { ...req.body };

        const hasCloudinary = !!process.env.CLOUDINARY_API_KEY;
        if (hasCloudinary && req.files?.thumbnail?.[0]) {
            updates.thumbnail = await uploadToCloudinary(req.files.thumbnail[0].buffer, 'vehicle-images');
        }
        if (hasCloudinary && req.files?.images?.length) {
            updates.images = await Promise.all(
                req.files.images.map((f) => uploadToCloudinary(f.buffer, 'vehicle-images')),
            );
        }

        // coerce numeric fields
        if (updates.pricePerDay) updates.pricePerDay = Number(updates.pricePerDay);
        if (updates.seat) updates.seat = Number(updates.seat);
        if (updates.discount) updates.discount = Number(updates.discount);

        const data = await VehicleService.update(req.user.id, id, updates);
        new OK({ message: 'Đã cập nhật xe.', metadata: data }).send(res);
    }

    /* DELETE /api/vehicles/:id  [auth user / provider] */
    async remove(req, res) {
        const data = await VehicleService.remove(req.user.id, req.params.id);
        new OK({ message: 'Đã xóa xe.', metadata: data }).send(res);
    }

    /* GET /api/vehicles  [public] */
    async getAll(req, res) {
        const data = await VehicleService.getAll(req.query);
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    /* GET /api/vehicles/:id  [public] */
    async getById(req, res) {
        const data = await VehicleService.getById(req.params.id);
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    /* Admin endpoints */
    async adminGetAll(req, res) {
        const data = await VehicleService.adminGetAll(req.query);
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    async adminToggleActive(req, res) {
        const data = await VehicleService.adminToggleActive(req.params.id);
        new OK({ message: 'Cập nhật trạng thái hiển thị', metadata: data }).send(res);
    }

    async adminToggleFeatured(req, res) {
        const data = await VehicleService.adminToggleFeatured(req.params.id);
        new OK({ message: 'Cập nhật nổi bật', metadata: data }).send(res);
    }

    async adminDelete(req, res) {
        const data = await VehicleService.adminDelete(req.params.id);
        new OK({ message: 'Đã xóa xe', metadata: data }).send(res);
    }
}

module.exports = new VehicleController();
