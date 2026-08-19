const pool = require('../config/database');

async function listarAcomodacoes(req, res, next) {
  const { pousada_id } = req.query;

  try {
    let rows;

    if (pousada_id) {
      [rows] = await pool.query('SELECT * FROM acomodacoes WHERE pousada_id = ?', [pousada_id]);
    } else {
      [rows] = await pool.query('SELECT * FROM acomodacoes');
    }

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarAcomodacoes
};
