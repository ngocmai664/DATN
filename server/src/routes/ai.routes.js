const express = require('express');
const router = express.Router();
const aiController = require('../controller/ai.controller');
const { asyncHandler } = require('../auth/checkAuth');

// Middleware: try to authenticate but don't block anonymous users
function optionalAuth(req, res, next) {
    const { authUser } = require('../auth/checkAuth');
    authUser(req, res, () => next()).catch(() => next());
}

// POST /api/ai/chat  — works for guests and logged-in users
router.post('/chat', optionalAuth, asyncHandler(aiController.chat.bind(aiController)));

module.exports = router;
