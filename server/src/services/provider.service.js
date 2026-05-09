const modelProvider = require('../models/provider.model');
const modelUser = require('../models/users.model');
const { BadRequestError, NotFoundError } = require('../core/error.response');

class ProviderService {
    /* ─── User: Đăng ký nhà cung cấp ─── */
    async register(userId, data) {
        // Ngăn user gửi phiếu khi đang pending
        const existing = await modelProvider.findOne({ userId, status: 'pending' });
        if (existing) throw new BadRequestError('Bạn đã có yêu cầu đang chờ duyệt.');

        const provider = await modelProvider.create({ userId, ...data });

        // Cập nhật trạng thái nhanh trên User để client biết
        await modelUser.findByIdAndUpdate(userId, { providerStatus: 'pending' });

        return provider;
    }

    /* ─── Admin: Lấy danh sách đăng ký ─── */
    async getAll({ status, search } = {}) {
        const query = {};
        if (status && ['pending', 'approved', 'rejected'].includes(status)) {
            query.status = status;
        }

        let list = await modelProvider.find(query).populate('userId', '-password').sort({ createdAt: -1 });

        if (search) {
            const q = search.toLowerCase();
            list = list.filter(
                (p) => p.name?.toLowerCase().includes(q) || p.email?.toLowerCase().includes(q) || p.phone?.includes(q),
            );
        }
        return list;
    }

    /* ─── Admin: Duyệt ─── */
    async approve(providerId) {
        const provider = await modelProvider.findById(providerId);
        if (!provider) throw new NotFoundError('Không tìm thấy đơn đăng ký.');

        provider.status = 'approved';
        provider.note = '';
        await provider.save();

        await modelUser.findByIdAndUpdate(provider.userId, {
            isProvider: true,
            providerStatus: 'approved',
        });

        return provider;
    }

    /* ─── Admin: Từ chối ─── */
    async reject(providerId, note = '') {
        const provider = await modelProvider.findById(providerId);
        if (!provider) throw new NotFoundError('Không tìm thấy đơn đăng ký.');

        provider.status = 'rejected';
        provider.note = note;
        await provider.save();

        await modelUser.findByIdAndUpdate(provider.userId, {
            isProvider: false,
            providerStatus: 'rejected',
        });

        return provider;
    }

    /* ─── User: Kiểm tra trạng thái đăng ký của mình ─── */
    async getMyStatus(userId) {
        // Lấy bản ghi mới nhất
        const provider = await modelProvider.findOne({ userId }).sort({ createdAt: -1 });
        return provider;
    }

    /* ─── Provider: Lấy thông tin hồ sơ của chính mình ─── */
    async getMe(userId) {
        const provider = await modelProvider.findOne({ userId }).lean();
        if (!provider) throw new NotFoundError('Không tìm thấy hồ sơ nhà cung cấp.');
        return provider;
    }

    /* ─── Provider: Cập nhật thông tin hồ sơ ─── */
    async updateMe(userId, { name, phone, email, address, region, description }) {
        const provider = await modelProvider.findOne({ userId });
        if (!provider) throw new NotFoundError('Không tìm thấy hồ sơ nhà cung cấp.');
        if (name !== undefined) provider.name = name;
        if (phone !== undefined) provider.phone = phone;
        if (email !== undefined) provider.email = email;
        if (address !== undefined) provider.address = address;
        if (region !== undefined) provider.region = region;
        if (description !== undefined) provider.description = description;
        await provider.save();
        return provider;
    }
}

module.exports = new ProviderService();
