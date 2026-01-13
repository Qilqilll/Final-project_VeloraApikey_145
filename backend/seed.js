const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { sequelize, Song } = require('./models');

// Updated categories list
const categories = [
    'Pop', 'Rap', 'Rock', 'Country', 'Hip Hop',
    'Soundtrack', 'Soft Pop', 'Art Pop', 'Nu Metal', 'Dark R&B',
    'EDM', 'Grunge', 'Classic Rock', 'Egyptian Pop', 'Latin',
    'Acoustic Country', 'Emo Rap', 'K-Pop', 'Alternative Rock', 'Alternative Metal'
];

async function seedDatabase() {
    try {
        await sequelize.authenticate();
        console.log('Connected to MySQL via Sequelize.');

        // Sync all models - force: true drops tables if they exist
        await sequelize.sync({ force: true });
        console.log('Database synced.');

        // Create Admin User
        const { User } = require('./models');
        const bcrypt = require('bcryptjs');
        const adminPassword = await bcrypt.hash('123456789', 10);
        await User.create({
            username: 'admin',
            email: 'admin123@gmail.com',
            password: adminPassword,
            role: 'admin'
        });
        console.log('Admin user created: admin123@gmail.com');

        const songs = [];
        const csvFilePath = path.join(__dirname, '../database/track_data_final.csv');

        // Helper to parse genre string from CSV e.g. "['pop', 'rock']" -> ['pop', 'rock']
        const parseGenres = (genreStr) => {
            if (!genreStr) return [];
            try {
                // Replace single quotes with double quotes for valid JSON if possible, 
                // but simpler to just strip brackets and quotes
                return genreStr.replace(/[\[\]']/g, '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
            } catch (e) {
                return [];
            }
        };

        fs.createReadStream(csvFilePath)
            .pipe(csv())
            .on('data', (row) => {
                const name = row.track_name || row.name;
                const artist = row.artist_name || row.artist;
                const track_id = row.track_id;
                const rawGenres = row.artist_genres;

                if (name && artist) {
                    const parsedGenres = parseGenres(rawGenres);
                    let category = null;

                    // Try to match a parsed genre to our categories array (case-insensitive check)
                    for (const genre of parsedGenres) {
                        const match = categories.find(c => c.toLowerCase() === genre);
                        if (match) {
                            category = match;
                            break;
                        }
                    }

                    // Fallback: Check if any category is a substring of the genre (e.g. 'indie pop' contains 'pop')
                    if (!category) {
                        for (const genre of parsedGenres) {
                            const match = categories.find(c => genre.includes(c.toLowerCase()));
                            if (match) {
                                category = match;
                                break;
                            }
                        }
                    }

                    // Final Fallback: Random category if no match found
                    if (!category) {
                        category = categories[Math.floor(Math.random() * categories.length)];
                    }

                    songs.push({
                        track_id,
                        name,
                        artist,
                        category,
                        track_popularity: parseInt(row.track_popularity) || 0,
                        track_duration_ms: parseInt(row.track_duration_ms) || 0,
                        artist_popularity: parseInt(row.artist_popularity) || 0,
                        artist_followers: parseInt(row.artist_followers) || 0,
                        artist_genres: row.artist_genres,
                        album_name: row.album_name,
                        album_release_date: row.album_release_date,
                        album_total_tracks: parseInt(row.album_total_tracks) || 0,
                        album_type: row.album_type
                    });
                }
            })
            .on('end', async () => {
                console.log(`Parsed ${songs.length} songs.`);

                if (songs.length > 0) {
                    try {
                        // Bulk create in chunks to avoid packet size issues
                        const chunkSize = 1000;
                        for (let i = 0; i < songs.length; i += chunkSize) {
                            const chunk = songs.slice(i, i + chunkSize);
                            await Song.bulkCreate(chunk);
                            console.log(`Inserted chunk ${i / chunkSize + 1}`);
                        }
                        console.log('Songs inserted successfully.');
                    } catch (error) {
                        console.error('Error inserting songs:', error);
                    }
                } else {
                    console.log('No songs to insert.');
                }

                await sequelize.close();
            });

    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

seedDatabase();
