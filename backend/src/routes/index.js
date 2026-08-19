// src/routes/index.js
const express = require('express');

const reservasRoutes = require('./reservas.routes');
const hospedesRoutes = require('./hospedes.routes');
const acomodacoesRoutes = require('./acomodacoes.routes');
const pousadasRoutes = require('./pousadas.routes');
const analyticsRoutes = require('./analytics.routes');
const insightsRoutes = require('./insights.routes');
const authRoutes = require('./auth.routes');
const hotelsRoutes = require('./hotels.routes');
const contatoRoutes = require('./contato.routes');

const router = express.Router();

router.use('/reservas', reservasRoutes);
router.use('/hospedes', hospedesRoutes);
router.use('/acomodacoes', acomodacoesRoutes);
router.use('/pousadas', pousadasRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/insights', insightsRoutes);
router.use('/login', authRoutes);

// Modulos novos (isolamento por user_id obrigatorio)
router.use('/hotels', hotelsRoutes);
router.use('/contato', contatoRoutes);

module.exports = router;
