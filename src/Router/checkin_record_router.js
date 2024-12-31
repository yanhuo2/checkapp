import express from 'express';
import CheckinRecord from '../Class_Checkin_Record.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();
const checkinRecord = new CheckinRecord();

// 创建一个新的签到记录或更新现有记录
router.post('/checkin_records', async (req, res) => {
  try {
    const { phone, checkinTypeId, quantity, unitId, date } = req.body;

    // 转换数据类型
    const parsedCheckinTypeId = parseInt(checkinTypeId, 10);
    const parsedUnitId = parseInt(unitId, 10);
    const parsedQuantity = parseFloat(quantity);

    // 查询是否存在具有相同字段的记录
    const existingRecordId = await checkinRecord.findRecordByFields(phone, parsedCheckinTypeId, parsedUnitId, date);

    if (existingRecordId) {
      // 如果存在，则更新该记录的 quantity
      await checkinRecord.updateQuantity(existingRecordId, parsedQuantity);
      res.status(200).json({ id: existingRecordId, message: 'Quantity updated' });
    } else {
      // 如果不存在，则创建新记录
      const newRecordId = await checkinRecord.create(phone, parsedCheckinTypeId, parsedQuantity, parsedUnitId, date);
      res.status(201).json({ id: newRecordId, message: 'New record created' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 获取所有签到记录
router.get('/checkin_records', async (req, res) => {
  try {
    const records = await checkinRecord.getAll();
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 根据 phone 获取签到记录并按 Checkin_Type_ID 进行分类
router.get('/checkin_records/phone/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    const records = await checkinRecord.getByPhone(phone);
    if (!records || records.length === 0) {
      return res.status(404).json({ error: 'Checkin Records not found for this phone' });
    }

    // 按 Checkin_Type_ID 进行分类
    const classifiedRecords = {};
    records.forEach(record => {
      if (!classifiedRecords[record.Checkin_Type_Name]) {
        classifiedRecords[record.Checkin_Type_Name] = [];
      }
      classifiedRecords[record.Checkin_Type_Name].push(record);
    });
    console.log(classifiedRecords)
    res.json(classifiedRecords);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 更新签到记录
router.put('/checkin_records/phone/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    const { checkinTypeId, quantity, unitId } = req.body;

    // 转换数据类型
    const parsedCheckinTypeId = parseInt(checkinTypeId, 10);
    const parsedUnitId = parseInt(unitId, 10);
    const parsedQuantity = parseFloat(quantity);

    const changes = await checkinRecord.update(phone, parsedCheckinTypeId, parsedQuantity, parsedUnitId);
    if (changes === 0) {
      return res.status(404).json({ error: 'Checkin Records not found for this phone' });
    }
    res.json({ changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 删除签到记录
router.delete('/checkin_records/phone/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    const changes = await checkinRecord.delete(phone);
    if (changes === 0) {
      return res.status(404).json({ error: 'Checkin Records not found for this phone' });
    }
    res.json({ changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 新增 Record 路由，处理查询参数并渲染 Record.html
router.get('/Record', async (req, res) => {
  const phone = req.query.phone;
  const checkinTypeId = parseInt(req.query.checkinTypeId, 10);
  const unitId = parseInt(req.query.unitId, 10);

  if (!phone || isNaN(checkinTypeId) || isNaN(unitId)) {
    return res.status(400).json({ error: 'Missing required query parameters' });
  }

  // 渲染 Record.html 并传递查询参数
  const filePath = path.join(__dirname, '../../public/Record.html');
  res.sendFile(filePath);
});

export default router;
