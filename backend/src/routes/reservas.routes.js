// src/routes/reservas.routes.js
const express = require('express');

const {
  listarReservas,
  criarReserva,
  atualizarReserva,
  listarSazonalidadeReservas,
  listarDatasOcupadas
} = require('../controllers/reservas.controller');

const router = express.Router();

router.get('/', listarReservas);
router.post('/', criarReserva);
router.put('/:id', atualizarReserva);

router.get('/sazonalidade', listarSazonalidadeReservas);
router.get('/ocupadas/:id_acomodacao', listarDatasOcupadas);

module.exports = router;