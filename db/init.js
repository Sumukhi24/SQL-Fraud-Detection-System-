const db = require('../config/db');

async function ensureSchema() {
  const [tables] = await db.query("SHOW TABLES LIKE 'transactions'");
  if (!tables.length) {
    throw new Error('Missing transactions table. Initialize the database with db/schema.sql before starting the server.');
  }

  // Ensure transactions table columns
  const transactionColumns = [
    { name: 'txn_type', def: "ENUM('debit','credit','transfer','withdrawal') DEFAULT 'debit' AFTER account_id" },
    { name: 'amount', def: "DECIMAL(14,2) NOT NULL AFTER txn_type" },
    { name: 'location', def: "VARCHAR(100) AFTER amount" },
    { name: 'merchant', def: "VARCHAR(100) AFTER location" },
    { name: 'risk_score', def: "INT DEFAULT 0 AFTER merchant" },
    { name: 'is_suspicious', def: "TINYINT(1) DEFAULT 0 AFTER risk_score" },
    { name: 'txn_time', def: "DATETIME DEFAULT CURRENT_TIMESTAMP AFTER is_suspicious" },
  ];

  for (const col of transactionColumns) {
    const [existing] = await db.query("SHOW COLUMNS FROM transactions LIKE ?", [col.name]);
    if (!existing.length) {
      await db.query(`ALTER TABLE transactions ADD COLUMN ${col.name} ${col.def}`);
      console.log(`✅ Added missing column to transactions: ${col.name}`);
    }
  }

  // Ensure fraud_alerts table columns
  const [alertTables] = await db.query("SHOW TABLES LIKE 'fraud_alerts'");
  if (alertTables.length) {
    const alertColumns = [
      { name: 'transaction_id', def: "INT NOT NULL FIRST" },
      { name: 'account_id', def: "INT NOT NULL AFTER transaction_id" },
      { name: 'reason', def: "VARCHAR(255) AFTER account_id" },
      { name: 'risk_score', def: "INT AFTER reason" },
      { name: 'status', def: "ENUM('open','reviewed','dismissed') DEFAULT 'open' AFTER risk_score" },
      { name: 'created_at', def: "DATETIME DEFAULT CURRENT_TIMESTAMP AFTER status" },
    ];

    for (const col of alertColumns) {
      const [existing] = await db.query("SHOW COLUMNS FROM fraud_alerts LIKE ?", [col.name]);
      if (!existing.length) {
        await db.query(`ALTER TABLE fraud_alerts ADD COLUMN ${col.name} ${col.def}`);
        console.log(`✅ Added missing column to fraud_alerts: ${col.name}`);
      }
    }
  }

  // Ensure accounts table columns
  const [accTables] = await db.query("SHOW TABLES LIKE 'accounts'");
  if (accTables.length) {
    const accountColumns = [
      { name: 'account_type', def: "ENUM('savings','current','credit') DEFAULT 'savings'" },
      { name: 'status', def: "ENUM('active','frozen','closed') DEFAULT 'active'" },
    ];

    for (const col of accountColumns) {
      const [existing] = await db.query("SHOW COLUMNS FROM accounts LIKE ?", [col.name]);
      if (!existing.length) {
        await db.query(`ALTER TABLE accounts ADD COLUMN ${col.name} ${col.def}`);
        console.log(`✅ Added missing column to accounts: ${col.name}`);
      }
    }
  }

  // Ensure users table columns
  const userColumns = [
    { name: 'phone', def: "VARCHAR(20) AFTER email" },
    { name: 'home_city', def: "VARCHAR(50) AFTER phone" },
  ];

  for (const col of userColumns) {
    const [existing] = await db.query("SHOW COLUMNS FROM users LIKE ?", [col.name]);
    if (!existing.length) {
      await db.query(`ALTER TABLE users ADD COLUMN ${col.name} ${col.def}`);
      console.log(`✅ Added missing column to users: ${col.name}`);
    }
  }
}

module.exports = { ensureSchema };