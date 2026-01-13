const fs = require('fs');
const csv = require('csv-parser');
const mysql = require('mysql2');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'velora_db'
});

const categories = ['Romantic', 'Heartbreak', 'Longing', 'Regret', 'Empowerment'];

const csvFilePath = path.join(__dirname, 'track_data_final.csv');

db.connect((err) => {
    if (err) {
        console.error('Error connecting to database:', err);
        process.exit(1);
    }
    console.log('Connected to MySQL database.');
    seedDatabase();
});

function seedDatabase() {
    const songs = [];
    fs.createReadStream(csvFilePath)
        .pipe(csv())
        .on('data', (row) => {
            // Mapping columns: track_name -> name, artist_name -> artist
            // Assuming CSV headers are: track_id, track_name, ..., artist_name, ...
            const name = row.track_name;
            const artist = row.artist_name || row.artist; // Fallback
            const track_id = row.track_id;

            if (name && artist) {
                const category = categories[Math.floor(Math.random() * categories.length)];
                songs.push([track_id, name, artist, category]);
            }
        })
        .on('end', () => {
            console.log(`Parsed ${songs.length} songs from CSV.`);

            if (songs.length === 0) {
                console.log('No songs to insert.');
                db.end();
                return;
            }

            const sql = 'INSERT INTO songs (track_id, name, artist, category) VALUES ?';

            // Chunking inserts to avoid packet size issues
            const chunkSize = 1000;
            let currentChunk = 0;

            function insertChunk() {
                const start = currentChunk * chunkSize;
                const end = start + chunkSize;
                const chunk = songs.slice(start, end);

                if (chunk.length === 0) {
                    console.log('Seeding completed successfully.');
                    db.end();
                    return;
                }

                db.query(sql, [chunk], (err, result) => {
                    if (err) {
                        console.error('Error inserting songs:', err);
                        db.end();
                    } else {
                        console.log(`Inserted ${result.affectedRows} rows (Chunk ${currentChunk + 1}).`);
                        currentChunk++;
                        insertChunk();
                    }
                });
            }

            insertChunk();
        });
}
