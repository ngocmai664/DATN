const express = require('express');
const router = express.Router();
const { asyncHandler, authUser, authAdmin } = require('../auth/checkAuth');
const ProviderController = require('../controller/provider.controller');
const { upload } = require('../utils/cloudinaryUpload');

/* ── User routes ── */
router.post(
    '/register',
    authUser,
    upload.fields([
        { name: 'idCard', maxCount: 1 },
        { name: 'businessLicense', maxCount: 1 },
    ]),
    asyncHandler(ProviderController.register.bind(ProviderController)),
);

router.get('/my-status', authUser, asyncHandler(ProviderController.getMyStatus.bind(ProviderController)));
router.get('/me', authUser, asyncHandler(ProviderController.getMe.bind(ProviderController)));
router.put('/me', authUser, asyncHandler(ProviderController.updateMe.bind(ProviderController)));

/* ── Admin routes ── */
router.get('/admin', authAdmin, asyncHandler(ProviderController.getAll.bind(ProviderController)));
router.post('/admin/approve/:id', authAdmin, asyncHandler(ProviderController.approve.bind(ProviderController)));
router.post('/admin/reject/:id', authAdmin, asyncHandler(ProviderController.reject.bind(ProviderController)));

module.exports = router;
