// src/routes/insights.routes.js
const express = require('express');

const {
  buscarInsights
} = require('../controllers/insights.controller');

const router = express.Router();

router.get('/', buscarInsights);

module.exports = router;