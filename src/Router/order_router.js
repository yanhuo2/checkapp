import express from 'express';
import Order from '../Class_Order.js';

const router = express.Router();

// 获取特定日期的新订单数据
router.get('/past-day', async (req, res) => {
  const specificDate = req.query.date || '2024-12-03'; // 默认日期为 2024-12-03

  try {
    const orders = await Order.getOrdersByDate(specificDate);
    // console.log('Fetched Orders:', orders); // 添加日志记录
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
