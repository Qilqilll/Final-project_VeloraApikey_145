const { User, ApiKey } = require('../models');

// Get all users (Exclude admins) with their API Keys
const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            where: { role: 'user' },
            attributes: ['id', 'username', 'email', 'role', 'last_login', 'song_clicks', 'created_at'],
            include: [{
                model: ApiKey,
                attributes: ['id', 'api_key', 'status']
            }]
        });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching users', error: err.message });
    }
};

// Revoke API Key for a user
const revokeUserKey = async (req, res) => {
    try {
        const { userId } = req.body;
        // Deactivate all keys for this user
        await ApiKey.update({ status: 'inactive' }, { where: { user_id: userId } });
        res.json({ message: 'API Key revoked successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Error revoking key', error: err.message });
    }
};

// Increment song click count for a user (Max 35)
const trackClick = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findByPk(userId);

        if (!user) return res.status(404).json({ message: 'User not found' });

        if (user.song_clicks >= 35) {
            return res.status(403).json({ message: 'Limit reached (35/35). Upgrade for more!' });
        }

        user.song_clicks += 1;
        await user.save();

        res.json({
            message: 'Click tracked',
            clicks: user.song_clicks,
            remaining: 35 - user.song_clicks
        });

    } catch (err) {
        res.status(500).json({ message: 'Error tracking click', error: err.message });
    }
};

module.exports = { getAllUsers, revokeUserKey, trackClick };
