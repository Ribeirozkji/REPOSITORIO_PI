// src/controllers/hospedes.controller.js
const pool = require('../config/database');

async function listarHospedes(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT * FROM hospedes
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function cadastrarHospede(req, res, next) {
  const { nome_hospedes, email, telefone, aniversario, pousada_id } = req.body;
  const pousadaId = pousada_id || null;

  try {
    const [result] = await pool.query(
      `
      INSERT INTO hospedes 
      (nome_hospedes, email, telefone, aniversario, pousada_id) 
      VALUES (?, ?, ?, ?, ?)
      `,
      [nome_hospedes, email, telefone, aniversario, pousadaId]
    );

    res.json({
      success: true,
      hospede_id: result.insertId
    });
  } catch (err) {
    next(err);
  }
}

async function listarSazonalidadeClientes(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT 
        MONTH(created_at) AS mes,
        COUNT(*) AS total
      FROM hospedes
      GROUP BY mes
      ORDER BY mes
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarHospedes,
  cadastrarHospede,
  listarSazonalidadeClientes
};
