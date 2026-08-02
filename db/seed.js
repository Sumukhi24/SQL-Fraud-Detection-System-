// Re-creates the default admin with a proper bcrypt hash.
// Run: node db/seed.js   (after importing schema.sql)
const bcrypt = require('bcryptjs');
const db = require('../config/db');

(async () => {
  const hash = await bcrypt.hash('admin123', 10);
  await db.query('DELETE FROM admins WHERE username = ?', ['admin']);
  await db.query(
    'INSERT INTO admins (username, password, full_name) VALUES (?, ?, ?)',
    ['admin', hash, 'System Administrator']
  );
  console.log('✅ Default admin created  →  username: admin   password: admin123');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
