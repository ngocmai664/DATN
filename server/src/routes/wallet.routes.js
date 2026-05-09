const express = require('express');
const router = express.Router();
const WalletController = require('../controller/wallet.controller');
const { asyncHandler, authUser, authAdmin } = require('../auth/checkAuth');

router.get('/my-transactions', authUser, asyncHandler(WalletController.getMyTransactions));
router.post('/withdraw', authUser, asyncHandler(WalletController.requestWithdrawal));

// Admin routes
router.get('/admin/withdrawals', authAdmin, asyncHandler(WalletController.getAdminWithdrawals));
router.post('/admin/withdrawals/:id/approve', authAdmin, asyncHandler(WalletController.approveWithdrawal));
router.post('/admin/withdrawals/:id/reject', authAdmin, asyncHandler(WalletController.rejectWithdrawal));

module.exports = router;
