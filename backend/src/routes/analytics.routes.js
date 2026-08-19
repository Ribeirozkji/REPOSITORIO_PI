// src/routes/analytics.routes.js
const express = require('express');

const {
  listarStatusReservas,
  listarReceitaMensal,
  listarReservasPorAcomodacao,
  listarLeadsPorEtapa,
  listarAniversariantes
} = require('../controllers/analytics.controller');

const router = express.Router();

router.get('/reservas-status', listarStatusReservas);
router.get('/receita-mensal', listarReceitaMensal);
router.get('/reservas-acomodacoes', listarReservasPorAcomodacao);
router.get('/leads-etapas', listarLeadsPorEtapa);
router.get('/aniversariantes', listarAniversariantes);

module.exports = router;