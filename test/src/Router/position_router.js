import express from 'express';
import Position from '../Class_Position.js';

const router = express.Router();

// 获取所有 Positions
router.get('/', (req, res) => {
  Position.readAll((err, positions) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(positions);
  });
});

// 创建新的 Position
router.post('/', (req, res) => {
  const { name } = req.body;
  Position.create(name, (err, position) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(position);
  });
});

// 获取单个 Position
router.get('/:id', (req, res) => {
  const { id } = req.params;
  Position.read(id, (err, position) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!position) {
      return res.status(404).json({ error: 'Position not found' });
    }
    res.json(position);
  });
});

// 更新 Position
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  Position.update(id, name, (err, position) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(position);
  });
});

// 删除 Position
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  Position.delete(id, (err, position) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(position);
  });
});

export default router;
