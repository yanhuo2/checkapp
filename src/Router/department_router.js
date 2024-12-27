import express from 'express';
import Department from '../Class_Department.js';

const router = express.Router();

// 获取所有 Departments
router.get('/', (req, res) => {
  Department.readAll((err, departments) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(departments);
  });
});

// 创建新的 Department
router.post('/', (req, res) => {
  const { name, groupID } = req.body;
  Department.create(name, groupID, (err, department) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(department);
  });
});

// 获取单个 Department
router.get('/:id', (req, res) => {
  const { id } = req.params;
  Department.read(id, (err, department) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }
    res.json(department);
  });
});

// 更新 Department
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, groupID } = req.body;
  Department.update(id, name, groupID, (err, department) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(department);
  });
});

// 删除 Department
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  Department.delete(id, (err, department) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(department);
  });
});

export default router;
