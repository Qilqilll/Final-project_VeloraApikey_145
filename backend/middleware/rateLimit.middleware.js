const { ApiUsage } = require('../models');
const { Op } = require('sequelize');

const rateLimiter = async (req, res, next) => {
    const apiKeyData = req.apiKeyData; // From validateApiKey middleware

    try {
        // Calculate start of today
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const todayUsage = await ApiUsage.count({
            where: {
                api_key_id: apiKeyData.id,
                request_time: {
                    [Op.gte]: startOfDay
                }
            }
        });

        if (todayUsage >= 50) {
            return res.status(429).json({ message: 'Rate limit exceeded (50 requests per day)' });
        }

        // Log the request
        await ApiUsage.create({
            api_key_id: apiKeyData.id,
            api_key_string: apiKeyData.api_key,
            endpoint: req.originalUrl,
            request_time: new Date()
        });

        next();
    } catch (err) {
        console.error('Rate Limit Error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = rateLimiter;
