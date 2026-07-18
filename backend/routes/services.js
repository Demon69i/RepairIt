const express = require('express');
const { readData } = require('../utils/db');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/services - public list of service categories
router.get('/', (req, res) => {
  const services = readData('services');
  res.json(services);
});

// GET /api/services/:id
router.get('/:id', (req, res) => {
  const services = readData('services');
  const service = services.find((s) => s.id === req.params.id);
  if (!service) return res.status(404).json({ message: 'Service category not found.' });
  res.json(service);
});

module.exports = router;
