/**
 * routes/milk.js
 * GET    /api/milk           – list records (filterable by date range, farmer)
 * GET    /api/milk/daily     – aggregated daily totals (for charts)
 * POST   /api/milk           – add new collection entry
 * POST   /api/milk/daily     – upsert a daily aggregate row
 * PUT    /api/milk/:id       – update record
 * DELETE /api/milk/:id       – delete record
 * GET    /api/milk/stats     – summary statistics
 */

const router = require('express').Router();
const { dbRun, dbGet, dbAll } = require('../db/database');

// ── Daily aggregates (for charts) ────────────────────────────────────────────
router.get('/daily', async (req, res) => {
  try {
    const { from, to, limit = 30 } = req.query;
    let sql = 'SELECT * FROM milk_daily WHERE 1=1';
    const params = [];
    if (from) { sql += ' AND date >= ?'; params.push(from); }
    if (to)   { sql += ' AND date <= ?'; params.push(to); }
    sql += ' ORDER BY date DESC LIMIT ?';
    params.push(Number(limit));
    const rows = await dbAll(sql, params);
    res.json({ data: rows.reverse() });        // chronological order for charts
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Summary stats ─────────────────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const stats = await dbGet(
      `SELECT
         ROUND(SUM(total), 1)   AS total_milk,
         ROUND(AVG(fat), 2)     AS avg_fat,
         ROUND(AVG(snf), 2)     AS avg_snf,
         ROUND(SUM(amount), 0)  AS total_income,
         COUNT(*)               AS days_recorded,
         ROUND(AVG(total), 1)   AS avg_daily
       FROM milk_daily
       WHERE date >= date('now', ? || ' days')`,
      [`-${days}`]
    );
    const todayRow = await dbGet(`SELECT * FROM milk_daily ORDER BY date DESC LIMIT 1`);
    res.json({ period_days: Number(days), stats, today: todayRow });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── List individual records ───────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { from, to, farmerId, animalId, session, limit = 50 } = req.query;
    let sql = `
      SELECT mr.*, f.name AS farmer_name, a.name AS animal_name
      FROM milk_records mr
      LEFT JOIN farmers f ON f.id = mr.farmer_id
      LEFT JOIN animals a ON a.id = mr.animal_id
      WHERE 1=1
    `;
    const params = [];
    if (from)     { sql += ' AND mr.date >= ?';       params.push(from); }
    if (to)       { sql += ' AND mr.date <= ?';       params.push(to); }
    if (farmerId) { sql += ' AND mr.farmer_id = ?';   params.push(farmerId); }
    if (animalId) { sql += ' AND mr.animal_id = ?';   params.push(animalId); }
    if (session)  { sql += ' AND mr.session = ?';     params.push(session); }
    sql += ' ORDER BY mr.date DESC, mr.id DESC LIMIT ?';
    params.push(Number(limit));

    const rows = await dbAll(sql, params);
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Add collection entry ──────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const {
      date, farmer_id, animal_id, session = 'morning',
      quantity, fat, snf, rate = 52, notes,
    } = req.body;

    if (!date || !quantity) {
      return res.status(400).json({ error: 'date and quantity are required' });
    }
    if (isNaN(Number(quantity)) || Number(quantity) < 0) {
      return res.status(400).json({ error: 'quantity must be a non-negative number' });
    }

    const result = await dbRun(
      `INSERT INTO milk_records (date, farmer_id, animal_id, session, quantity, fat, snf, rate, notes)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [date, farmer_id, animal_id, session, quantity, fat, snf, rate, notes]
    );

    // Update daily aggregate
    await upsertDailyAggregate(date);

    const record = await dbGet('SELECT * FROM milk_records WHERE id = ?', [result.lastID]);
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Upsert daily aggregate ────────────────────────────────────────────────────
router.post('/daily', async (req, res) => {
  try {
    const { date, morning, evening, fat, snf, rate = 52 } = req.body;
    if (!date) return res.status(400).json({ error: 'date is required' });
    await dbRun(
      `INSERT INTO milk_daily (date, morning, evening, fat, snf, rate)
       VALUES (?,?,?,?,?,?)
       ON CONFLICT(date) DO UPDATE SET
         morning = excluded.morning,
         evening = excluded.evening,
         fat     = excluded.fat,
         snf     = excluded.snf,
         rate    = excluded.rate`,
      [date, morning || 0, evening || 0, fat, snf, rate]
    );
    const row = await dbGet('SELECT * FROM milk_daily WHERE date = ?', [date]);
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Update record ─────────────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const fields = ['date', 'farmer_id', 'animal_id', 'session', 'quantity', 'fat', 'snf', 'rate', 'notes'];
    const updates = [];
    const params = [];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        updates.push(`${f} = ?`);
        params.push(req.body[f]);
      }
    }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    params.push(req.params.id);
    const result = await dbRun(`UPDATE milk_records SET ${updates.join(', ')} WHERE id = ?`, params);
    if (result.changes === 0) return res.status(404).json({ error: 'Record not found' });

    const dateRow = await dbGet('SELECT date FROM milk_records WHERE id = ?', [req.params.id]);
    if (dateRow) await upsertDailyAggregate(dateRow.date);

    const updated = await dbGet('SELECT * FROM milk_records WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Delete record ─────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const record = await dbGet('SELECT date FROM milk_records WHERE id = ?', [req.params.id]);
    const result = await dbRun('DELETE FROM milk_records WHERE id = ?', [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: 'Record not found' });
    if (record) await upsertDailyAggregate(record.date);
    res.json({ message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Helper: rebuild daily row from individual records ─────────────────────────
async function upsertDailyAggregate(date) {
  const agg = await dbGet(
    `SELECT
       COALESCE(SUM(CASE WHEN session='morning' THEN quantity ELSE 0 END), 0) AS morning,
       COALESCE(SUM(CASE WHEN session='evening' THEN quantity ELSE 0 END), 0) AS evening,
       AVG(fat) AS fat, AVG(snf) AS snf, AVG(rate) AS rate
     FROM milk_records WHERE date = ?`,
    [date]
  );
  if (agg) {
    await dbRun(
      `INSERT INTO milk_daily (date, morning, evening, fat, snf, rate)
       VALUES (?,?,?,?,?,?)
       ON CONFLICT(date) DO UPDATE SET
         morning = excluded.morning,
         evening = excluded.evening,
         fat = excluded.fat,
         snf = excluded.snf,
         rate = excluded.rate`,
      [date, agg.morning, agg.evening, agg.fat, agg.snf, agg.rate || 52]
    );
  }
}

module.exports = router;
