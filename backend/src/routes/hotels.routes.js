// src/routes/hotels.routes.js
const express = require('express');

const {
  listarHoteis,
  obterHotel,
  criarHotel,
  atualizarHotel,
  excluirHotel
} = require('../controllers/hotels.controller');

const router = express.Router();

router.get('/', listarHoteis);
router.get('/:id', obterHotel);
router.post('/', criarHotel);
router.put('/:id', atualizarHotel);
router.delete('/:id', excluirHotel);

module.exports = router;
