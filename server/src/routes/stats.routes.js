const express = require('express');
const router = express.Router();
const statsController = require('../controller/stats.controller');
const { authUser } = require('../auth/checkAuth');

// All stats routes require admin
router.get('/overview', authUser, statsController.getOverview);
router.get('/revenue-chart', authUser, statsController.getRevenueChart);
router.get('/booking-status', authUser, statsController.getBookingStatus);
router.get('/user-growth', authUser, statsController.getUserGrowth);
router.get('/vehicle-stats', authUser, statsController.getVehicleStats);
router.get('/provider-stats', authUser, statsController.getProviderStats);
router.get('/rating-distribution', authUser, statsController.getRatingDistribution);

router.get('/provider-overview', authUser, statsController.getProviderOverview);

module.exports = router;
