const db = require('../config/db');

exports.list = async (_req, res) => {
  const [rows] = await db.query(
    `SELECT u.*, COUNT(a.id) AS account_count,
            COALESCE(SUM(a.balance),0) AS total_balance
       FROM users u
       LEFT JOIN accounts a ON a.user_id = u.id
      GROUP BY u.id
      ORDER BY u.id DESC`);
  res.json(rows);
};

exports.create = async (req, res) => {
  const { full_name, email, phone, home_city } = req.body;
  if (!full_name || !email) return res.status(400).json({ error: 'full_name and email required' });
  try {
    const [r] = await db.query(
      'INSERT INTO users (full_name,email,phone,home_city) VALUES (?,?,?,?)',
      [full_name, email, phone || null, home_city || null]
    );
    res.json({ id: r.insertId });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

exports.remove = async (req, res) => {
  await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.json({ success: true });
};
