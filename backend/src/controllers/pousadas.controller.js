// src/controllers/pousadas.controller.js
const pool = require('../config/database');

async function listarPousadas(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT * FROM pousadas
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarPousadas
};