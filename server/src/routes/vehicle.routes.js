const express = require('express');
const router = express.Router();
const { asyncHandler, authUser, authAdmin } = require('../auth/checkAuth');
const VehicleController = require('../controller/vehicle.controller');
const { upload } = require('../utils/cloudinaryUpload');

// File upload config: thumbnail (1) + images (5)
const vehicleUpload = upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'images', maxCount: 5 },
]);

/* ── Public ── */
router.get('/', asyncHandler(VehicleController.getAll.bind(VehicleController)));

/* ── Provider (authenticated user) ── */
router.get('/my', authUser, asyncHandler(VehicleController.getMyVehicles.bind(VehicleController)));

router.get('/:id', asyncHandler(VehicleController.getById.bind(VehicleController)));
router.post('/', authUser, vehicleUpload, asyncHandler(VehicleController.create.bind(VehicleController)));
router.put('/:id', authUser, vehicleUpload, asyncHandler(VehicleController.update.bind(VehicleController)));
router.delete('/:id', authUser, asyncHandler(VehicleController.remove.bind(VehicleController)));

/* ── Admin routes ── */
router.get('/admin/all', authAdmin, asyncHandler(VehicleController.adminGetAll.bind(VehicleController)));
router.patch('/admin/:id/toggle-active', authAdmin, asyncHandler(VehicleController.adminToggleActive.bind(VehicleController)));
router.patch('/admin/:id/toggle-featured', authAdmin, asyncHandler(VehicleController.adminToggleFeatured.bind(VehicleController)));
router.delete('/admin/:id', authAdmin, asyncHandler(VehicleController.adminDelete.bind(VehicleController)));

module.exports = router;
