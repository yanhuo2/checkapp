import express from 'express';
import CheckinRecord from '../Class_Checkin_Record.js';

const router = express.Router();
const checkinRecord = new CheckinRecord();

// 创建一个新的签到记录
router.post('/checkin_records', async (req, res) => {
  try {
    const { phone, checkinTypeId, quantity, unitId } = req.body;
    const id = await checkinRecord.create(phone, checkinTypeId, quantity, unitId);
    res.status(201).json({ id });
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

// 根据 phone 获取签到记录
router.get('/checkin_records/phone/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    const records = await checkinRecord.getByPhone(phone);
    if (!records || records.length === 0) {
      return res.status(404).json({ error: 'Checkin Records not found for this phone' });
    }
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 更新签到记录
router.put('/checkin_records/phone/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    const { checkinTypeId, quantity, unitId } = req.body;
    const changes = await checkinRecord.update(phone, checkinTypeId, quantity, unitId);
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

// 新增 Record 路由，处理查询参数并创建签到记录
router.get('/Record', async (req, res) => {
  const phone = req.query.phone;
  const checkinTypeId = req.query.checkinTypeId;
  const unitId = req.query.unitId;

  console.log(`Phone: ${phone}, Checkin Type ID: ${checkinTypeId}, Unit ID: ${unitId}`);

  if (!phone || !checkinTypeId || !unitId) {
    return res.status(400).json({ error: 'Missing required query parameters' });
  }

  try {
    const id = await checkinRecord.create(phone, checkinTypeId, 1, unitId); // Assuming quantity is always 1 for simplicity
    console.log(`Created new checkin record with ID: ${id}`);
    res.redirect(`/checkin_records/phone/${phone}`); // Redirect to the list of records for this phone
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
