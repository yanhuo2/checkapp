import express from 'express';
const router = express.Router();
import Customer from '../Class_Customer.js';

router.get('/checkin-data', async (req, res) => {
  const phone = req.query.phone;

  try {
    // console.log(`Fetching checkin data for phone: ${phone}`);
    const checkinData = await Customer.getCheckinGoalAndAdviceIdByPhone(phone);

    if (!checkinData || !Array.isArray(checkinData.Advices)) {
      console.error('No checkin data found for the given phone number.');
      return res.status(404).send('No checkin data found');
    }

    // 修改打印语句以完整显示嵌套数组
    // console.log(`Fetched checkinData:`, JSON.stringify(checkinData, null, 2));

    res.json(checkinData);
  } catch (error) {
    console.error('Error fetching checkin data:', error);
    res.status(500).send(error.message);
  }
});

export default router;
