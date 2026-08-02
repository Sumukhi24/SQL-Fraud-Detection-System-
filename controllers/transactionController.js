const db = require('../config/db');
const { computeRiskScore } = require('./fraudEngine');

exports.list = async (req, res) => {
  const { search = '', suspicious } = req.query;
  const params = [];
  let where = 'WHERE 1=1';
  if (search) {
    where += ' AND (a.account_number LIKE ? OR u.full_name LIKE ? OR t.location LIKE ? OR t.merchant LIKE ?)';
    const s = `%${search}%`; params.push(s,s,s,s);
  }
  if (suspicious === '1') where += ' AND t.is_suspicious = 1';
  const [rows] = await db.query(
    `SELECT t.*, a.account_number, u.full_name AS user_name
       FROM transactions t
       JOIN accounts a ON a.id = t.account_id
       JOIN users u    ON u.id = a.user_id
       ${where}
      ORDER BY t.txn_time DESC
      LIMIT 500`, params);
  res.json(rows);
};

exports.create = async (req, res) => {
  try {
    const { account_id, txn_type, amount, location, merchant } = req.body;
    if (!account_id || !amount) return res.status(400).json({ error: 'account_id and amount required' });

    // Check account exists and not frozen
    const [acc] = await db.query('SELECT * FROM accounts WHERE id = ?', [account_id]);
    if (!acc.length) return res.status(404).json({ error: 'Account not found' });
    if (acc[0].status === 'frozen') return res.status(403).json({ error: 'Account is frozen' });

    const txn_time = new Date();
    const { score, reasons } = await computeRiskScore({ account_id, amount, location, txn_time });
    const is_suspicious = score >= 50 ? 1 : 0;

    const [r] = await db.query(
      `INSERT INTO transactions (account_id, txn_type, amount, location, merchant, risk_score, is_suspicious, txn_time)
       VALUES (?,?,?,?,?,?,?,?)`,
      [account_id, txn_type || 'debit', amount, location || null, merchant || null, score, is_suspicious, txn_time]
    );

    // Update balance (debit/withdrawal subtracts, credit adds)
    const delta = (txn_type === 'credit') ? Number(amount) : -Number(amount);
    await db.query('UPDATE accounts SET balance = balance + ? WHERE id = ?', [delta, account_id]);

    // Create fraud alert automatically
    if (is_suspicious) {
      await db.query(
        'INSERT INTO fraud_alerts (transaction_id, account_id, reason, risk_score) VALUES (?,?,?,?)',
        [r.insertId, account_id, reasons.join('; '), score]
      );
    }

    res.json({ id: r.insertId, risk_score: score, is_suspicious: !!is_suspicious, reasons });
  } catch (e) { res.status(500).json({ error: e.message }); }
};

exports.remove = async (req, res) => {
  await db.query('DELETE FROM transactions WHERE id = ?', [req.params.id]);
  res.json({ success: true });
};
