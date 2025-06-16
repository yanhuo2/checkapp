import express from 'express';
import CheckinInterval from '../Class_Checkin_Interval.js';

const router = express.Router();

router.get('/', (req, res) => {
  CheckinInterval.readAll((err, checkinIntervals) => {
    if (err) return res.status(500).send(err.message);
    res.json(checkinIntervals);
  });
});

router.post('/', (req, res) => {
  const { name } = req.body;
  CheckinInterval.create(name, (err, checkinInterval) => {
    if (err) return res.status(500).send(err.message);
    res.status(201).json(checkinInterval);
  });
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  CheckinInterval.read(id, (err, checkinInterval) => {
    if (err) return res.status(500).send(err.message);
    if (!checkinInterval) return res.status(404).send('Checkin Interval not found');
    res.json(checkinInterval);
  });
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  CheckinInterval.update(id, name, (err, checkinInterval) => {
    if (err) return res.status(500).send(err.message);
    res.json(checkinInterval);
  });
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  CheckinInterval.delete(id, (err) => {
    if (err) return res.status(500).send(err.message);
    res.json({ message: 'Checkin Interval deleted successfully' });
  });
});

export default router;
