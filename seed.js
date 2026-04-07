/**
 * Seed script to import destinations from Flutter assets into MySQL database
 * 
 * Usage:
 *   node seed.js
 * 
 * Make sure to:
 * 1. Have destinations.json in the same folder as this script (copy from Flutter project)
 * 2. MySQL is running
 * 3. Database is created (run database.sql)
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('./config/database');
const { v4: uuidv4 } = require('uuid');

async function seedDestinations() {
  let connection;

  try {
    console.log('🌍 Starting destination data import...');

    // Read destinations.json
    const filePath = path.join(__dirname, 'destinations.json');
    
    if (!fs.existsSync(filePath)) {
      console.error('❌ Error: destinations.json not found!');
      console.log('📝 Please copy destinations.json from:');
      console.log('   d:\\travelvietnam-main\\assets\\data\\destinations.json');
      console.log('   to:');
      console.log('   ' + __dirname);
      process.exit(1);
    }

    const rawData = fs.readFileSync(filePath, 'utf-8');
    const destinations = JSON.parse(rawData);

    console.log(`📊 Found ${destinations.length} destinations to import`);

    connection = await pool.getConnection();

    // Clear existing data (optional)
    await connection.query('DELETE FROM destinations WHERE isUserAdded = FALSE');
    console.log('🗑️  Cleared existing built-in destinations');

    let imported = 0;
    let skipped = 0;

    for (const dest of destinations) {
      try {
        const id = dest.id || uuidv4();
        const category = JSON.stringify(dest.category || []);
        const tags = JSON.stringify(dest.tags || []);
        const highlights = JSON.stringify(dest.highlights || []);

        await connection.query(
          'INSERT INTO destinations (id, name, region, category, description, rating, imageUrl, lat, lng, tags, highlights, isUserAdded) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [
            id,
            dest.name,
            dest.region,
            category,
            dest.description,
            dest.rating || 0,
            dest.imageUrl || '',
            dest.lat,
            dest.lng,
            tags,
            highlights,
            false, // isUserAdded = false for built-in destinations
          ]
        );

        imported++;
      } catch (error) {
        console.warn(`⚠️  Skipped: ${dest.name} (${error.message})`);
        skipped++;
      }
    }

    console.log(`✅ Import complete!`);
    console.log(`   ✓ Imported: ${imported}`);
    if (skipped > 0) {
      console.log(`   ⚠️  Skipped: ${skipped}`);
    }

    // Verify
    const [result] = await connection.query('SELECT COUNT(*) as count FROM destinations');
    console.log(`📊 Total destinations in DB: ${result[0].count}`);

  } catch (error) {
    console.error('❌ Error during seed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      connection.release();
    }
    process.exit(0);
  }
}

seedDestinations();
