// src/controllers/analytics.controller.js
const pool = require('../config/database');

async function listarStatusReservas(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT status, COUNT(*) AS total
      FROM reservas
      GROUP BY status
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function listarReceitaMensal(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT 
        MONTH(data_checkin) AS mes, 
        SUM(valor_total) AS receita
      FROM reservas
      WHERE status = 'confirmada'
      GROUP BY mes
      ORDER BY mes
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function listarReservasPorAcomodacao(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT 
        a.nome_acomodacoes, 
        COUNT(*) AS total
      FROM reservas r
      JOIN acomodacoes a ON r.acomodacao_id = a.id_acomodacao
      GROUP BY a.nome_acomodacoes
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function listarLeadsPorEtapa(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT 
        etapa_pipeline, 
        COUNT(*) AS total
      FROM leads
      GROUP BY etapa_pipeline
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function listarAniversariantes(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT 
        MONTH(aniversario) AS mes, 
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
  listarStatusReservas,
  listarReceitaMensal,
  listarReservasPorAcomodacao,
  listarLeadsPorEtapa,
  listarAniversariantes
};