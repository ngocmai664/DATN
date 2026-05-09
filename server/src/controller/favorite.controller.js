const { OK } = require('../core/success.response');
const FavoriteService = require('../services/favorite.service');

class FavoriteController {
    async getFavorites(req, res) {
        const data = await FavoriteService.getFavorites(req.user.id);
        new OK({ message: 'Lấy danh sách yêu thích thành công', metadata: data }).send(res);
    }

    async toggleFavorite(req, res) {
        const { vehicleId } = req.params;
        const data = await FavoriteService.toggleFavorite(req.user.id, vehicleId);
        new OK({ message: data.action === 'added' ? 'Đã thêm vào yêu thích' : 'Đã xóa khỏi yêu thích', metadata: data }).send(res);
    }

    async checkFavorite(req, res) {
        const { vehicleId } = req.params;
        const data = await FavoriteService.checkFavorite(req.user.id, vehicleId);
        new OK({ message: 'OK', metadata: data }).send(res);
    }
}

module.exports = new FavoriteController();
