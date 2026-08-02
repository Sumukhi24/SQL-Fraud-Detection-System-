-- ============================================================
-- SQL Fraud Detection System - Database Schema
-- Beginner-friendly MySQL: tables, joins, triggers, aggregates
-- ============================================================

DROP DATABASE IF EXISTS fraud_detection;
CREATE DATABASE fraud_detection;
USE fraud_detection;

-- Admin users (login)
CREATE TABLE admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Bank customers
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(20),
  home_city VARCHAR(50),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Bank accounts
CREATE TABLE accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  account_number VARCHAR(20) UNIQUE NOT NULL,
  account_type ENUM('savings','current','credit') DEFAULT 'savings',
  balance DECIMAL(14,2) DEFAULT 0,
  status ENUM('active','frozen','closed') DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Transactions
CREATE TABLE transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  account_id INT NOT NULL,
  txn_type ENUM('debit','credit','transfer','withdrawal') DEFAULT 'debit',
  amount DECIMAL(14,2) NOT NULL,
  location VARCHAR(100),
  merchant VARCHAR(100),
  risk_score INT DEFAULT 0,
  is_suspicious TINYINT(1) DEFAULT 0,
  txn_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- Fraud alerts
CREATE TABLE fraud_alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  transaction_id INT NOT NULL,
  account_id INT NOT NULL,
  reason VARCHAR(255),
  risk_score INT,
  status ENUM('open','reviewed','dismissed') DEFAULT 'open',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);

-- ============================================================
-- TRIGGER: freeze account automatically on very high-risk txn
-- ============================================================
DELIMITER $$
CREATE TRIGGER trg_freeze_high_risk
AFTER INSERT ON transactions
FOR EACH ROW
BEGIN
  IF NEW.risk_score >= 80 THEN
    UPDATE accounts SET status = 'frozen' WHERE id = NEW.account_id;
  END IF;
END$$
DELIMITER ;

-- ============================================================
-- SAMPLE DATA
-- ============================================================
-- Default admin: username=admin password=admin123 (bcrypt hash)
INSERT INTO admins (username, password, full_name) VALUES
('admin', '$2a$10$E1Q5oZxq8b1QzN0G2y0c2eO9G3xJj6S2K9w0Q6Q6Q6Q6Q6Q6Q6Q6Q', 'System Administrator');
-- Note: the seed script (db/seed.js) re-creates the admin with a proper bcrypt hash.

INSERT INTO users (full_name, email, phone, home_city) VALUES
('Aarav Sharma', 'aarav@example.com', '9000000001', 'Mumbai'),
('Priya Verma', 'priya@example.com', '9000000002', 'Delhi'),
('Rohan Mehta', 'rohan@example.com', '9000000003', 'Bangalore'),
('Sneha Iyer',  'sneha@example.com', '9000000004', 'Chennai'),
('Vikram Singh','vikram@example.com','9000000005', 'Pune');

INSERT INTO accounts (user_id, account_number, account_type, balance) VALUES
(1, 'AC1001', 'savings', 250000),
(2, 'AC1002', 'current', 1200000),
(3, 'AC1003', 'savings', 85000),
(4, 'AC1004', 'credit',  50000),
(5, 'AC1005', 'savings', 430000);

INSERT INTO transactions (account_id, txn_type, amount, location, merchant, risk_score, is_suspicious) VALUES
(1,'debit', 1500,  'Mumbai',    'Amazon',     5,  0),
(1,'debit', 800,   'Mumbai',    'Swiggy',     5,  0),
(2,'credit',50000, 'Delhi',     'Salary',     0,  0),
(3,'withdrawal',20000,'Bangalore','ATM',     10, 0),
(4,'debit', 9999,  'Chennai',   'Flipkart',   15, 0),
(5,'debit', 2500,  'Pune',      'Zomato',     5,  0);
