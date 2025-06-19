import express from 'express';
import Campus from '../Class_Campus.js';

const router = express.Router();

// 创建新的 Campus
router.post('/', async (req, res) => {
  const { name, groupId } = req.body;
  try {
    const campus = await new Promise((resolve, reject) => {
      Campus.create(name, groupId, (err, campus) => {
        if (err) {
          reject(err);
        } else {
          resolve(campus);
        }
      });
    });
    res.status(201).json(campus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取所有 Campuses
router.get('/', async (req, res) => {
  try {
    const campuses = await new Promise((resolve, reject) => {
      Campus.readAll((err, campuses) => {
        if (err) {
          reject(err);
        } else {
          resolve(campuses);
        }
      });
    });
    res.json(campuses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取单个 Campus
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const campus = await new Promise((resolve, reject) => {
      Campus.read(id, (err, campus) => {
        if (err) {
          reject(err);
        } else {
          resolve(campus);
        }
      });
    });
    if (!campus) {
      return res.status(404).json({ error: 'Campus not found' });
    }
    res.json(campus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 更新 Campus
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, groupId } = req.body;
  try {
    const campus = await new Promise((resolve, reject) => {
      Campus.update(id, name, groupId, (err, campus) => {
        if (err) {
          reject(err);
        } else {
          resolve(campus);
        }
      });
    });
    res.json(campus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 删除 Campus
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const campus = await new Promise((resolve, reject) => {
      Campus.delete(id, (err, campus) => {
        if (err) {
          reject(err);
        } else {
          resolve(campus);
        }
      });
    });
    res.json(campus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
