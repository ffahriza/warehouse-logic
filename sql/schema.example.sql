CREATE DATABASE IF NOT EXISTS inventory_system
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE inventory_system;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  role ENUM('admin', 'user', 'viewer') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS catalog (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(100) NOT NULL,
  category VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  location VARCHAR(100) DEFAULT '',
  open_stock INT DEFAULT 0,
  stock_in INT DEFAULT 0,
  stock_out INT DEFAULT 0,
  on_hold INT DEFAULT 0,
  balance_stock INT DEFAULT 0,
  unit VARCHAR(50) DEFAULT 'Unit',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by INT NULL,
  UNIQUE KEY uk_catalog_code (code),
  KEY idx_catalog_balance_stock (balance_stock),
  CONSTRAINT fk_catalog_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS stock_in (
  id INT AUTO_INCREMENT PRIMARY KEY,
  transaction_date DATE NOT NULL,
  code VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  qty INT NOT NULL,
  po_number VARCHAR(100) NULL,
  do_number VARCHAR(100) NULL,
  project VARCHAR(100) NULL,
  supplier VARCHAR(100) NOT NULL,
  material_type ENUM('main', 'installation') NOT NULL,
  unit VARCHAR(50) DEFAULT 'Unit',
  category VARCHAR(100) DEFAULT 'Main Material',
  catalog_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by INT NULL,
  KEY idx_stock_in_code (code),
  KEY idx_stock_in_date (transaction_date),
  CONSTRAINT fk_stock_in_catalog FOREIGN KEY (catalog_id) REFERENCES catalog(id) ON DELETE SET NULL,
  CONSTRAINT fk_stock_in_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS stock_out (
  id INT AUTO_INCREMENT PRIMARY KEY,
  transaction_date DATE NOT NULL,
  code VARCHAR(100) NOT NULL,
  name VARCHAR(255) NOT NULL,
  brand VARCHAR(100) NOT NULL,
  qty INT NOT NULL,
  unit VARCHAR(50) DEFAULT 'Unit',
  project VARCHAR(100) NULL,
  catalog_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  created_by INT NULL,
  KEY idx_stock_out_code (code),
  KEY idx_stock_out_date (transaction_date),
  CONSTRAINT fk_stock_out_catalog FOREIGN KEY (catalog_id) REFERENCES catalog(id) ON DELETE SET NULL,
  CONSTRAINT fk_stock_out_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activity_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  action_type VARCHAR(50) NOT NULL,
  table_name VARCHAR(50) NULL,
  record_id INT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO users (id, username, role) VALUES (1, 'demo', 'admin');
