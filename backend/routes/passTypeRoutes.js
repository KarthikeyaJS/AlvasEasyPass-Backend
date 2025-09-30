const express = require('express');
const router = express.Router();
const PassType = require('../models/PassType');

router.post('/register', async (req, res) => {
try {
const { name, Coordinator } = req.body;
if (!name || !Coordinator || typeof Coordinator.isCoordinator !== 'boolean') {
  return res.status(400).json({ message: 'Invalid or missing fields.' });
}

const existing = await PassType.findOne({ name });
if (existing) {
  return res.status(409).json({ message: 'Pass type already exists.' });
}

const passType = new PassType({
  name,
  Coordinator
});

await passType.save();
res.status(201).json({ message: 'Pass type created successfully', passType });
} catch (err) {
res.status(500).json({ message: 'Server error', error: err.message });
}
});

module.exports = router;