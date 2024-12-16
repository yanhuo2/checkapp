import express from 'express';
import AdviceModule from '../Class_Advice_Module.js';

const router = express.Router();

// 获取所有 Advice Modules
router.get('/', (req, res) => {
  AdviceModule.readAll((err, adviceModules) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(adviceModules);
  });
});

// 创建新的 Advice Module
router.post('/', (req, res) => {
  const { name } = req.body;
  AdviceModule.create(name, (err, adviceModule) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(adviceModule);
  });
});

// 获取单个 Advice Module
router.get('/:id', (req, res) => {
  const { id } = req.params;
  AdviceModule.read(id, (err, adviceModule) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!adviceModule) {
      return res.status(404).json({ error: 'Advice Module not found' });
    }
    res.json(adviceModule);
  });
});

// 更新 Advice Module
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  AdviceModule.update(id, name, (err, adviceModule) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(adviceModule);
  });
});

// 删除 Advice Module
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  AdviceModule.delete(id, (err, adviceModule) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(adviceModule);
  });
});

export default router;
