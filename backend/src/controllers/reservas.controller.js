// src/controllers/reservas.controller.js
const pool = require('../config/database');

async function listarReservas(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT 
        r.id_reserva,
        h.nome_hospedes,
        a.nome_acomodacoes,
        r.data_checkin,
        r.data_checkout,
        r.status,
        r.valor_total
      FROM reservas r
      JOIN hospedes h ON r.hospede_id = h.id_hospede
      JOIN acomodacoes a ON r.acomodacao_id = a.id_acomodacao
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function criarReserva(req, res, next) {
  const { acomodacao_id, hospede_id, data_checkin, data_checkout } = req.body;

  try {
    await pool.query(
      `
      INSERT INTO reservas 
      (acomodacao_id, hospede_id, data_checkin, data_checkout, status, valor_total) 
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        acomodacao_id,
        hospede_id,
        data_checkin,
        data_checkout,
        'confirmada',
        0.00
      ]
    );

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function atualizarReserva(req, res, next) {
  const reservaId = req.params.id;
  const { data_checkin, data_checkout, status, valor_total } = req.body;

  try {
    const [result] = await pool.query(
      `
      UPDATE reservas
      SET data_checkin = ?, data_checkout = ?, status = ?, valor_total = ?
      WHERE id_reserva = ?
      `,
      [data_checkin, data_checkout, status, valor_total, reservaId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).send('Reserva não encontrada');
    }

    res.send('Reserva atualizada com sucesso');
  } catch (err) {
    next(err);
  }
}

async function listarSazonalidadeReservas(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT 
        MONTH(data_checkin) AS mes,
        COUNT(*) AS total
      FROM reservas
      GROUP BY mes
      ORDER BY mes
    `);

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function listarDatasOcupadas(req, res, next) {
  const { id_acomodacao } = req.params;

  try {
    const [rows] = await pool.query(
      `
      SELECT data_checkin, data_checkout
      FROM reservas
      WHERE acomodacao_id = ? 
      AND status IN ('confirmada', 'check-in')
      `,
      [id_acomodacao]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarReservas,
  criarReserva,
  atualizarReserva,
  listarSazonalidadeReservas,
  listarDatasOcupadas
};