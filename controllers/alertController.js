const db = require('../config/db');

exports.list = async (_req, res) => {
  const [rows] = await db.query(
    `SELECT fa.*, t.amount, t.location, t.merchant, t.txn_time,
            a.account_number, u.full_name AS user_name
       FROM fraud_alerts fa
       JOIN transactions t ON t.id = fa.transaction_id
       JOIN accounts a     ON a.id = fa.account_id
       JOIN users u        ON u.id = a.user_id
      ORDER BY fa.created_at DESC`);
  res.json(rows);
};

exports.setStatus = async (req, res) => {
  const { status } = req.body;
  if (!['open','reviewed','dismissed'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  await db.query('UPDATE fraud_alerts SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ success: true });
};
