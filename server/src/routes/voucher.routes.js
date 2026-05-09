const express = require('express');
const router = express.Router();
const { asyncHandler, authAdmin } = require('../auth/checkAuth');
const VoucherController = require('../controller/voucher.controller');

/* User: get active vouchers (public) */
router.get('/active', asyncHandler(VoucherController.getActive));

/* User: validate a voucher code */
router.post('/validate', asyncHandler(VoucherController.validate));

/* Admin CRUD */
router.get('/admin/all', authAdmin, asyncHandler(VoucherController.getAll));
router.post('/admin', authAdmin, asyncHandler(VoucherController.create));
router.put('/admin/:id', authAdmin, asyncHandler(VoucherController.update));
router.delete('/admin/:id', authAdmin, asyncHandler(VoucherController.deleteVoucher));

module.exports = router;
