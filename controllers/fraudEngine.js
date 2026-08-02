// ============================================================
// Fraud Detection Engine (beginner-friendly SQL based)
// Rules:
//   1. Large amount          → +30
//   2. New / unusual location→ +25
//   3. Rapid transactions    → +25  (>=3 txns in last 5 min)
//   4. Night transaction     → +20  (between 00:00 and 05:00)
// Suspicious if score >= 50, auto-freeze if >= 80 (via SQL trigger)
// ============================================================
const db = require('../config/db');

const LARGE_AMOUNT = 50000;

async function computeRiskScore({ account_id, amount, location, txn_time }) {
  let score = 0;
  const reasons = [];

  // Rule 1: Large amount
  if (Number(amount) >= LARGE_AMOUNT) {
    score += 30;
    reasons.push(`Large amount (₹${amount})`);
  }

  // Rule 2: New/unusual location (not user's home_city and not used in last 30 days)
  const [locRows] = await db.query(
    `SELECT u.home_city,
            (SELECT COUNT(*) FROM transactions t
              WHERE t.account_id = a.id
                AND t.location = ?
                AND t.txn_time >= NOW() - INTERVAL 30 DAY) AS seen
       FROM accounts a
       JOIN users u ON u.id = a.user_id
      WHERE a.id = ?`,
    [location, account_id]
  );
  if (locRows.length) {
    const { home_city, seen } = locRows[0];
    if (location && location !== home_city && seen === 0) {
      score += 25;
      reasons.push(`New location (${location})`);
    }
  }

  // Rule 3: Rapid transactions (3+ in last 5 minutes)
  const [rapidRows] = await db.query(
    `SELECT COUNT(*) AS cnt FROM transactions
      WHERE account_id = ? AND txn_time >= NOW() - INTERVAL 5 MINUTE`,
    [account_id]
  );
  if (rapidRows[0].cnt >= 3) {
    score += 25;
    reasons.push(`Rapid transactions (${rapidRows[0].cnt} in 5 min)`);
  }

  // Rule 4: Late night (00:00 - 05:00)
  const hour = new Date(txn_time || Date.now()).getHours();
  if (hour >= 0 && hour < 5) {
    score += 20;
    reasons.push(`Late-night transaction (${hour}:00)`);
  }

  return { score: Math.min(score, 100), reasons };
}

module.exports = { computeRiskScore };
