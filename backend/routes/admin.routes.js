const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { authenticateToken, isAdmin } = require('../middleware/auth.middleware');

// Get all users (Admin only)
router.get('/users', authenticateToken, isAdmin, adminController.getAllUsers);

// Track song click (Authenticated users)
router.post('/clicks', authenticateToken, adminController.trackClick);

// Revoke API Key (Admin only)
router.post('/revoke-key', authenticateToken, isAdmin, adminController.revokeUserKey);

module.exports = router;
