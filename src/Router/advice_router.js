import express from 'express';
import Advice from '../Class_Advice.js';

const router = express.Router();

// Create a new advice
router.post('/', (req, res) => {
  const { orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId } = req.body;
  const newAdvice = new Advice(null, orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId);
  newAdvice.save((err, insertedAdvice) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json(insertedAdvice);
  });
});

// Get all advices
router.get('/', (req, res) => {
  Advice.readAll((err, advices) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(advices);
  });
});

// Get a single advice by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  Advice.read(id, (err, advice) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!advice) {
      return res.status(404).json({ error: 'Advice not found' });
    }
    res.json(advice);
  });
});

// Update an advice by ID
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId } = req.body;
  Advice.update(id, orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId, (err, updatedAdvice) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(updatedAdvice);
  });
});

// Delete an advice by ID
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  Advice.delete(id, (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Advice deleted' });
  });
});

export default router;
