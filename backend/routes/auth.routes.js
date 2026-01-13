const express = require('express');
const router = express.Router();
const { register, login } = require('../controllers/auth.controller');
const { generateKey, getUserKeys, getAdminStats } = require('../controllers/songs.controller');
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');

router.post('/register', register);
router.post('/login', login);

// User API Key Management
router.post('/generate-key', authenticateToken, generateKey);
router.get('/my-keys', authenticateToken, getUserKeys);

// Admin
router.get('/admin/stats', authenticateToken, isAdmin, getAdminStats);

module.exports = router;
