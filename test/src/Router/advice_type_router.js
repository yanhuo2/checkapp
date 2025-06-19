import express from 'express';
import AdviceType from '../Class_Advice_Type.js';

const router = express.Router();

// 获取所有 Advice Types
router.get('/', (req, res) => {
  AdviceType.readAll((err, adviceTypes) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(adviceTypes);
  });
});

// 创建新的 Advice Type
router.post('/', (req, res) => {
  const { name } = req.body;
  AdviceType.create(name, (err, adviceType) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(adviceType);
  });
});

// 获取单个 Advice Type
router.get('/:id', (req, res) => {
  const { id } = req.params;
  AdviceType.read(id, (err, adviceType) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!adviceType) {
      return res.status(404).json({ error: 'Advice Type not found' });
    }
    res.json(adviceType);
  });
});

// 更新 Advice Type
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  AdviceType.update(id, name, (err, adviceType) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(adviceType);
  });
});

// 删除 Advice Type
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  AdviceType.delete(id, (err, adviceType) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(adviceType);
  });
});

export default router;
