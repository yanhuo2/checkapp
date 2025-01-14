import express from 'express';
import Department from '../Class_Department.js';

const router = express.Router();

// 创建新的 Department
router.post('/', async (req, res) => {
  const { name, campusId } = req.body;
  try {
    const department = await new Promise((resolve, reject) => {
      Department.create(name, campusId, (err, department) => {
        if (err) {
          reject(err);
        } else {
          resolve(department);
        }
      });
    });
    res.status(201).json(department);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取所有 Departments
router.get('/', async (req, res) => {
  try {
    const departments = await new Promise((resolve, reject) => {
      Department.readAll((err, departments) => {
        if (err) {
          reject(err);
        } else {
          resolve(departments);
        }
      });
    });
    res.json(departments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取单个 Department
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const department = await new Promise((resolve, reject) => {
      Department.read(id, (err, department) => {
        if (err) {
          reject(err);
        } else {
          resolve(department);
        }
      });
    });
    if (!department) {
      return res.status(404).json({ error: 'Department not found' });
    }
    res.json(department);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 更新 Department
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, campusId } = req.body;
  try {
    const department = await new Promise((resolve, reject) => {
      Department.update(id, name, campusId, (err, department) => {
        if (err) {
          reject(err);
        } else {
          resolve(department);
        }
      });
    });
    res.json(department);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 删除 Department
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const department = await new Promise((resolve, reject) => {
      Department.delete(id, (err, department) => {
        if (err) {
          reject(err);
        } else {
          resolve(department);
        }
      });
    });
    res.json(department);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
