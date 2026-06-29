/**
 * routes/dashboard.js
 * GET /api/dashboard/summary  – single call returns all KPIs + trends
 */

const router = require('express').Router();
const { dbGet, dbAll } = require('../db/database');

router.get('/summary', async (req, res) => {
  try {
    // Animals KPIs
    const animalStats = await dbGet(`
      SELECT
        COUNT(*)                                      AS total_animals,
        SUM(CASE WHEN type='Cow'     THEN 1 ELSE 0 END) AS total_cows,
        SUM(CASE WHEN type='Buffalo' THEN 1 ELSE 0 END) AS total_buffaloes,
        SUM(CASE WHEN status='Active' THEN 1 ELSE 0 END) AS active_animals,
        SUM(CASE WHEN status='Sick'  THEN 1 ELSE 0 END)  AS sick_animals,
        SUM(CASE WHEN pregnant=1     THEN 1 ELSE 0 END)  AS pregnant_animals,
        ROUND(AVG(health_score), 1)                   AS avg_health_score,
        ROUND(SUM(milk_today), 1)                     AS total_milk_today
      FROM animals
    `);

    // Farmer count
    const farmerStats = await dbGet('SELECT COUNT(*) AS total_farmers FROM farmers');

    // Milk last 7 days
    const milkTrend = await dbAll(`
      SELECT date, morning, evening, total, fat, snf, amount
      FROM milk_daily
      ORDER BY date DESC
      LIMIT 7
    `);

    // Vaccination alerts
    const vaccinationAlerts = await dbAll(`
      SELECT v.id, v.animal_id, v.vaccine, v.next_due, v.status,
             a.name AS animal_name, a.tag_no
      FROM vaccinations v
      JOIN animals a ON a.id = v.animal_id
      WHERE v.status IN ('Overdue','Due Soon')
      ORDER BY v.next_due ASC
      LIMIT 10
    `);

    // Sick animals
    const sickAnimals = await dbAll(`
      SELECT a.id, a.name, a.breed, a.type, a.health_score, a.status,
             GROUP_CONCAT(ad.disease,', ') AS diseases
      FROM animals a
      LEFT JOIN animal_diseases ad ON ad.animal_id = a.id AND ad.resolved=0
      WHERE a.status = 'Sick' OR a.health_score < 60
      GROUP BY a.id
      ORDER BY a.health_score ASC
      LIMIT 5
    `);

    // Top milk producers today
    const topProducers = await dbAll(`
      SELECT a.id, a.name, a.breed, a.type, a.milk_today, f.name AS farmer_name
      FROM animals a
      LEFT JOIN farmers f ON f.id = a.farmer_id
      ORDER BY a.milk_today DESC
      LIMIT 5
    `);

    // Monthly income (last 30 days)
    const incomeStats = await dbGet(`
      SELECT
        ROUND(SUM(amount), 0) AS total_income,
        ROUND(AVG(amount), 0) AS avg_daily_income,
        COUNT(*) AS days
      FROM milk_daily
      WHERE date >= date('now', '-30 days')
    `);

    res.json({
      animals:           animalStats,
      farmers:           farmerStats,
      milkTrend:         milkTrend.reverse(),   // chronological
      vaccinationAlerts,
      sickAnimals,
      topProducers,
      income:            incomeStats,
      generatedAt:       new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
