const express = require('express');
const router = express.Router();
const { asyncHandler, authUser } = require('../auth/checkAuth');
const NotificationController = require('../controller/notification.controller');

router.get('/', authUser, asyncHandler(NotificationController.getAll));
router.patch('/:id/read', authUser, asyncHandler(NotificationController.markRead));
router.patch('/read-all', authUser, asyncHandler(NotificationController.markAllRead));
router.delete('/:id', authUser, asyncHandler(NotificationController.deleteOne));

module.exports = router;
