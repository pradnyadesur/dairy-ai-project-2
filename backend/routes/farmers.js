/**
 * routes/farmers.js
 * GET    /api/farmers         – list all
 * GET    /api/farmers/:id     – get one + animals
 * POST   /api/farmers         – create
 * PUT    /api/farmers/:id     – update
 * DELETE /api/farmers/:id     – delete
 * GET    /api/farmers/:id/milk-summary – aggregated milk stats
 */

const router = require('express').Router();
const { dbRun, dbGet, dbAll } = require('../db/database');

// ── List ────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { search, state } = req.query;
    let sql = `
      SELECT f.*,
             COUNT(a.id)         AS total_animals,
             COALESCE(SUM(a.milk_today), 0) AS milk_today
      FROM farmers f
      LEFT JOIN animals a ON a.farmer_id = f.id
      WHERE 1=1
    `;
    const params = [];
    if (state) { sql += ' AND f.state = ?'; params.push(state); }
    if (search) {
      sql += ' AND (f.name LIKE ? OR f.village LIKE ? OR f.id LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    sql += ' GROUP BY f.id ORDER BY f.name';

    const farmers = await dbAll(sql, params);
    res.json({ data: farmers, total: farmers.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Get one ──────────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const farmer = await dbGet(
      `SELECT f.*,
              COUNT(a.id) AS total_animals,
              COALESCE(SUM(a.milk_today), 0) AS milk_today
       FROM farmers f
       LEFT JOIN animals a ON a.farmer_id = f.id
       WHERE f.id = ?
       GROUP BY f.id`,
      [req.params.id]
    );
    if (!farmer) return res.status(404).json({ error: 'Farmer not found' });

    const animals = await dbAll(
      `SELECT a.*, GROUP_CONCAT(ad.disease, ',') AS diseases_raw
       FROM animals a
       LEFT JOIN animal_diseases ad ON ad.animal_id = a.id AND ad.resolved = 0
       WHERE a.farmer_id = ?
       GROUP BY a.id`,
      [req.params.id]
    );

    const recentMilk = await dbAll(
      `SELECT date, SUM(quantity) AS total_qty, AVG(fat) AS avg_fat, SUM(amount) AS total_amount
       FROM milk_records
       WHERE farmer_id = ?
       GROUP BY date
       ORDER BY date DESC
       LIMIT 30`,
      [req.params.id]
    );

    res.json({
      ...farmer,
      animals: animals.map(a => ({
        ...a,
        pregnant: a.pregnant === 1,
        diseases: a.diseases_raw ? a.diseases_raw.split(',') : [],
        diseases_raw: undefined,
      })),
      recentMilk,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Create ───────────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { name, village, district, state, phone, joined } = req.body;
    if (!name || !village || !district || !state || !phone) {
      return res.status(400).json({ error: 'name, village, district, state and phone are required' });
    }
    const newId = `F${Date.now().toString().slice(-6)}`;
    const joinDate = joined || new Date().toISOString().slice(0, 10);
    await dbRun(
      'INSERT INTO farmers (id, name, village, district, state, phone, joined) VALUES (?,?,?,?,?,?,?)',
      [newId, name, village, district, state, phone, joinDate]
    );
    const created = await dbGet('SELECT * FROM farmers WHERE id = ?', [newId]);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Update ───────────────────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const fields = ['name', 'village', 'district', 'state', 'phone', 'joined'];
    const updates = [];
    const params = [];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        updates.push(`${f} = ?`);
        params.push(req.body[f]);
      }
    }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    updates.push(`updated_at = datetime('now')`);
    params.push(req.params.id);

    const result = await dbRun(`UPDATE farmers SET ${updates.join(', ')} WHERE id = ?`, params);
    if (result.changes === 0) return res.status(404).json({ error: 'Farmer not found' });
    const updated = await dbGet('SELECT * FROM farmers WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Delete ───────────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const animalCount = await dbGet('SELECT COUNT(*) AS c FROM animals WHERE farmer_id = ?', [req.params.id]);
    if (animalCount.c > 0) {
      return res.status(409).json({ error: `Cannot delete: farmer has ${animalCount.c} animal(s). Reassign or remove them first.` });
    }
    const result = await dbRun('DELETE FROM farmers WHERE id = ?', [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: 'Farmer not found' });
    res.json({ message: 'Farmer deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Milk Summary ─────────────────────────────────────────────────────────────
router.get('/:id/milk-summary', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const summary = await dbAll(
      `SELECT date,
              SUM(quantity)   AS total_qty,
              AVG(fat)        AS avg_fat,
              AVG(snf)        AS avg_snf,
              SUM(amount)     AS total_amount
       FROM milk_records
       WHERE farmer_id = ?
         AND date >= date('now', ? || ' days')
       GROUP BY date
       ORDER BY date ASC`,
      [req.params.id, `-${days}`]
    );
    const totals = await dbGet(
      `SELECT SUM(quantity) AS total_qty, SUM(amount) AS total_amount, AVG(fat) AS avg_fat
       FROM milk_records WHERE farmer_id = ?`,
      [req.params.id]
    );
    res.json({ summary, totals });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
