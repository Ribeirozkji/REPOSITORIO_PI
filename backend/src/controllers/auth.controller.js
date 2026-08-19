// src/controllers/auth.controller.js
const pool = require('../config/database');

async function login(req, res, next) {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ success: false, message: 'Email e senha sao obrigatorios.' });
  }

  try {
    const [rows] = await pool.query(
      `
      SELECT id_usuario, nome_usuario, email, tipo, pousada_id
      FROM usuarios
      WHERE email = ?
        AND senha_hash = ?
      LIMIT 1
      `,
      [String(email).trim(), String(senha)]
    );

    if (rows.length === 1) {
      const user = rows[0];

      return res.json({
        success: true,
        user_id: user.id_usuario,
        id_usuario: user.id_usuario,
        nome_usuario: user.nome_usuario,
        email: user.email,
        perfil: user.tipo,
        pousada_id: user.pousada_id
      });
    }

    res.status(401).json({
      success: false,
      message: 'Credenciais invalidas'
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/login/registro
// Cadastro de parceiro (portal de onboarding). Cria o usuario que passa a
// ser dono dos hoteis cadastrados (user_id = id_usuario).
// ATENCAO: senha em texto puro apenas para demonstracao local.
// Em producao, use bcrypt/argon2 antes de persistir (ver README_ENTREGA.md).
async function registrar(req, res, next) {
  const { nome_usuario, email, senha } = req.body;

  const erros = [];
  if (!nome_usuario || !String(nome_usuario).trim()) erros.push('Informe seu nome completo.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    erros.push('Informe um email valido.');
  }
  if (!senha || String(senha).length < 6) {
    erros.push('A senha deve ter pelo menos 6 caracteres.');
  }

  if (erros.length > 0) {
    return res.status(422).json({ success: false, message: 'Dados invalidos.', campos: erros });
  }

  try {
    const [existe] = await pool.query(
      'SELECT id_usuario FROM usuarios WHERE email = ? LIMIT 1',
      [String(email).trim()]
    );

    if (existe.length > 0) {
      return res.status(409).json({ success: false, message: 'Ja existe um cadastro com este email.' });
    }

    const [result] = await pool.query(
      `INSERT INTO usuarios (nome_usuario, email, senha_hash, tipo, pousada_id)
       VALUES (?, ?, ?, 'admin', NULL)`,
      [String(nome_usuario).trim(), String(email).trim(), String(senha)]
    );

    return res.status(201).json({
      success: true,
      user_id: result.insertId,
      id_usuario: result.insertId,
      nome_usuario: String(nome_usuario).trim(),
      email: String(email).trim(),
      perfil: 'admin'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
  registrar
};
