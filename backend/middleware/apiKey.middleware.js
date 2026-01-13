const { ApiKey } = require('../models');

const validateApiKey = async (req, res, next) => {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
        return res.status(401).json({ message: 'API Key Required (x-api-key header)' });
    }

    try {
        const keyData = await ApiKey.findOne({ where: { api_key: apiKey } });

        if (!keyData) {
            return res.status(403).json({ message: 'Invalid API Key' });
        }
        if (keyData.status !== 'active') {
            return res.status(403).json({ message: 'API Key is inactive' });
        }

        req.apiKeyData = keyData; // Pass key data to next middleware (rate limiter)
        next();
    } catch (err) {
        console.error('API Key Validation Error:', err);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};

module.exports = validateApiKey;

module.exports = validateApiKey;
