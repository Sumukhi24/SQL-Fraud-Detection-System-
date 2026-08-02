const db = require('../config/db');

exports.list = async (_req, res) => {
  const [rows] = await db.query(
    `SELECT a.*, u.full_name AS user_name, u.email
       FROM accounts a JOIN users u ON u.id = a.user_id
      ORDER BY a.id DESC`);
  res.json(rows);
};

exports.create = async (req, res) => {
  const { user_id, account_number, account_type, balance } = req.body;
  if (!user_id || !account_number) return res.status(400).json({ error: 'user_id and account_number required' });
  try {
    const [r] = await db.query(
      'INSERT INTO accounts (user_id, account_number, account_type, balance) VALUES (?,?,?,?)',
      [user_id, account_number, account_type || 'savings', balance || 0]
    );
    res.json({ id: r.insertId });
  } catch (e) { res.status(400).json({ error: e.message }); }
};

exports.setStatus = async (req, res) => {
  const { status } = req.body;
  if (!['active','frozen','closed'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  await db.query('UPDATE accounts SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ success: true });
};
