const express = require('express');
const router = express.Router();
const { asyncHandler, authAdmin } = require('../auth/checkAuth');
const ContactController = require('../controller/contact.controller');

// Public — anyone can submit
router.post('/', asyncHandler(ContactController.create));

// Admin only
router.get('/admin/all', authAdmin, asyncHandler(ContactController.getAll));
router.patch('/admin/:id/status', authAdmin, asyncHandler(ContactController.updateStatus));
router.delete('/admin/:id', authAdmin, asyncHandler(ContactController.deleteContact));

module.exports = router;
