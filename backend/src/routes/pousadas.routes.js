// src/routes/pousadas.routes.js
const express = require('express');

const {
  listarPousadas
} = require('../controllers/pousadas.controller');

const router = express.Router();

router.get('/', listarPousadas);

module.exports = router;