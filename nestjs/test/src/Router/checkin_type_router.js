import express from 'express';
import CheckinType from '../Class_Checkin_Type.js';

const router = express.Router();

router.get('/', (req, res) => {
  CheckinType.readAll((err, checkinTypes) => {
    if (err) return res.status(500).send(err.message);
    res.json(checkinTypes);
  });
});

router.post('/', (req, res) => {
  const { name } = req.body;
  CheckinType.create(name, (err, checkinType) => {
    if (err) return res.status(500).send(err.message);
    res.status(201).json(checkinType);
  });
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  CheckinType.read(id, (err, checkinType) => {
    if (err) return res.status(500).send(err.message);
    if (!checkinType) return res.status(404).send('Checkin Type not found');
    res.json(checkinType);
  });
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  CheckinType.update(id, name, (err, checkinType) => {
    if (err) return res.status(500).send(err.message);
    res.json(checkinType);
  });
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  CheckinType.delete(id, (err) => {
    if (err) return res.status(500).send(err.message);
    res.json({ message: 'Checkin Type deleted successfully' });
  });
});

export default router;
