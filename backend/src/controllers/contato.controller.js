// src/controllers/contato.controller.js
const pool = require('../config/database');

async function criarMensagem(req, res, next) {
  const { nome, email, assunto, mensagem } = req.body;

  const erros = [];
  if (!nome || !String(nome).trim()) erros.push('Informe seu nome.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
    erros.push('Informe um email valido.');
  }
  if (!assunto || !String(assunto).trim()) erros.push('Informe o assunto.');
  if (!mensagem || String(mensagem).trim().length < 10) {
    erros.push('A mensagem deve ter pelo menos 10 caracteres.');
  }

  if (erros.length > 0) {
    return res.status(422).json({ error: 'Dados invalidos.', campos: erros });
  }

  // user_id opcional: preenchido quando o parceiro esta logado
  const headerId = Number(req.get('x-user-id'));
  const userId = Number.isInteger(headerId) && headerId > 0 ? headerId : null;

  try {
    const [result] = await pool.query(
      `INSERT INTO contatos (user_id, nome, email, assunto, mensagem)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, String(nome).trim(), String(email).trim(), String(assunto).trim(), String(mensagem).trim()]
    );

    return res.status(201).json({
      success: true,
      id_contato: result.insertId,
      mensagem: 'Mensagem enviada com sucesso. Nossa equipe respondera em breve.'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  criarMensagem
};
