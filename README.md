# 🛡️ SQL Fraud Detection System

A professional, real-world banking transaction monitoring dashboard with
**SQL-based fraud detection** and **risk scoring**. Built with **Node.js,
Express, MySQL, HTML, CSS, and Chart.js**.

> Resume-ready · interview-friendly · uses only basic MySQL concepts.

---

## ✨ Features

- 🔐 Admin login (session-based, bcrypt-hashed passwords)
- 📊 Live dashboard with KPI cards & Chart.js graphs (auto-refresh every 15 s)
- 💸 Transactions page with search, filter, suspicious-only toggle
- ➕ Add Transaction page — dynamic risk scoring shown immediately
- 🚨 Fraud alerts page with review / dismiss workflow
- 👥 User & account management — create, freeze, unfreeze, delete
- 📈 Analytics page (daily volume, by-type pie, top risky accounts)
- 📱 Fully responsive banking-style UI with sidebar navigation

## 🧠 Fraud detection logic

| Rule                          | Points |
|------------------------------|--------|
| Large amount (≥ ₹50,000)     | +30    |
| Unusual / new location       | +25    |
| Rapid (3+ txns in 5 minutes) | +25    |
| Late-night (00:00–05:00)     | +20    |

- Score **≥ 50** → transaction marked **suspicious** + alert created
- Score **≥ 80** → account **automatically frozen** (via MySQL trigger)

## 🗄️ Database (MySQL — beginner friendly)

Tables: `admins`, `users`, `accounts`, `transactions`, `fraud_alerts`
SQL used: `CREATE TABLE`, `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `JOIN`,
`GROUP BY`, `ORDER BY`, aggregates (`SUM`, `COUNT`, `AVG`), and one simple
`AFTER INSERT` **trigger** to auto-freeze high-risk accounts.

## 🚀 Setup

```bash
# 1. install deps
npm install

# 2. create the database
mysql -u root -p < db/schema.sql

# 3. configure environment
cp .env.example .env       # edit DB credentials

# 4. fix the admin password hash (one-time)
node db/seed.js

# 5. start
npm start                  # http://localhost:3000
```

**Default login** — username: `admin`  ·  password: `admin123`

## 📂 Project structure

```
sql-fraud-detection-system/
├── server.js                  # Express entry
├── config/db.js               # MySQL connection pool
├── db/
│   ├── schema.sql             # tables + sample data + trigger
│   └── seed.js                # bcrypt-hash the admin user
├── middleware/auth.js
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── accountController.js
│   ├── transactionController.js
│   ├── alertController.js
│   ├── analyticsController.js
│   └── fraudEngine.js         # 🔥 risk-scoring logic
├── routes/index.js            # all API routes
└── public/                    # HTML/CSS/JS frontend
    ├── css/style.css
    ├── js/layout.js
    ├── login.html
    ├── dashboard.html
    ├── transactions.html
    ├── add-transaction.html
    ├── alerts.html
    ├── users.html
    └── analytics.html
```

## 🔌 API endpoints

```
POST   /api/auth/login              POST  /api/auth/logout    GET /api/auth/me
GET    /api/users                   POST  /api/users          DELETE /api/users/:id
GET    /api/accounts                POST  /api/accounts       PATCH /api/accounts/:id/status
GET    /api/transactions?search=&suspicious=
POST   /api/transactions            DELETE /api/transactions/:id
GET    /api/alerts                  PATCH /api/alerts/:id/status
GET    /api/analytics/summary|daily|by-type|top-risk
```

## 🧪 Try the fraud engine

From the **Add Transaction** page, try:
- `amount: 75000` → triggers “Large amount”
- `location: Tokyo` (for a user from Mumbai) → triggers “New location”
- submit 3+ transactions back-to-back → triggers “Rapid transactions”
- submit anything between 12 AM – 5 AM → triggers “Late-night”

Combine 2–3 of these and the account is auto-frozen by the SQL trigger.

---

Made for learning, demos, and interview portfolios.
