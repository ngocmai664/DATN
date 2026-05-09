const Notification = require('../models/notification.model');

class NotificationService {
    /* Create a notification for a user */
    async create({ userId, type = 'general', title, body, link }) {
        return await Notification.create({ userId, type, title, body, link });
    }

    /* Get all notifications for a user */
    async getForUser(userId, limit = 50) {
        return await Notification.find({ userId })
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .lean();
    }

    /* Count unread */
    async countUnread(userId) {
        return await Notification.countDocuments({ userId, isRead: false });
    }

    /* Mark one as read */
    async markRead(notificationId, userId) {
        return await Notification.findOneAndUpdate(
            { _id: notificationId, userId },
            { isRead: true },
            { new: true },
        );
    }

    /* Mark all as read */
    async markAllRead(userId) {
        return await Notification.updateMany({ userId, isRead: false }, { isRead: true });
    }

    /* Delete a notification */
    async deleteOne(notificationId, userId) {
        return await Notification.findOneAndDelete({ _id: notificationId, userId });
    }
}

const svc = new NotificationService();

/* ── Helper: called from other services ── */
svc.notify = ({ userId, type, title, body, link }) =>
    svc.create({ userId, type, title, body, link }).catch(() => { /* silent */ });

module.exports = svc;
