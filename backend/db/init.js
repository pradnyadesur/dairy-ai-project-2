/**
 * db/init.js — Create all tables and seed with initial data.
 * Run once: node db/init.js
 */

const { getDb, dbRun } = require('./database');

// ── Schema DDL ──────────────────────────────────────────────────────────────

const SCHEMA = `
-- Farmers table
CREATE TABLE IF NOT EXISTS farmers (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  village      TEXT NOT NULL,
  district     TEXT NOT NULL,
  state        TEXT NOT NULL,
  phone        TEXT NOT NULL,
  joined       TEXT NOT NULL,
  created_at   TEXT DEFAULT (datetime('now')),
  updated_at   TEXT DEFAULT (datetime('now'))
);

-- Animals table
CREATE TABLE IF NOT EXISTS animals (
  id             TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  breed          TEXT NOT NULL,
  type           TEXT NOT NULL CHECK(type IN ('Cow', 'Buffalo')),
  age            REAL NOT NULL,
  weight         REAL NOT NULL,
  bcs            TEXT NOT NULL,
  status         TEXT NOT NULL CHECK(status IN ('Active', 'Sick', 'Sold', 'Deceased')),
  milk_today     REAL DEFAULT 0,
  farmer_id      TEXT NOT NULL REFERENCES farmers(id) ON DELETE RESTRICT,
  tag_no         TEXT UNIQUE NOT NULL,
  pregnant       INTEGER NOT NULL DEFAULT 0,
  last_vaccine   TEXT,
  next_vaccine   TEXT,
  health_score   INTEGER NOT NULL DEFAULT 100 CHECK(health_score BETWEEN 0 AND 100),
  created_at     TEXT DEFAULT (datetime('now')),
  updated_at     TEXT DEFAULT (datetime('now'))
);

-- Animal diseases (many-to-many via junction)
CREATE TABLE IF NOT EXISTS animal_diseases (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  animal_id  TEXT NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
  disease    TEXT NOT NULL,
  noted_at   TEXT DEFAULT (datetime('now')),
  resolved   INTEGER DEFAULT 0
);

-- Milk collection records
CREATE TABLE IF NOT EXISTS milk_records (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  date       TEXT NOT NULL,
  farmer_id  TEXT REFERENCES farmers(id) ON DELETE SET NULL,
  animal_id  TEXT REFERENCES animals(id) ON DELETE SET NULL,
  session    TEXT NOT NULL CHECK(session IN ('morning', 'evening', 'combined')),
  quantity   REAL NOT NULL CHECK(quantity >= 0),
  fat        REAL,
  snf        REAL,
  rate       REAL NOT NULL DEFAULT 52,
  amount     REAL GENERATED ALWAYS AS (quantity * rate) STORED,
  notes      TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Daily aggregated milk totals (for charts & reports)
CREATE TABLE IF NOT EXISTS milk_daily (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  date       TEXT NOT NULL UNIQUE,
  morning    REAL NOT NULL DEFAULT 0,
  evening    REAL NOT NULL DEFAULT 0,
  total      REAL GENERATED ALWAYS AS (morning + evening) STORED,
  fat        REAL,
  snf        REAL,
  rate       REAL DEFAULT 52,
  amount     REAL GENERATED ALWAYS AS ((morning + evening) * rate) STORED
);

-- Vaccinations
CREATE TABLE IF NOT EXISTS vaccinations (
  id         TEXT PRIMARY KEY,
  animal_id  TEXT NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
  vaccine    TEXT NOT NULL,
  date       TEXT NOT NULL,
  next_due   TEXT NOT NULL,
  vet        TEXT,
  status     TEXT NOT NULL CHECK(status IN ('Upcoming', 'Due Soon', 'Overdue', 'Done')) DEFAULT 'Upcoming',
  notes      TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Health logs
CREATE TABLE IF NOT EXISTS health_logs (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  animal_id  TEXT NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
  date       TEXT NOT NULL,
  type       TEXT NOT NULL CHECK(type IN ('Checkup', 'Treatment', 'Surgery', 'Lab', 'Other')),
  description TEXT NOT NULL,
  vet        TEXT,
  cost       REAL DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_animals_farmer ON animals(farmer_id);
CREATE INDEX IF NOT EXISTS idx_animals_status ON animals(status);
CREATE INDEX IF NOT EXISTS idx_milk_records_date ON milk_records(date);
CREATE INDEX IF NOT EXISTS idx_milk_records_farmer ON milk_records(farmer_id);
CREATE INDEX IF NOT EXISTS idx_vaccinations_animal ON vaccinations(animal_id);
CREATE INDEX IF NOT EXISTS idx_vaccinations_status ON vaccinations(status);
CREATE INDEX IF NOT EXISTS idx_vaccinations_next_due ON vaccinations(next_due);
CREATE INDEX IF NOT EXISTS idx_health_logs_animal ON health_logs(animal_id);
`;

// ── Seed Data ───────────────────────────────────────────────────────────────

async function seedFarmers() {
  const farmers = [
    ['F001', 'Ramesh Patel',    'Anand',    'Anand',      'Gujarat',   '+91 98765 43210', '2023-04-15'],
    ['F002', 'Suresh Kumar',    'Hisar',    'Hisar',      'Haryana',   '+91 87654 32109', '2022-09-01'],
    ['F003', 'Manjunath Reddy', 'Gulbarga', 'Kalaburagi', 'Karnataka', '+91 76543 21098', '2024-01-20'],
    ['F004', 'Babulal Meena',   'Barmer',   'Barmer',     'Rajasthan', '+91 65432 10987', '2023-11-10'],
    ['F005', 'Harpal Singh',    'Karnal',   'Karnal',     'Haryana',   '+91 54321 09876', '2022-06-05'],
  ];
  for (const f of farmers) {
    await dbRun(
      `INSERT OR IGNORE INTO farmers (id, name, village, district, state, phone, joined) VALUES (?,?,?,?,?,?,?)`,
      f
    );
  }
}

async function seedAnimals() {
  const animals = [
    ['A001','Lakshmi',  'Gir',         'Cow',    4.5, 420, 'Healthy',    'Active', 18.5, 'F001','GJ-001', 0,'2024-12-10','2025-06-10', 95],
    ['A002','Kamdhenu', 'Sahiwal',     'Cow',    5.2, 390, 'Normal',     'Active', 14.2, 'F001','PB-002', 1,'2025-01-15','2025-07-15', 88],
    ['A003','Ganga',    'Murrah',      'Buffalo',6.0, 520, 'Healthy',    'Active', 24.0, 'F002','HR-003', 0,'2025-02-01','2025-08-01', 92],
    ['A004','Nandini',  'Jaffarabadi', 'Buffalo',4.8, 580, 'Overweight', 'Active', 20.5, 'F002','GJ-004', 0,'2024-11-20','2025-05-20', 72],
    ['A005','Savitri',  'Red Sindhi',  'Cow',    3.5, 310, 'Normal',     'Active', 12.0, 'F003','RJ-005', 0,'2025-03-10','2025-09-10', 90],
    ['A006','Durga',    'Mehsana',     'Buffalo',7.2, 490, 'Thin',       'Sick',    8.0, 'F003','GJ-006', 0,'2024-10-05','2025-04-05', 45],
    ['A007','Rukmini',  'Tharparkar',  'Cow',    5.8, 360, 'Normal',     'Active', 10.5, 'F004','RJ-007', 1,'2025-01-28','2025-07-28', 85],
    ['A008','Surabhi',  'Surti',       'Buffalo',4.2, 430, 'Healthy',    'Active', 16.5, 'F004','GJ-008', 0,'2025-04-15','2025-10-15', 93],
    ['A009','Bhavani',  'Hariana',     'Cow',    6.5, 380, 'Normal',     'Active', 11.0, 'F005','HR-009', 0,'2025-02-20','2025-08-20', 82],
    ['A010','Kalyani',  'Murrah',      'Buffalo',5.5, 510, 'Healthy',    'Active', 22.0, 'F005','HR-010', 0,'2025-03-25','2025-09-25', 96],
  ];
  for (const a of animals) {
    await dbRun(
      `INSERT OR IGNORE INTO animals
        (id,name,breed,type,age,weight,bcs,status,milk_today,farmer_id,tag_no,pregnant,last_vaccine,next_vaccine,health_score)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      a
    );
  }
  // Diseases
  await dbRun(`INSERT OR IGNORE INTO animal_diseases (animal_id, disease) VALUES ('A004','Mastitis')    ON CONFLICT DO NOTHING`).catch(()=>{});
  await dbRun(`INSERT OR IGNORE INTO animal_diseases (animal_id, disease) VALUES ('A006','Foot and Mouth')  ON CONFLICT DO NOTHING`).catch(()=>{});
  
  // Re-insert diseases using a safer approach
  const existing = await new Promise(resolve => {
    const d = require('./database');
    d.dbAll('SELECT animal_id, disease FROM animal_diseases').then(resolve).catch(() => resolve([]));
  });
  if (existing.length === 0) {
    await dbRun(`INSERT INTO animal_diseases (animal_id, disease) VALUES ('A004','Mastitis')`).catch(()=>{});
    await dbRun(`INSERT INTO animal_diseases (animal_id, disease) VALUES ('A006','Foot and Mouth')`).catch(()=>{});
  }
}

async function seedMilk() {
  const records = [
    ['2025-06-01', 85.5, 71.2, 6.2, 8.8, 52],
    ['2025-06-02', 88.0, 74.5, 6.4, 8.9, 52],
    ['2025-06-03', 86.2, 72.8, 6.1, 8.7, 52],
    ['2025-06-04', 90.1, 76.3, 6.5, 9.0, 54],
    ['2025-06-05', 87.5, 73.0, 6.3, 8.8, 54],
    ['2025-06-06', 91.0, 77.0, 6.6, 9.1, 54],
    ['2025-06-07', 89.5, 75.5, 6.4, 8.9, 54],
    ['2025-06-08', 92.0, 78.5, 6.7, 9.2, 56],
    ['2025-06-09', 88.8, 74.2, 6.5, 8.8, 56],
    ['2025-06-10', 93.5, 79.0, 6.8, 9.3, 56],
  ];
  for (const r of records) {
    await dbRun(
      `INSERT OR IGNORE INTO milk_daily (date, morning, evening, fat, snf, rate) VALUES (?,?,?,?,?,?)`,
      r
    );
  }
}

async function seedVaccinations() {
  const vax = [
    ['V001','A001','FMD Vaccine', '2024-12-10','2025-06-10','Dr. Ramesh Shah', 'Due Soon'],
    ['V002','A002','Brucellosis', '2025-01-15','2025-07-15','Dr. Priya Nair',  'Upcoming'],
    ['V003','A003','HS Vaccine',  '2025-02-01','2025-08-01','Dr. Ramesh Shah', 'Upcoming'],
    ['V004','A006','FMD Vaccine', '2024-10-05','2025-04-05','Dr. Anand Kumar', 'Overdue'],
    ['V005','A007','BQ Vaccine',  '2025-01-28','2025-07-28','Dr. Priya Nair',  'Upcoming'],
  ];
  for (const v of vax) {
    await dbRun(
      `INSERT OR IGNORE INTO vaccinations (id, animal_id, vaccine, date, next_due, vet, status) VALUES (?,?,?,?,?,?,?)`,
      v
    );
  }
}

// ── Main ────────────────────────────────────────────────────────────────────

async function init() {
  console.log('🏗️  Initializing Dairy AI database...\n');
  const db = getDb();

  // Create tables
  await new Promise((resolve, reject) => {
    db.exec(SCHEMA, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
  console.log('✅ Schema created');

  // Seed data
  await seedFarmers();   console.log('✅ Farmers seeded');
  await seedAnimals();   console.log('✅ Animals seeded');
  await seedMilk();      console.log('✅ Milk records seeded');
  await seedVaccinations(); console.log('✅ Vaccinations seeded');

  console.log('\n🎉 Database ready! Run: npm start\n');
  process.exit(0);
}

init().catch((err) => {
  console.error('❌ Init failed:', err);
  process.exit(1);
});
