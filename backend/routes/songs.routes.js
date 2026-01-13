const express = require('express');
const router = express.Router();
const songsController = require('../controllers/songs.controller');
const validateApiKey = require('../middleware/apiKey.middleware');
const rateLimiter = require('../middleware/rateLimit.middleware');
const { authenticateToken } = require('../middleware/auth.middleware');

// Search and Public routes (API Key required via Middleware or Header check in controller)
router.get('/', validateApiKey, songsController.getSongs);
router.get('/:id', validateApiKey, songsController.getSongById);
router.post('/track-view', songsController.trackView); // New tracking endpoint

// Protected User Routes (Auth required)
router.post('/generate-key', authenticateToken, songsController.generateKey);
router.get('/my-keys', authenticateToken, songsController.getUserKeys);

module.exports = router;
