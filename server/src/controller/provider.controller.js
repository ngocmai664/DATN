const { OK, Created } = require('../core/success.response');
const ProviderService = require('../services/provider.service');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

class ProviderController {
    /* POST /api/providers/register  [auth user] */
    async register(req, res) {
        const userId = req.user.id;

        const { name, phone, email, address, region, description } = req.body;

        // Upload documents if provided (only if Cloudinary is configured)
        let idCardUrl = '';
        let businessLicenseUrl = '';
        const hasCloudinary = !!process.env.CLOUDINARY_API_KEY;

        if (hasCloudinary && req.files?.idCard?.[0]) {
            idCardUrl = await uploadToCloudinary(req.files.idCard[0].buffer, 'provider-docs/id-cards');
        }
        if (hasCloudinary && req.files?.businessLicense?.[0]) {
            businessLicenseUrl = await uploadToCloudinary(
                req.files.businessLicense[0].buffer,
                'provider-docs/licenses',
            );
        }

        const data = await ProviderService.register(userId, {
            name,
            phone,
            email,
            address,
            region,
            description,
            idCardUrl,
            businessLicenseUrl,
        });

        new Created({ message: 'Đã gửi đơn đăng ký thành công!', metadata: data }).send(res);
    }

    /* GET /api/providers/my-status  [auth user] */
    async getMyStatus(req, res) {
        const data = await ProviderService.getMyStatus(req.user.id);
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    /* GET /api/providers/me  [auth provider] */
    async getMe(req, res) {
        const data = await ProviderService.getMe(req.user.id);
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    /* PUT /api/providers/me  [auth provider] */
    async updateMe(req, res) {
        const { name, phone, email, address, region, description } = req.body;
        const data = await ProviderService.updateMe(req.user.id, { name, phone, email, address, region, description });
        new OK({ message: 'Cập nhật thành công!', metadata: data }).send(res);
    }

    /* GET /api/providers/admin  [auth admin] */
    async getAll(req, res) {
        const { status, search } = req.query;
        const data = await ProviderService.getAll({ status, search });
        new OK({ message: 'OK', metadata: data }).send(res);
    }

    /* POST /api/providers/admin/approve/:id  [auth admin] */
    async approve(req, res) {
        const data = await ProviderService.approve(req.params.id);
        new OK({ message: 'Đã duyệt đơn đăng ký.', metadata: data }).send(res);
    }

    /* POST /api/providers/admin/reject/:id  [auth admin] */
    async reject(req, res) {
        const { note } = req.body;
        const data = await ProviderService.reject(req.params.id, note);
        new OK({ message: 'Đã từ chối đơn đăng ký.', metadata: data }).send(res);
    }
}

module.exports = new ProviderController();
