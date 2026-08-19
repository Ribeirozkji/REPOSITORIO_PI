// src/routes/hospedes.routes.js
const express = require('express');

const {
  listarHospedes,
  cadastrarHospede,
  listarSazonalidadeClientes
} = require('../controllers/hospedes.controller');

const router = express.Router();

router.get('/', listarHospedes);
router.post('/', cadastrarHospede);

router.get('/sazonalidade', listarSazonalidadeClientes);

module.exports = router;