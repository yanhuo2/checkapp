import express from 'express';
import User from '../Class_User.js';
import Advice from '../Class_Advice.js';

const router = express.Router();

// 创建新的 User
router.post('/', async (req, res) => {
  const { name, phone, password, username, groupId, campusId, departmentId, positionId } = req.body;
  try {
    const user = await User.create(name, phone, password, username, groupId, campusId, departmentId, positionId, 1);
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取所有 Users
router.get('/', async (req, res) => {
  try {
    const users = await User.readAllWithDetails();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取 OrderList 所需的医生列表
router.get('/order-doctors', async (req, res) => {
  try {
    const enable = 1;
    const positionId = 2;
    const doctors = await User.readAllWithFilters(enable, positionId);
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取单个 User
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.read(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.PositionID === 2) {
      res.render('AdviceList', { userID: user.ID, req });
    } else {
      res.json(user);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 新增路由：获取用户的建议列表
router.get('/:id/advice', async (req, res) => {
  const { id } = req.params;
  console.log(" Call user_routers, UserID：", id);
  try {
    const userAdvicesWithDetails = await Advice.getByAdviceUserID(id);
    res.json(userAdvicesWithDetails);
  } catch (err) {
    console.error('Error fetching advice:', err);
    res.status(500).json({ error: err.message });
  }
});

// 更新 User
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, phone, password, groupId, campusId, departmentId, positionId } = req.body;
  try {
    const user = await User.update(id, name, phone, password, groupId, campusId, departmentId, positionId);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 删除 User
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.delete(id);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 启用 User
router.put('/:id/enable', async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.update(id, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 1);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 禁用 User
router.put('/:id/disable', async (req, res) => {
  const { id } = req.params;
  try {
    console.log(`Disabling user with ID: ${id}`); // 添加日志输出
    const user = await User.update(id, undefined, undefined, undefined, undefined, undefined, undefined, undefined, 0);
    console.log(`User disabled successfully:`, user); // 添加日志输出
    res.json(user);
  } catch (err) {
    console.error(`Error disabling user with ID ${id}:`, err); // 添加日志输出
    res.status(500).json({ error: err.message });
  }
});

export default router;
