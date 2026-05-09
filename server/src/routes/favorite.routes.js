const express = require('express');
const router = express.Router();
const { asyncHandler, authUser } = require('../auth/checkAuth');
const FavoriteController = require('../controller/favorite.controller');

router.get('/', authUser, asyncHandler(FavoriteController.getFavorites.bind(FavoriteController)));
router.post('/toggle/:vehicleId', authUser, asyncHandler(FavoriteController.toggleFavorite.bind(FavoriteController)));
router.get('/check/:vehicleId', authUser, asyncHandler(FavoriteController.checkFavorite.bind(FavoriteController)));

module.exports = router;
