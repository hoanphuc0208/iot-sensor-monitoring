const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_PATH = path.join(__dirname, '../../iot_monitor.db');

let SQL = null;
let db = null;

function persist() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function initDb() {
  if (db) return db;
  if (!SQL) {
    SQL = await initSqlJs();
  }

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS sensors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      unit TEXT NOT NULL,
      alert_threshold REAL NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sensor_id TEXT NOT NULL,
      recorded_at TEXT NOT NULL,
      value REAL NOT NULL,
      alert_threshold REAL NOT NULL,
      is_alert INTEGER NOT NULL,
      alert_status TEXT NOT NULL,
      FOREIGN KEY (sensor_id) REFERENCES sensors(id)
    );

    CREATE INDEX IF NOT EXISTS idx_readings_sensor_time
      ON readings (sensor_id, recorded_at);
  `);

  persist();
  return db;
}

function getDb() {
  if (!db) {
    throw new Error('Database chua duoc khoi tao. Hay goi await initDb() truoc.');
  }
  return db;
}

module.exports = {
  initDb,
  getDb,
  persist,
  DB_PATH,
};
