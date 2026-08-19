// src/controllers/hotels.controller.js
//
// CRUD de hoteis com ISOLAMENTO RIGOROSO POR USUARIO.

const pool = require('../config/database');

const QUALIDADES = ['Economico', 'Conforto', 'Luxo', 'Premium'];
const SERVICOS_VALIDOS = new Set([
  'Wi-Fi', 'Piscina', 'Estacionamento', 'Cafe da Manha', 'Ar-Condicionado',
  'Academia', 'Restaurante', 'Bar', 'Pet Friendly', 'Transfer', 'Lavanderia',
  'TV a Cabo', 'Frigobar', 'Banheira', 'Sauna', 'Quadra de Esportes'
]);

function extrairUserId(req) {
  const header = req.get('x-user-id');
  const bodyId = req.body && req.body.user_id;
  const queryId = req.query && req.query.user_id;
  const candidato = header || bodyId || queryId;
  const id = Number(candidato);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validarServicos(servicos) {
  if (!Array.isArray(servicos)) return null;
  const limpos = servicos
    .map((s) => String(s).trim())
    .filter((s) => s.length > 0);
  const invalidos = limpos.filter((s) => !SERVICOS_VALIDOS.has(s));
  if (invalidos.length > 0) return null;
  return limpos;
}

// Converte 'servicos' de forma segura sem estourar SyntaxError
function parseServicosSeguro(servicos) {
  if (!servicos) return [];
  if (Array.isArray(servicos)) return servicos;
  if (typeof servicos === 'object') return servicos;
  try {
    const parsed = JSON.parse(servicos);
    return Array.isArray(parsed) ? parsed : [servicos];
  } catch (e) {
    // Se for uma string separada por virgulas ou simples texto
    return typeof servicos === 'string' 
      ? servicos.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
  }
}

function validarPayload(body) {
  const erros = [];

  const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
  if (!nome) erros.push('O nome do hotel e obrigatorio.');

  const endereco = typeof body.endereco === 'string' ? body.endereco.trim() : '';
  const cidade = typeof body.cidade === 'string' ? body.cidade.trim() : '';
  const estado = typeof body.estado === 'string' ? body.estado.trim().toUpperCase() : '';

  if (!endereco) erros.push('O endereco e obrigatorio.');
  if (!cidade) erros.push('A cidade e obrigatoria.');
  if (!/^[A-Z]{2}$/.test(estado)) erros.push('O estado deve ter 2 letras (ex.: CE).');

  const precoBase = Number(body.preco_base);
  if (!Number.isFinite(precoBase) || precoBase < 0) {
    erros.push('O preco base deve ser um numero maior ou igual a zero.');
  }

  const reputacao = Number(body.reputacao);
  if (!Number.isInteger(reputacao) || reputacao < 1 || reputacao > 5) {
    erros.push('A reputacao deve ser um score inteiro entre 1 e 5.');
  }

  const qualidade = String(body.qualidade || '');
  if (!QUALIDADES.includes(qualidade)) {
    erros.push(`A qualidade deve ser uma das opcoes: ${QUALIDADES.join(', ')}.`);
  }

  const servicos = validarServicos(body.servicos);
  if (servicos === null) {
    erros.push('Os servicos devem ser uma lista de tags validas.');
  }

  return {
    erros,
    dados: {
      nome,
      endereco,
      cidade,
      estado,
      preco_base: Number.isFinite(precoBase) ? precoBase : 0,
      reputacao: Number.isInteger(reputacao) ? reputacao : 5,
      qualidade,
      servicos: servicos || []
    }
  };
}

// GET /api/hotels
async function listarHoteis(req, res, next) {
  const userId = extrairUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Sessao invalida: informe o user_id do usuario logado.' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT id_hotel, user_id, nome, endereco, cidade, estado,
              preco_base, reputacao, qualidade, servicos, criado_em, atualizado_em
       FROM hotels
       WHERE user_id = ?
       ORDER BY criado_em DESC`,
      [userId]
    );

    return res.json({
      user_id: userId,
      total: rows.length,
      hoteis: rows.map((h) => ({
        ...h,
        servicos: parseServicosSeguro(h.servicos)
      }))
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/hotels/:id
async function obterHotel(req, res, next) {
  const userId = extrairUserId(req);
  const hotelId = Number(req.params.id);

  if (!userId) {
    return res.status(401).json({ error: 'Sessao invalida: informe o user_id do usuario logado.' });
  }
  if (!Number.isInteger(hotelId) || hotelId <= 0) {
    return res.status(400).json({ error: 'ID do hotel invalido.' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT id_hotel, user_id, nome, endereco, cidade, estado,
              preco_base, reputacao, qualidade, servicos, criado_em, atualizado_em
       FROM hotels
       WHERE id_hotel = ? AND user_id = ?`,
      [hotelId, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Hotel nao encontrado para este usuario.' });
    }

    const hotel = rows[0];
    return res.json({
      ...hotel,
      servicos: parseServicosSeguro(hotel.servicos)
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/hotels
async function criarHotel(req, res, next) {
  const userId = extrairUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Sessao invalida: informe o user_id do usuario logado.' });
  }

  const { erros, dados } = validarPayload(req.body);
  if (erros.length > 0) {
    return res.status(422).json({ error: 'Dados invalidos.', campos: erros });
  }

  try {
    const [usuario] = await pool.query(
      'SELECT id_usuario FROM usuarios WHERE id_usuario = ?',
      [userId]
    );
    if (usuario.length === 0) {
      return res.status(401).json({ error: 'Usuario da sessao nao encontrado. Faca login novamente.' });
    }

    const [result] = await pool.query(
      `INSERT INTO hotels (user_id, nome, endereco, cidade, estado, preco_base, reputacao, qualidade, servicos)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        dados.nome,
        dados.endereco,
        dados.cidade,
        dados.estado,
        dados.preco_base,
        dados.reputacao,
        dados.qualidade,
        JSON.stringify(dados.servicos)
      ]
    );

    const [criado] = await pool.query(
      `SELECT id_hotel, user_id, nome, endereco, cidade, estado,
              preco_base, reputacao, qualidade, servicos, criado_em
       FROM hotels WHERE id_hotel = ? AND user_id = ?`,
      [result.insertId, userId]
    );

    return res.status(201).json({
      ...criado[0],
      servicos: parseServicosSeguro(criado[0].servicos)
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/hotels/:id
async function atualizarHotel(req, res, next) {
  const userId = extrairUserId(req);
  const hotelId = Number(req.params.id);

  if (!userId) {
    return res.status(401).json({ error: 'Sessao invalida: informe o user_id do usuario logado.' });
  }
  if (!Number.isInteger(hotelId) || hotelId <= 0) {
    return res.status(400).json({ error: 'ID do hotel invalido.' });
  }

  const { erros, dados } = validarPayload(req.body);
  if (erros.length > 0) {
    return res.status(422).json({ error: 'Dados invalidos.', campos: erros });
  }

  try {
    const [result] = await pool.query(
      `UPDATE hotels
       SET nome = ?, endereco = ?, cidade = ?, estado = ?,
           preco_base = ?, reputacao = ?, qualidade = ?, servicos = ?
       WHERE id_hotel = ? AND user_id = ?`,
      [
        dados.nome,
        dados.endereco,
        dados.cidade,
        dados.estado,
        dados.preco_base,
        dados.reputacao,
        dados.qualidade,
        JSON.stringify(dados.servicos),
        hotelId,
        userId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Hotel nao encontrado para este usuario.' });
    }

    const [atualizado] = await pool.query(
      `SELECT id_hotel, user_id, nome, endereco, cidade, estado,
              preco_base, reputacao, qualidade, servicos, criado_em, atualizado_em
       FROM hotels WHERE id_hotel = ? AND user_id = ?`,
      [hotelId, userId]
    );

    return res.json({
      ...atualizado[0],
      servicos: parseServicosSeguro(atualizado[0].servicos)
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/hotels/:id
async function excluirHotel(req, res, next) {
  const userId = extrairUserId(req);
  const hotelId = Number(req.params.id);

  if (!userId) {
    return res.status(401).json({ error: 'Sessao invalida: informe o user_id do usuario logado.' });
  }
  if (!Number.isInteger(hotelId) || hotelId <= 0) {
    return res.status(400).json({ error: 'ID do hotel invalido.' });
  }

  try {
    const [result] = await pool.query(
      'DELETE FROM hotels WHERE id_hotel = ? AND user_id = ?',
      [hotelId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Hotel nao encontrado para este usuario.' });
    }

    return res.json({ success: true, mensagem: 'Hotel excluido com sucesso.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listarHoteis,
  obterHotel,
  criarHotel,
  atualizarHotel,
  excluirHotel
};