const express = require('express');
const router = express.Router();

const { upload: uploadCloudinary } = require('../utils/cloudinaryUpload');
const userController = require('../controller/user.controller');
const { asyncHandler, authUser, authAdmin } = require('../auth/checkAuth');

// Auth
router.post('/register', asyncHandler(userController.createUser));
router.post('/login', asyncHandler(userController.login));
router.post('/logout', authUser, asyncHandler(userController.logout));
router.get('/auth', authUser, asyncHandler(userController.auth));
router.get('/refresh-token', asyncHandler(userController.refreshToken));
router.post('/login-google', asyncHandler(userController.loginGoogle));
router.post('/forgot-password', asyncHandler(userController.forgotPassword));
router.post('/reset-password', asyncHandler(userController.resetPassword));

// Profile
router.put('/update', authUser, asyncHandler(userController.updateUser));
router.post('/upload-avatar', authUser, uploadCloudinary.single('avatar'), asyncHandler(userController.uploadAvatar));
router.post('/register-provider', authUser, asyncHandler(userController.registerProvider));
router.post('/chatbot', authUser, asyncHandler(userController.chatbot));
router.get('/message-chatbot', authUser, asyncHandler(userController.getMessageChatbot));

// Admin
router.get('/admin/users', authAdmin, asyncHandler(userController.getAllUser));
router.get('/admin/providers', authAdmin, asyncHandler(userController.getProviders));
router.post('/admin/approve-provider/:id', authAdmin, asyncHandler(userController.approveProvider));
router.post('/admin/reject-provider/:id', authAdmin, asyncHandler(userController.rejectProvider));
router.put('/admin/users/:id', authAdmin, asyncHandler(userController.updateUserAdmin));
router.delete('/admin/users/:id', authAdmin, asyncHandler(userController.deleteUser));

// KYC — upload to Cloudinary via memoryStorage
router.post('/kyc/upload', authUser, uploadCloudinary.fields([
    { name: 'idCardFront', maxCount: 1 },
    { name: 'idCardBack', maxCount: 1 },
    { name: 'drivingLicense', maxCount: 1 },
]), asyncHandler(userController.uploadKyc));

router.get('/admin/kyc-requests', authAdmin, asyncHandler(userController.getKycRequests));
router.post('/admin/kyc-approve/:id', authAdmin, asyncHandler(userController.approveKyc));
router.post('/admin/kyc-reject/:id', authAdmin, asyncHandler(userController.rejectKyc));

module.exports = router;
