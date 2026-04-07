const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'artist-tree.db');
const db = new sqlite3.Database(dbPath);

// Promisify db methods
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Initialize database
async function initDb() {
  await run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    bio TEXT DEFAULT '',
    avatar TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  await run(`CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    icon TEXT NOT NULL,
    description TEXT DEFAULT '',
    color_3d TEXT DEFAULT '#ffffff',
    phase_levels TEXT DEFAULT '["Beginner","Intermediate","Advanced","Master"]'
  )`);

  await run(`CREATE TABLE IF NOT EXISTS arts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    category_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    file_path TEXT NOT NULL,
    file_type TEXT DEFAULT 'image',
    phase TEXT DEFAULT 'Beginner',
    likes_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
  )`);

  await run(`CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    art_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (art_id) REFERENCES arts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

  await run(`CREATE TABLE IF NOT EXISTS likes (
    id TEXT PRIMARY KEY,
    art_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(art_id, user_id),
    FOREIGN KEY (art_id) REFERENCES arts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

  await run(`CREATE TABLE IF NOT EXISTS follows (
    id TEXT PRIMARY KEY,
    follower_id TEXT NOT NULL,
    following_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(follower_id, following_id),
    FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
  )`);

  // Seed categories
  const count = await get('SELECT COUNT(*) as count FROM categories');
  if (count.count === 0) {
    const categories = [
      { id: 'cat_dancing', name: 'Dancing', icon: '💃', description: 'All forms of dance — ballet, hip-hop, contemporary, folk, and more', color_3d: '#ff6b9d' },
      { id: 'cat_singing', name: 'Singing', icon: '🎤', description: 'Vocal arts — classical, pop, opera, folk, and experimental', color_3d: '#c44dff' },
      { id: 'cat_painting', name: 'Painting', icon: '🎨', description: 'Canvas, watercolor, oil, acrylic, and mixed media art', color_3d: '#4dc9f6' },
      { id: 'cat_sculpting', name: 'Sculpting', icon: '🗿', description: '3D art — clay, stone, metal, wood, and digital sculpture', color_3d: '#a8e063' },
      { id: 'cat_poetry', name: 'Poetry', icon: '✍️', description: 'Written word — haiku, free verse, spoken word, and slam', color_3d: '#f6d365' },
      { id: 'cat_photography', name: 'Photography', icon: '📸', description: 'Capturing moments — portrait, landscape, street, and abstract', color_3d: '#f093fb' },
      { id: 'cat_digital_art', name: 'Digital Art', icon: '💻', description: 'Digital creation — illustration, 3D renders, pixel art, and AI art', color_3d: '#5ee7df' },
      { id: 'cat_music', name: 'Music', icon: '🎵', description: 'Instrumental and production — guitar, piano, beats, and composition', color_3d: '#b490ca' },
      { id: 'cat_theater', name: 'Theater', icon: '🎭', description: 'Stage performance — drama, comedy, musicals, and monologues', color_3d: '#d4fc79' },
      { id: 'cat_film', name: 'Film', icon: '🎬', description: 'Cinematic art — short films, documentaries, animation, and VFX', color_3d: '#ff9a9e' },
      { id: 'cat_calligraphy', name: 'Calligraphy', icon: '🖋️', description: 'Beautiful handwriting — modern, traditional, and experimental', color_3d: '#ffd89b' },
      { id: 'cat_crafts', name: 'Crafts', icon: '🧶', description: 'Handmade art — knitting, pottery, origami, jewelry, and more', color_3d: '#96e6a1' },
    ];

    for (const cat of categories) {
      await run('INSERT INTO categories (id, name, icon, description, color_3d) VALUES (?, ?, ?, ?, ?)',
        [cat.id, cat.name, cat.icon, cat.description, cat.color_3d]);
    }
    console.log('✅ Seeded 12 art categories');
  }

  console.log('✅ Database initialized');
}

module.exports = { db, run, get, all, initDb };
