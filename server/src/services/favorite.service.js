const User = require('../models/users.model');
const Vehicle = require('../models/vehicle.model');
const { NotFoundError, BadRequestError } = require('../core/error.response');

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80';

class FavoriteService {
    /* ── Lấy danh sách xe yêu thích của user ── */
    async getFavorites(userId) {
        const user = await User.findById(userId).populate({
            path: 'favorites',
            select: 'name thumbnail brand type pricePerDay discount rating seat fuel location status year',
        });
        if (!user) throw new NotFoundError('Người dùng không tồn tại');
        return user.favorites || [];
    }

    /* ── Toggle yêu thích (thêm nếu chưa có, xóa nếu đã có) ── */
    async toggleFavorite(userId, vehicleId) {
        const user = await User.findById(userId);
        if (!user) throw new NotFoundError('Người dùng không tồn tại');

        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) throw new NotFoundError('Xe không tồn tại');

        const idx = user.favorites.findIndex((id) => id.toString() === vehicleId);
        let action;
        if (idx === -1) {
            user.favorites.push(vehicleId);
            action = 'added';
        } else {
            user.favorites.splice(idx, 1);
            action = 'removed';
        }
        await user.save();
        return { action, favoriteCount: user.favorites.length };
    }

    /* ── Kiểm tra xe có trong danh sách yêu thích không ── */
    async checkFavorite(userId, vehicleId) {
        const user = await User.findById(userId).select('favorites');
        if (!user) return { isFavorite: false };
        const isFavorite = user.favorites.some((id) => id.toString() === vehicleId);
        return { isFavorite };
    }
}

module.exports = new FavoriteService();
