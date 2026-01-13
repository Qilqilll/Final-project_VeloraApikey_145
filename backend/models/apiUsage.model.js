const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const ApiKey = require('./apiKey.model');

const ApiUsage = sequelize.define('ApiUsage', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    api_key_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: ApiKey,
            key: 'id'
        }
    },
    api_key_string: {
        type: DataTypes.STRING,
        allowNull: true
    },
    endpoint: {
        type: DataTypes.STRING,
        allowNull: false
    },
    request_time: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'api_usage',
    timestamps: false
});

ApiUsage.belongsTo(ApiKey, { foreignKey: 'api_key_id', onDelete: 'SET NULL' });
ApiKey.hasMany(ApiUsage, { foreignKey: 'api_key_id' });

module.exports = ApiUsage;
