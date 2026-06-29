/**
 * routes/animals.js
 * GET    /api/animals            – list all (with filters)
 * GET    /api/animals/:id        – get one + diseases + health logs
 * POST   /api/animals            – create
 * PUT    /api/animals/:id        – update
 * DELETE /api/animals/:id        – delete
 * GET    /api/animals/:id/health – health log entries
 * POST   /api/animals/:id/health – add health log entry
 * POST   /api/animals/:id/disease – add disease
 * DELETE /api/animals/:id/disease/:disease – resolve disease
 */

const router = require('express').Router();
const { dbRun, dbGet, dbAll } = require('../db/database');

// ── List ────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { type, status, farmerId, search, pregnant } = req.query;
    let sql = `
      SELECT a.*,
             f.name AS farmer_name,
             GROUP_CONCAT(ad.disease, ',') AS diseases_raw
      FROM animals a
      LEFT JOIN farmers f ON f.id = a.farmer_id
      LEFT JOIN animal_diseases ad ON ad.animal_id = a.id AND ad.resolved = 0
      WHERE 1=1
    `;
    const params = [];
    if (type)      { sql += ' AND a.type = ?';      params.push(type); }
    if (status)    { sql += ' AND a.status = ?';    params.push(status); }
    if (farmerId)  { sql += ' AND a.farmer_id = ?'; params.push(farmerId); }
    if (pregnant !== undefined) { sql += ' AND a.pregnant = ?'; params.push(pregnant === 'true' ? 1 : 0); }
    if (search) {
      sql += ' AND (a.name LIKE ? OR a.breed LIKE ? OR a.id LIKE ? OR a.tag_no LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }
    sql += ' GROUP BY a.id ORDER BY a.name';

    const rows = await dbAll(sql, params);
    const animals = rows.map(r => ({
      ...r,
      pregnant: r.pregnant === 1,
      diseases: r.diseases_raw ? r.diseases_raw.split(',') : [],
      diseases_raw: undefined,
    }));
    res.json({ data: animals, total: animals.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Get one ─────────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const animal = await dbGet(
      `SELECT a.*, f.name AS farmer_name, f.phone AS farmer_phone
       FROM animals a LEFT JOIN farmers f ON f.id = a.farmer_id
       WHERE a.id = ?`,
      [req.params.id]
    );
    if (!animal) return res.status(404).json({ error: 'Animal not found' });

    const diseases = await dbAll(
      `SELECT disease, noted_at, resolved FROM animal_diseases WHERE animal_id = ? ORDER BY noted_at DESC`,
      [req.params.id]
    );
    const healthLogs = await dbAll(
      `SELECT * FROM health_logs WHERE animal_id = ? ORDER BY date DESC LIMIT 10`,
      [req.params.id]
    );
    const vaccinations = await dbAll(
      `SELECT * FROM vaccinations WHERE animal_id = ? ORDER BY date DESC`,
      [req.params.id]
    );

    res.json({
      ...animal,
      pregnant: animal.pregnant === 1,
      diseases,
      healthLogs,
      vaccinations,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Create ───────────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const {
      id, name, breed, type, age, weight, bcs, status = 'Active',
      milk_today = 0, farmer_id, tag_no, pregnant = false,
      last_vaccine, next_vaccine, health_score = 100,
    } = req.body;

    if (!name || !breed || !type || !farmer_id || !tag_no) {
      return res.status(400).json({ error: 'Missing required fields: name, breed, type, farmer_id, tag_no' });
    }

    // Auto-generate ID if not provided
    const newId = id || `A${Date.now().toString().slice(-6)}`;
    await dbRun(
      `INSERT INTO animals (id, name, breed, type, age, weight, bcs, status, milk_today, farmer_id, tag_no, pregnant, last_vaccine, next_vaccine, health_score)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [newId, name, breed, type, age, weight, bcs, status, milk_today, farmer_id, tag_no, pregnant ? 1 : 0, last_vaccine, next_vaccine, health_score]
    );
    const created = await dbGet('SELECT * FROM animals WHERE id = ?', [newId]);
    res.status(201).json({ ...created, pregnant: created.pregnant === 1 });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Animal ID or tag number already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// ── Update ───────────────────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const fields = ['name','breed','type','age','weight','bcs','status','milk_today','farmer_id','tag_no','pregnant','last_vaccine','next_vaccine','health_score'];
    const updates = [];
    const params = [];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        updates.push(`${f} = ?`);
        params.push(f === 'pregnant' ? (req.body[f] ? 1 : 0) : req.body[f]);
      }
    }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    updates.push(`updated_at = datetime('now')`);
    params.push(req.params.id);

    const result = await dbRun(`UPDATE animals SET ${updates.join(', ')} WHERE id = ?`, params);
    if (result.changes === 0) return res.status(404).json({ error: 'Animal not found' });

    const updated = await dbGet('SELECT * FROM animals WHERE id = ?', [req.params.id]);
    res.json({ ...updated, pregnant: updated.pregnant === 1 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Delete ───────────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const result = await dbRun('DELETE FROM animals WHERE id = ?', [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: 'Animal not found' });
    res.json({ message: 'Animal deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Health logs ──────────────────────────────────────────────────────────────
router.get('/:id/health', async (req, res) => {
  try {
    const logs = await dbAll(
      'SELECT * FROM health_logs WHERE animal_id = ? ORDER BY date DESC',
      [req.params.id]
    );
    res.json({ data: logs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/health', async (req, res) => {
  try {
    const { date, type, description, vet, cost = 0 } = req.body;
    if (!date || !type || !description) {
      return res.status(400).json({ error: 'date, type and description are required' });
    }
    const result = await dbRun(
      'INSERT INTO health_logs (animal_id, date, type, description, vet, cost) VALUES (?,?,?,?,?,?)',
      [req.params.id, date, type, description, vet, cost]
    );
    const log = await dbGet('SELECT * FROM health_logs WHERE id = ?', [result.lastID]);
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Diseases ─────────────────────────────────────────────────────────────────
router.post('/:id/disease', async (req, res) => {
  try {
    const { disease } = req.body;
    if (!disease) return res.status(400).json({ error: 'disease name required' });
    await dbRun('INSERT INTO animal_diseases (animal_id, disease) VALUES (?,?)', [req.params.id, disease]);
    res.status(201).json({ message: 'Disease added', animal_id: req.params.id, disease });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id/disease/:disease', async (req, res) => {
  try {
    await dbRun(
      `UPDATE animal_diseases SET resolved = 1 WHERE animal_id = ? AND disease = ?`,
      [req.params.id, req.params.disease]
    );
    res.json({ message: 'Disease resolved' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
