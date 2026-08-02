const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./config/db');
const { ensureSchema } = require('./db/init');
const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 1000*60*60*8 },
}));

app.use('/api', require('./routes'));
app.use(express.static(path.join(__dirname, 'public')));

// Root: send dashboard (auth gate handled client-side)
app.get('/', (_req, res) => res.redirect('/dashboard.html'));

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Server error' });
});

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await db.query('SELECT 1');
    await ensureSchema();
  } catch (err) {
    console.error('⛔ Database initialization failed.');
    console.error(err.message || err);
    process.exit(1);
  }

  const server = app.listen(PORT, () =>
    console.log(`🚀 Fraud Detection running at http://localhost:${PORT}`)
  );

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`⛔ Port ${PORT} is already in use. Set PORT to a free port.`);
      process.exit(1);
    }
    console.error('Server failed to start:', err.message || err);
    process.exit(1);
  });
}

startServer();
