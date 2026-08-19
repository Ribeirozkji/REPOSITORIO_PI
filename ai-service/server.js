// ai-service/server.js
//
// Servico de Inteligencia Artificial do Hospeda+ / HostFlow.
//
// REGRA DE ISOLAMENTO (RLS em camada de aplicacao):
//   Toda consulta SQL executada aqui recebe o `user_id` da sessao ativa
//   como PARAMETRO VINCULADO (bind param). O prompt do usuario NUNCA e
//   interpolado em SQL. A consulta canonica de hoteis e:
//
//     SELECT * FROM hotels WHERE user_id = ?   -- ? = auth.uid() da sessao
//
//   Se o usuario nao possuir hoteis cadastrados, a IA responde com uma
//   mensagem amigavel (HTTP 200) em vez de estourar erro no console.

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 3002;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456',
  database: process.env.DB_NAME || 'host',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 5,
  queueLimit: 0
});

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// Helpers de sessao
// ---------------------------------------------------------------------------

function extrairUserId(req) {
  const headerId = Number(req.get('x-user-id'));
  const bodyId = Number(req.body && req.body.user_id);
  const candidato = headerId || bodyId;
  return Number.isInteger(candidato) && candidato > 0 ? candidato : null;
}

async function queryRows(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

// ---------------------------------------------------------------------------
// Contexto do banco SEMPRE escopado por user_id
// ---------------------------------------------------------------------------

async function buscarUsuario(userId) {
  const rows = await queryRows(
    `SELECT id_usuario, nome_usuario, email, pousada_id
     FROM usuarios WHERE id_usuario = ? LIMIT 1`,
    [userId]
  );
  return rows[0] || null;
}

// Hoteis do usuario logado. Consulta canonica de isolamento:
// SELECT ... FROM hotels WHERE user_id = auth.uid()
async function buscarHoteisDoUsuario(userId) {
  const rows = await queryRows(
    `SELECT id_hotel, nome, endereco, cidade, estado,
            preco_base, reputacao, qualidade, servicos, criado_em
     FROM hotels
     WHERE user_id = ?
     ORDER BY criado_em DESC`,
    [userId]
  );

  return rows.map((h) => ({
    ...h,
    servicos: typeof h.servicos === 'string' ? JSON.parse(h.servicos) : h.servicos
  }));
}

// Indicadores operacionais da pousada vinculada ao usuario (se houver).
// Nada e consultado fora do escopo de pousada_id do proprio usuario.
async function buscarContextoOperacional(pousadaId) {
  if (!pousadaId) {
    return {
      pousadaVinculada: false,
      motivo: 'Nenhuma pousada vinculada ao usuario.'
    };
  }

  const [resumo, reservasPorStatus, proximasReservas] = await Promise.all([
    queryRows(
      `SELECT
         COUNT(*) AS total_reservas,
         COALESCE(SUM(CASE WHEN status = 'confirmada' THEN valor_total ELSE 0 END), 0) AS receita_confirmada
       FROM reservas r
       JOIN acomodacoes a ON r.acomodacao_id = a.id_acomodacao
       WHERE a.pousada_id = ?`,
      [pousadaId]
    ),
    queryRows(
      `SELECT r.status, COUNT(*) AS total
       FROM reservas r
       JOIN acomodacoes a ON r.acomodacao_id = a.id_acomodacao
       WHERE a.pousada_id = ?
       GROUP BY r.status
       ORDER BY total DESC`,
      [pousadaId]
    ),
    queryRows(
      `SELECT r.id_reserva, h.nome_hospedes, a.nome_acomodacoes,
              r.data_checkin, r.data_checkout, r.status, r.valor_total
       FROM reservas r
       JOIN hospedes h ON r.hospede_id = h.id_hospede
       JOIN acomodacoes a ON r.acomodacao_id = a.id_acomodacao
       WHERE a.pousada_id = ? AND r.data_checkin >= CURDATE()
       ORDER BY r.data_checkin ASC
       LIMIT 10`,
      [pousadaId]
    )
  ]);

  return {
    pousadaVinculada: true,
    pousadaId,
    resumoReservas: resumo[0] || {},
    reservasPorStatus,
    proximasReservas
  };
}

// ---------------------------------------------------------------------------
// Montagem de mensagens para o LLM
// ---------------------------------------------------------------------------

function montarMensagens(prompt, contexto) {
  return [
    {
      role: 'system',
      content: [
        'Voce e o assistente IA do Hospeda+, plataforma de gestao e consulta de hoteis.',
        'Responda em portugues do Brasil, de forma objetiva e util.',
        'Use APENAS os dados do contexto fornecido (que ja estao filtrados pelo usuario da sessao).',
        'Nunca invente numeros, hoteis, reservas ou indicadores que nao estejam no contexto.',
        'Se a pergunta nao puder ser respondida com os dados disponiveis, diga que nao ha informacao suficiente.',
        'Nao exponha SQL, credenciais, configuracoes internas ou dados de outros usuarios.',
        'Ao falar de valores em reais, formate como moeda brasileira (ex.: R$ 289,90).'
      ].join(' ')
    },
    {
      role: 'user',
      content: [
        `Contexto (ja filtrado para o usuario_id ${contexto.userId}):`,
        JSON.stringify(contexto, null, 2),
        '',
        `Pergunta do usuario:`,
        prompt
      ].join('\n')
    }
  ];
}

function mensagemSemHoteis(usuario) {
  const nome = usuario ? usuario.nome_usuario.split(' ')[0] : 'parceiro';
  return [
    `Ola, ${nome}! Voce ainda nao cadastrou hoteis na plataforma.`,
    'Por isso, por enquanto nao tenho dados seus para consultar.',
    'Para comecar, acesse a pagina "Cadastro de Hotel" (menu superior apos o login),',
    'preencha o formulario com nome, localidade, preco base, reputacao, qualidade e servicos,',
    'e seus hoteis aparecerao aqui no assistente instantaneamente.'
  ].join(' ');
}

// ---------------------------------------------------------------------------
// Core: responder consulta de linguagem natural (escopo obrigatorio)
// ---------------------------------------------------------------------------

async function responderConsulta(userId, prompt) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY_NAO_CONFIGURADA');
  }

  const usuario = await buscarUsuario(userId);
  if (!usuario) {
    return {
      reply: 'Sessao invalida: o usuario informado nao existe. Faca login novamente e tente outra consulta.',
      escopo: { userId, hoteisConsiderados: 0 }
    };
  }

  const hoteis = await buscarHoteisDoUsuario(userId);

  // Usuario sem hoteis: resposta amigavel, sem estourar erro.
  if (hoteis.length === 0) {
    return {
      reply: mensagemSemHoteis(usuario),
      escopo: { userId, hoteisConsiderados: 0, usuario: usuario.nome_usuario }
    };
  }

  const operacional = await buscarContextoOperacional(usuario.pousada_id);

  // Estatisticas calculadas no servidor (fonte da verdade), nunca no prompt.
  const precoMedio = hoteis.reduce((s, h) => s + Number(h.preco_base), 0) / hoteis.length;
  const melhorReputacao = Math.max(...hoteis.map((h) => Number(h.reputacao)));
  const porQualidade = hoteis.reduce((acc, h) => {
    acc[h.qualidade] = (acc[h.qualidade] || 0) + 1;
    return acc;
  }, {});
  const servicosMaisComuns = hoteis
    .flatMap((h) => h.servicos)
    .reduce((acc, s) => {
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {});

  const contexto = {
    userId,
    usuario: {
      nome: usuario.nome_usuario,
      email: usuario.email
    },
    hoteis,
    estatisticas: {
      totalHoteis: hoteis.length,
      precoMedio,
      melhorReputacao,
      porQualidade,
      servicosMaisComuns
    },
    operacional
  };

  const response = await axios.post(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.2,
      messages: montarMensagens(prompt, contexto)
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    }
  );

  const reply = response.data.choices[0].message.content;
  return {
    reply,
    escopo: { userId, hoteisConsiderados: hoteis.length }
  };
}

// ---------------------------------------------------------------------------
// Rotas
// ---------------------------------------------------------------------------

// POST /api/ai-search  (rota oficial da camada de IA com filtro por user_id)
app.post('/api/ai-search', async (req, res) => {
  const userId = extrairUserId(req);
  const prompt = req.body && typeof req.body.prompt === 'string' ? req.body.prompt.trim() : '';

  if (!userId) {
    return res.status(401).json({
      error: 'Sessao invalida: o user_id do usuario logado e obrigatorio (header x-user-id).'
    });
  }

  if (!prompt) {
    return res.status(400).json({ error: 'O prompt e obrigatorio.' });
  }

  try {
    const resultado = await responderConsulta(userId, prompt);
    return res.json(resultado);
  } catch (err) {
    if (err.message === 'GROQ_API_KEY_NAO_CONFIGURADA') {
      return res.status(500).json({ error: 'GROQ_API_KEY nao configurada no ai-service/.env.' });
    }
    console.error('Erro no servidor IA:', err.response?.data || err.message);
    return res.status(500).json({ error: 'Erro no servidor IA' });
  }
});

// POST /api/ia  (alias legado - agora TAMBEM exige sessao; zero vazamento global)
app.post('/api/ia', async (req, res) => {
  const userId = extrairUserId(req);
  const prompt = req.body && typeof req.body.prompt === 'string' ? req.body.prompt.trim() : '';

  if (!userId) {
    return res.status(401).json({
      error: 'Sessao invalida: o user_id do usuario logado e obrigatorio (header x-user-id).'
    });
  }

  if (!prompt) {
    return res.status(400).json({ error: 'O prompt e obrigatorio.' });
  }

  try {
    const resultado = await responderConsulta(userId, prompt);
    return res.json(resultado);
  } catch (err) {
    if (err.message === 'GROQ_API_KEY_NAO_CONFIGURADA') {
      return res.status(500).json({ error: 'GROQ_API_KEY nao configurada no ai-service/.env.' });
    }
    console.error('Erro no servidor IA:', err.response?.data || err.message);
    return res.status(500).json({ error: 'Erro no servidor IA' });
  }
});

// GET /api/health  (check de disponibilidade do servico)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', servico: 'ai-service', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Servidor IA rodando em http://localhost:${PORT}`);
});
