import express from 'express';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new sqlite3.Database(path.join(__dirname, '../../my_app.sqlite'));
const router = express.Router();

// 获取统计数据的路由
router.get('/', (req, res) => {
  try {
    // 返回一个基本的统计数据结构
    res.json({
      success: true,
      message: '统计数据获取成功',
      data: {
        summary: {
          totalUsers: 0,
          totalOrders: 0,
          totalCheckins: 0
        }
      }
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({
      success: false,
      message: '获取统计数据失败',
      error: error.message
    });
  }
});

export default router; 