import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.resolve('skt_plans.db');
const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS skt_internet_plans (
    id TEXT PRIMARY KEY,
    name_ko TEXT NOT NULL,
    monthly_price_krw INTEGER NOT NULL,
    speed_label_ko TEXT,
    category_ko TEXT,
    is_active BOOLEAN DEFAULT 1,
    source_url TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS skt_internet_plan_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plan_id TEXT NOT NULL,
    monthly_price_krw INTEGER NOT NULL,
    captured_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (plan_id) REFERENCES skt_internet_plans(id)
  );
`);

export default db;
