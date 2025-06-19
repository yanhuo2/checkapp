import express from 'express';
import Groups from '../Class_Groups.js';

const router = express.Router();

// 获取所有 Groups
router.get('/', (req, res) => {
  Groups.readAll((err, groups) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(groups);
  });
});

// 创建新的 Group
router.post('/', (req, res) => {
  const { name } = req.body;
  Groups.create(name, (err, group) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(group);
  });
});

// 获取单个 Group
router.get('/:id', (req, res) => {
  const { id } = req.params;
  Groups.read(id, (err, group) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    res.json(group);
  });
});

// 更新 Group
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  Groups.update(id, name, (err, group) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(group);
  });
});

// 删除 Group
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  Groups.delete(id, (err, group) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(group);
  });
});

export default router;
