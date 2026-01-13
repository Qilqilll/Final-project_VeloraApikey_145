const fs = require('fs');
const mysql = require('mysql2');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
});

const sqlFilePath = path.join(__dirname, 'velora.sql');

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL server:', err);
        process.exit(1);
    }
    console.log('Connected to MySQL server.');

    fs.readFile(sqlFilePath, 'utf8', (err, data) => {
        if (err) {
            console.error('Error reading SQL file:', err);
            db.end();
            return;
        }

        db.query(data, (err, result) => {
            if (err) {
                console.error('Error executing SQL script:', err);
            } else {
                console.log('Database initialized successfully based on velora.sql');
            }
            db.end();
        });
    });
});
