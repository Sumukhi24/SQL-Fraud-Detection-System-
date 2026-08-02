const db = require('../config/db');

exports.summary = async (_req, res) => {
  const [[u]]   = await db.query('SELECT COUNT(*) c FROM users');
  const [[a]]   = await db.query('SELECT COUNT(*) c FROM accounts');
  const [[t]]   = await db.query('SELECT COUNT(*) c, COALESCE(SUM(amount),0) v FROM transactions');
  const [[s]]   = await db.query('SELECT COUNT(*) c FROM transactions WHERE is_suspicious = 1');
  const [[fr]]  = await db.query("SELECT COUNT(*) c FROM accounts WHERE status='frozen'");
  const [[op]]  = await db.query("SELECT COUNT(*) c FROM fraud_alerts WHERE status='open'");
  res.json({
    users: u.c, accounts: a.c, transactions: t.c, volume: t.v,
    suspicious: s.c, frozen: fr.c, open_alerts: op.c,
  });
};

exports.daily = async (_req, res) => {
  const [rows] = await db.query(
    `SELECT DATE(txn_time) d,
            COUNT(*) total,
            SUM(is_suspicious) suspicious,
            COALESCE(SUM(amount),0) volume
       FROM transactions
      WHERE txn_time >= NOW() - INTERVAL 14 DAY
      GROUP BY DATE(txn_time)
      ORDER BY d`);
  res.json(rows);
};

exports.byType = async (_req, res) => {
  const [rows] = await db.query(
    `SELECT txn_type, COUNT(*) c, COALESCE(SUM(amount),0) v
       FROM transactions GROUP BY txn_type`);
  res.json(rows);
};

exports.topRisk = async (_req, res) => {
  const [rows] = await db.query(
    `SELECT u.full_name, a.account_number,
            COUNT(t.id) txns,
            SUM(t.is_suspicious) suspicious,
            COALESCE(AVG(t.risk_score),0) avg_risk
       FROM users u
       JOIN accounts a    ON a.user_id = u.id
       LEFT JOIN transactions t ON t.account_id = a.id
      GROUP BY u.id, a.id
      ORDER BY avg_risk DESC, suspicious DESC
      LIMIT 10`);
  res.json(rows);
};
