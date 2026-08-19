// src/routes/auth.routes.js
const express = require('express');

const {
  login,
  registrar
} = require('../controllers/auth.controller');

const router = express.Router();

router.post('/', login);
router.post('/registro', registrar);

module.exports = router;
