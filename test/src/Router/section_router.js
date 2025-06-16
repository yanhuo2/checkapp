import express from 'express';
import Section from '../Class_Section.js';

const router = express.Router();

// 获取所有 Sections
router.get('/', (req, res) => {
  Section.readAll((err, sections) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(sections);
  });
});

// 创建新的 Section
router.post('/', (req, res) => {
  const { name, departmentID } = req.body;
  Section.create(name, departmentID, (err, section) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(section);
  });
});

// 获取单个 Section
router.get('/:id', (req, res) => {
  const { id } = req.params;
  Section.read(id, (err, section) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!section) {
      return res.status(404).json({ error: 'Section not found' });
    }
    res.json(section);
  });
});

// 更新 Section
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, departmentID } = req.body;
  Section.update(id, name, departmentID, (err, section) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(section);
  });
});

// 删除 Section
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  Section.delete(id, (err, section) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(section);
  });
});

export default router;
