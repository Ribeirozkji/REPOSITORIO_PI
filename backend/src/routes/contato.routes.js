// src/routes/contato.routes.js
const express = require('express');

const { criarMensagem } = require('../controllers/contato.controller');

const router = express.Router();

router.post('/', criarMensagem);

module.exports = router;
