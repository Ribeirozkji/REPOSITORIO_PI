// src/routes/acomodacoes.routes.js
const express = require('express');

const {
  listarAcomodacoes
} = require('../controllers/acomodacoes.controller');

const router = express.Router();

router.get('/', listarAcomodacoes);

module.exports = router;