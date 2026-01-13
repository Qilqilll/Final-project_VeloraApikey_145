const { Song, ApiKey, User, ApiUsage } = require('../models');
const crypto = require('crypto');
const { Op } = require('sequelize');

// Song Endpoints
const getSongs = async (req, res) => {
    const { name, artist, category } = req.query;
    const where = {};

    if (name) where.name = { [Op.like]: `%${name}%` };
    if (artist) where.artist = { [Op.like]: `%${artist}%` };
    if (category) where.category = category;

    try {
        const songs = await Song.findAll({ where });
        res.json(songs);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching songs', error: err.message });
    }
};

// API Key Management (User)
const generateKey = async (req, res) => {
    try {
        const userId = req.user.id;

        // Check active key count
        const keyCount = await ApiKey.count({ where: { user_id: userId, status: 'active' } });

        if (keyCount >= 5) {
            return res.status(400).json({ message: 'Limit reached! You can only have 5 active API keys.' });
        }

        const key = crypto.randomBytes(20).toString('hex'); // 40 chars

        await ApiKey.create({
            user_id: userId,
            api_key: key
        });
        res.status(201).json({ api_key: key, message: 'API Key generated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Error generating key', error: err.message });
    }
};

const getUserKeys = async (req, res) => {
    try {
        const keys = await ApiKey.findAll({
            where: { user_id: req.user.id },
            order: [['createdAt', 'DESC']]
        });
        res.json(keys);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching keys', error: err.message });
    }
};

// Admin Endpoints
const getAdminStats = async (req, res) => {
    try {
        const users = await User.findAll({ attributes: ['id', 'username', 'email', 'role', 'created_at'] });
        const keys = await ApiKey.findAll();

        // Simple count stats for usage as placeholder since we don't have complex aggregation set up in models yet
        const usageCount = await ApiUsage.count();
        const logs = await ApiUsage.findAll({
            limit: 10,
            order: [['request_time', 'DESC']]
        });

        res.json({ users, keys, usage: { total_requests: usageCount }, logs });
    } catch (err) {
        res.status(500).json({ message: 'Error fetching admin stats', error: err.message });
    }
};

const trackView = async (req, res) => {
    try {
        const apiKey = req.headers['x-api-key'];

        if (!apiKey) {
            return res.status(400).json({ message: 'API Key is required for tracking' });
        }

        const keyRecord = await ApiKey.findOne({ where: { api_key: apiKey } });

        if (!keyRecord) {
            return res.status(404).json({ message: 'Invalid API Key' });
        }

        if (keyRecord.current_usage >= 35) {
            return res.status(403).json({ message: 'Limit reached for this Key (35/35). Use another key.' });
        }

        keyRecord.current_usage += 1;
        await keyRecord.save();

        res.json({
            message: 'View tracked',
            current_usage: keyRecord.current_usage,
            remaining: 35 - keyRecord.current_usage
        });

    } catch (err) {
        res.status(500).json({ message: 'Error tracking view', error: err.message });
    }
};

const getSongById = async (req, res) => {
    try {
        const song = await Song.findByPk(req.params.id);
        if (!song) {
            return res.status(404).json({ message: 'Song not found' });
        }
        res.json(song);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching song details', error: err.message });
    }
};

module.exports = { getSongs, getSongById, generateKey, getUserKeys, getAdminStats, trackView };
