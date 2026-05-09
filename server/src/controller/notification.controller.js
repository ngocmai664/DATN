const { OK } = require('../core/success.response');
const NotificationService = require('../services/notification.service');

class NotificationController {
    async getAll(req, res) {
        const data = await NotificationService.getForUser(req.user.id, req.query.limit);
        const unread = await NotificationService.countUnread(req.user.id);
        new OK({ message: 'OK', metadata: { notifications: data, unread } }).send(res);
    }
    async markRead(req, res) {
        const data = await NotificationService.markRead(req.params.id, req.user.id);
        new OK({ message: 'OK', metadata: data }).send(res);
    }
    async markAllRead(req, res) {
        await NotificationService.markAllRead(req.user.id);
        new OK({ message: 'Đã đánh dấu tất cả đã đọc' }).send(res);
    }
    async deleteOne(req, res) {
        await NotificationService.deleteOne(req.params.id, req.user.id);
        new OK({ message: 'Đã xóa thông báo' }).send(res);
    }
}

module.exports = new NotificationController();
