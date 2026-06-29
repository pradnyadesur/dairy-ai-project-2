/**
 * routes/vaccinations.js
 * GET    /api/vaccinations           – list all (filterable by status, animal)
 * GET    /api/vaccinations/due       – upcoming + overdue in next N days
 * GET    /api/vaccinations/:id       – get one
 * POST   /api/vaccinations           – create
 * PUT    /api/vaccinations/:id       – update / mark done
 * DELETE /api/vaccinations/:id       – delete
 */

const router = require('express').Router();
const { dbRun, dbGet, dbAll } = require('../db/database');

// ── Due / Overdue alert endpoint ──────────────────────────────────────────────
router.get('/due', async (req, res) => {
  try {
    const { days = 14 } = req.query;
    const rows = await dbAll(
      `SELECT v.*, a.name AS animal_name, a.breed, a.tag_no, a.type
       FROM vaccinations v
       JOIN animals a ON a.id = v.animal_id
       WHERE v.status IN ('Overdue', 'Due Soon')
          OR (v.status = 'Upcoming' AND v.next_due <= date('now', ? || ' days'))
       ORDER BY v.next_due ASC`,
      [`+${days}`]
    );
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── List ──────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { status, animalId, vet, search } = req.query;
    let sql = `
      SELECT v.*, a.name AS animal_name, a.breed, a.tag_no, a.type, f.name AS farmer_name
      FROM vaccinations v
      JOIN animals a ON a.id = v.animal_id
      LEFT JOIN farmers f ON f.id = a.farmer_id
      WHERE 1=1
    `;
    const params = [];
    if (status)   { sql += ' AND v.status = ?';     params.push(status); }
    if (animalId) { sql += ' AND v.animal_id = ?';  params.push(animalId); }
    if (vet)      { sql += ' AND v.vet LIKE ?';     params.push(`%${vet}%`); }
    if (search) {
      sql += ' AND (a.name LIKE ? OR v.vaccine LIKE ? OR v.id LIKE ?)';
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    sql += ' ORDER BY v.next_due ASC';
    const rows = await dbAll(sql, params);
    res.json({ data: rows, total: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Get one ───────────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const row = await dbGet(
      `SELECT v.*, a.name AS animal_name, a.breed, a.tag_no, a.type
       FROM vaccinations v JOIN animals a ON a.id = v.animal_id
       WHERE v.id = ?`,
      [req.params.id]
    );
    if (!row) return res.status(404).json({ error: 'Vaccination not found' });
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Create ────────────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { animal_id, vaccine, date, next_due, vet, notes } = req.body;
    if (!animal_id || !vaccine || !date || !next_due) {
      return res.status(400).json({ error: 'animal_id, vaccine, date and next_due are required' });
    }
    const newId = `V${Date.now().toString().slice(-8)}`;
    const status = computeStatus(next_due);
    await dbRun(
      `INSERT INTO vaccinations (id, animal_id, vaccine, date, next_due, vet, status, notes)
       VALUES (?,?,?,?,?,?,?,?)`,
      [newId, animal_id, vaccine, date, next_due, vet, status, notes]
    );
    // Also update animals.last_vaccine / next_vaccine
    await dbRun(
      `UPDATE animals SET last_vaccine = ?, next_vaccine = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [date, next_due, animal_id]
    );
    const created = await dbGet('SELECT * FROM vaccinations WHERE id = ?', [newId]);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Update ────────────────────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const fields = ['animal_id', 'vaccine', 'date', 'next_due', 'vet', 'status', 'notes'];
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
    const result = await dbRun(`UPDATE vaccinations SET ${updates.join(', ')} WHERE id = ?`, params);
    if (result.changes === 0) return res.status(404).json({ error: 'Vaccination not found' });
    const updated = await dbGet('SELECT * FROM vaccinations WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Delete ────────────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const result = await dbRun('DELETE FROM vaccinations WHERE id = ?', [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ error: 'Vaccination not found' });
    res.json({ message: 'Vaccination deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Helper ────────────────────────────────────────────────────────────────────
function computeStatus(nextDue) {
  const today = new Date();
  const due = new Date(nextDue);
  const diff = (due - today) / (1000 * 60 * 60 * 24);
  if (diff < 0) return 'Overdue';
  if (diff <= 14) return 'Due Soon';
  return 'Upcoming';
}

module.exports = router;
