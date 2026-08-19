// src/controllers/insights.controller.js
const pool = require('../config/database');

async function buscarInsights(req, res, next) {
  try {
    const [totalReservas] = await pool.query(`
      SELECT COUNT(*) AS total 
      FROM reservas
    `);

    const [totalConfirmadas] = await pool.query(`
      SELECT COUNT(*) AS confirmadas 
      FROM reservas 
      WHERE status = 'confirmada'
    `);

    const [valorTotal] = await pool.query(`
      SELECT SUM(valor_total) AS receita 
      FROM reservas 
      WHERE status = 'confirmada'
    `);

    const insights = {
      totalReservas: totalReservas[0].total,
      confirmadas: totalConfirmadas[0].confirmadas,
      receitaTotal: valorTotal[0].receita || 0
    };

    res.json(insights);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  buscarInsights
};