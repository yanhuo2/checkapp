import express from 'express';
import CheckinUnit from '../Class_Checkin_Unit.js';

const router = express.Router();

router.get('/', (req, res) => {
  CheckinUnit.readAll((err, checkinUnits) => {
    if (err) return res.status(500).send(err.message);
    res.json(checkinUnits);
  });
});

router.post('/', (req, res) => {
  const { name } = req.body;
  CheckinUnit.create(name, (err, checkinUnit) => {
    if (err) return res.status(500).send(err.message);
    res.status(201).json(checkinUnit);
  });
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  CheckinUnit.read(id, (err, checkinUnit) => {
    if (err) return res.status(500).send(err.message);
    if (!checkinUnit) return res.status(404).send('Checkin Unit not found');
    res.json(checkinUnit);
  });
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  CheckinUnit.update(id, name, (err, checkinUnit) => {
    if (err) return res.status(500).send(err.message);
    res.json(checkinUnit);
  });
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  CheckinUnit.delete(id, (err) => {
    if (err) return res.status(500).send(err.message);
    res.json({ message: 'Checkin Unit deleted successfully' });
  });
});

export default router;
