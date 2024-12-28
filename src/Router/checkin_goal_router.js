import express from 'express';
import CheckinGoal from '../Class_Checkin_Goal.js';

const router = express.Router();

// 获取所有 Checkin_Goal
router.get('/', (req, res) => {
  CheckinGoal.readByPhone(req.query.phone, (err, checkinGoals) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    res.json(checkinGoals || []);
  });
});

// 获取单个 Checkin_Goal
router.get('/:id', (req, res) => {
  CheckinGoal.read(req.params.id, (err, checkinGoal) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    res.json(checkinGoal);
  });
});

// 创建新的 Checkin_Goal
router.post('/', (req, res) => {
  const { adviceId, checkinTypeId, quantity, unitId, intervalId } = req.body;
  const newCheckinGoal = new CheckinGoal(null, adviceId, checkinTypeId, quantity, unitId, intervalId);
  // 假设有一个 create 方法来插入新记录
  CheckinGoal.create(newCheckinGoal, (err, id) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    res.status(201).json({ id });
  });
});

// 更新 Checkin_Goal
router.put('/:id', (req, res) => {
  const { adviceId, checkinTypeId, quantity, unitId, intervalId } = req.body;
  const updatedCheckinGoal = new CheckinGoal(req.params.id, adviceId, checkinTypeId, quantity, unitId, intervalId);
  // 假设有一个 update 方法来更新记录
  CheckinGoal.update(updatedCheckinGoal, (err) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    res.status(200).send('Updated successfully');
  });
});

// 删除 Checkin_Goal
router.delete('/:id', (req, res) => {
  // 假设有一个 delete 方法来删除记录
  CheckinGoal.delete(req.params.id, (err) => {
    if (err) {
      return res.status(500).send(err.message);
    }
    res.status(200).send('Deleted successfully');
  });
});

export default router;
