const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Song = sequelize.define('Song', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    track_id: {
        type: DataTypes.STRING,
        allowNull: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    artist: {
        type: DataTypes.STRING,
        allowNull: false
    },
    category: {
        type: DataTypes.ENUM(
            'Pop', 'Rap', 'Rock', 'Country', 'Hip Hop',
            'Soundtrack', 'Soft Pop', 'Art Pop', 'Nu Metal', 'Dark R&B',
            'EDM', 'Grunge', 'Classic Rock', 'Egyptian Pop', 'Latin',
            'Acoustic Country', 'Emo Rap', 'K-Pop', 'Alternative Rock', 'Alternative Metal'
        ),
        allowNull: false
    },
    track_popularity: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    track_duration_ms: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    artist_popularity: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    artist_followers: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    artist_genres: {
        type: DataTypes.STRING,
        allowNull: true
    },
    album_name: {
        type: DataTypes.STRING,
        allowNull: true
    },
    album_release_date: {
        type: DataTypes.STRING,
        allowNull: true
    },
    album_total_tracks: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    album_type: {
        type: DataTypes.STRING,
        allowNull: true
    },
    created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'songs',
    timestamps: false
});

module.exports = Song;
