/**
 * routes/reports.js
 * GET /api/reports/farmer/:id     – per-farmer report (milk, animals, income)
 * GET /api/reports/milk-summary   – date-range milk summary
 * GET /api/reports/health         – herd health overview
 * GET /api/reports/vaccination    – vaccination compliance report
 */

const router = require('express').Router();
const { dbGet, dbAll } = require('../db/database');

// ── Per-farmer report ─────────────────────────────────────────────────────────
router.get('/farmer/:id', async (req, res) => {
  try {
    const { from, to } = req.query;
    const dateFrom = from || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const dateTo   = to   || new Date().toISOString().slice(0, 10);

    const farmer = await dbGet('SELECT * FROM farmers WHERE id = ?', [req.params.id]);
    if (!farmer) return res.status(404).json({ error: 'Farmer not found' });

    const animals = await dbAll(
      `SELECT a.*, GROUP_CONCAT(ad.disease,', ') AS diseases
       FROM animals a
       LEFT JOIN animal_diseases ad ON ad.animal_id=a.id AND ad.resolved=0
       WHERE a.farmer_id=? GROUP BY a.id`,
      [req.params.id]
    );

    const milkByDay = await dbAll(
      `SELECT date,
              SUM(quantity)        AS qty,
              AVG(fat)             AS fat,
              AVG(snf)             AS snf,
              AVG(rate)            AS rate,
              SUM(amount)          AS income
       FROM milk_records
       WHERE farmer_id=? AND date BETWEEN ? AND ?
       GROUP BY date
       ORDER BY date ASC`,
      [req.params.id, dateFrom, dateTo]
    );

    const totals = await dbGet(
      `SELECT SUM(quantity) AS total_milk, SUM(amount) AS total_income, AVG(fat) AS avg_fat
       FROM milk_records
       WHERE farmer_id=? AND date BETWEEN ? AND ?`,
      [req.params.id, dateFrom, dateTo]
    );

    res.json({
      farmer,
      period: { from: dateFrom, to: dateTo },
      animals: animals.map(a => ({ ...a, pregnant: a.pregnant === 1 })),
      milkByDay,
      totals,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Milk summary report ───────────────────────────────────────────────────────
router.get('/milk-summary', async (req, res) => {
  try {
    const { from, to, groupBy = 'day' } = req.query;
    const dateFrom = from || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const dateTo   = to   || new Date().toISOString().slice(0, 10);

    let groupExpr = 'date';
    if (groupBy === 'week')  groupExpr = "strftime('%Y-W%W', date)";
    if (groupBy === 'month') groupExpr = "strftime('%Y-%m', date)";

    const rows = await dbAll(
      `SELECT ${groupExpr} AS period,
              SUM(morning)  AS morning,
              SUM(evening)  AS evening,
              SUM(total)    AS total,
              AVG(fat)      AS avg_fat,
              AVG(snf)      AS avg_snf,
              SUM(amount)   AS income
       FROM milk_daily
       WHERE date BETWEEN ? AND ?
       GROUP BY period
       ORDER BY period ASC`,
      [dateFrom, dateTo]
    );

    const summary = await dbGet(
      `SELECT SUM(total) AS grand_total, SUM(amount) AS grand_income, AVG(fat) AS avg_fat, COUNT(*) AS days
       FROM milk_daily WHERE date BETWEEN ? AND ?`,
      [dateFrom, dateTo]
    );

    // Per-farmer breakdown
    const byFarmer = await dbAll(
      `SELECT f.id, f.name,
              SUM(mr.quantity) AS total_milk,
              SUM(mr.amount)   AS total_income,
              AVG(mr.fat)      AS avg_fat
       FROM milk_records mr
       JOIN farmers f ON f.id = mr.farmer_id
       WHERE mr.date BETWEEN ? AND ?
       GROUP BY f.id
       ORDER BY total_milk DESC`,
      [dateFrom, dateTo]
    );

    res.json({ period: { from: dateFrom, to: dateTo }, rows, summary, byFarmer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Herd health report ────────────────────────────────────────────────────────
router.get('/health', async (req, res) => {
  try {
    const healthDist = await dbAll(`
      SELECT
        CASE
          WHEN health_score >= 90 THEN 'Excellent (90-100)'
          WHEN health_score >= 75 THEN 'Good (75-89)'
          WHEN health_score >= 60 THEN 'Fair (60-74)'
          ELSE 'Poor (<60)'
        END AS band,
        COUNT(*) AS count
      FROM animals
      GROUP BY band
      ORDER BY MIN(health_score) DESC
    `);

    const diseaseFreq = await dbAll(`
      SELECT disease, COUNT(*) AS count
      FROM animal_diseases
      WHERE resolved = 0
      GROUP BY disease
      ORDER BY count DESC
    `);

    const breedStats = await dbAll(`
      SELECT breed, type,
             COUNT(*)                     AS count,
             ROUND(AVG(health_score), 1)  AS avg_health,
             ROUND(AVG(milk_today), 1)    AS avg_milk
      FROM animals
      GROUP BY breed, type
      ORDER BY avg_milk DESC
    `);

    const overall = await dbGet(`
      SELECT ROUND(AVG(health_score),1) AS avg_health,
             SUM(CASE WHEN status='Sick' THEN 1 ELSE 0 END) AS sick_count,
             COUNT(*) AS total
      FROM animals
    `);

    res.json({ overall, healthDist, diseaseFreq, breedStats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Vaccination compliance report ─────────────────────────────────────────────
router.get('/vaccination', async (req, res) => {
  try {
    const byStatus = await dbAll(`
      SELECT status, COUNT(*) AS count
      FROM vaccinations
      GROUP BY status
      ORDER BY CASE status WHEN 'Overdue' THEN 1 WHEN 'Due Soon' THEN 2 WHEN 'Upcoming' THEN 3 ELSE 4 END
    `);

    const byVaccine = await dbAll(`
      SELECT vaccine,
             COUNT(*) AS total,
             SUM(CASE WHEN status='Done'    THEN 1 ELSE 0 END) AS done,
             SUM(CASE WHEN status='Overdue' THEN 1 ELSE 0 END) AS overdue
      FROM vaccinations
      GROUP BY vaccine
      ORDER BY overdue DESC, total DESC
    `);

    const upcoming30 = await dbAll(`
      SELECT v.*, a.name AS animal_name, a.tag_no, f.name AS farmer_name
      FROM vaccinations v
      JOIN animals a ON a.id = v.animal_id
      LEFT JOIN farmers f ON f.id = a.farmer_id
      WHERE v.next_due BETWEEN date('now') AND date('now', '+30 days')
        AND v.status != 'Done'
      ORDER BY v.next_due ASC
    `);

    res.json({ byStatus, byVaccine, upcoming30 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
