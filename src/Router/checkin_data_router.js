import express from 'express';
const router = express.Router();
import Customer from '../Class_Customer.js';
import Advice from '../Class_Advice.js';
import CheckinGoal from '../Class_Checkin_Goal.js';
import CheckinType from '../Class_Checkin_Type.js';
import CheckinUnit from '../Class_Checkin_Unit.js';
import CheckinInterval from '../Class_Checkin_Interval.js';

router.get('/checkin-data', async (req, res) => {
  const phone = req.query.phone;

  try {
    console.log(`Fetching checkin data for phone: ${phone}`);
    const checkinData = await Customer.getCheckinGoalAndAdviceIdByPhone(phone);

    if (!checkinData || !checkinData.AdviceID || !checkinData.Checkin_Goal_ID) {
      console.error('No checkin data found for the given phone number.');
      return res.status(404).send('No checkin data found');
    }

    console.log(`Fetched checkinData:`, checkinData);

    const advice = await new Promise((resolve, reject) => {
      Advice.readByAdviceId(checkinData.AdviceID, (err, advices) => {
        if (err) {
          return reject(err);
        }
        resolve(advices);
      });
    });

    if (!advice) {
      console.error('No advice found for the given Advice ID.');
      return res.status(404).send('No advice found');
    }

    console.log(`Fetched advice:`, advice);

    const checkinGoal = await new Promise((resolve, reject) => {
      CheckinGoal.readByAdviceId(checkinData.Checkin_Goal_ID, (err, goals) => {
        if (err) {
          return reject(err);
        }
        resolve(goals);
      });
    });

    if (!checkinGoal) {
      console.error('No checkin goal found for the given Checkin Goal ID.');
      return res.status(404).send('No checkin goal found');
    }

    console.log(`Fetched checkinGoal:`, checkinGoal);

    const checkinType = await new Promise((resolve, reject) => {
      CheckinType.read(checkinGoal.checkinTypeId, (err, type) => {
        if (err) {
          return reject(err);
        }
        resolve(type.name);
      });
    });

    console.log(`Fetched checkinType:`, checkinType);

    const unit = await new Promise((resolve, reject) => {
      CheckinUnit.read(checkinGoal.unitId, (err, unit) => {
        if (err) {
          return reject(err);
        }
        resolve(unit.name);
      });
    });

    console.log(`Fetched unit:`, unit);

    const interval = await new Promise((resolve, reject) => {
      CheckinInterval.read(checkinGoal.intervalId, (err, interval) => {
        if (err) {
          return reject(err);
        }
        resolve(interval.name);
      });
    });

    console.log(`Fetched interval:`, interval);

    res.json({
      adviceText: advice.adviceText,
      checkinType: checkinType,
      quantity: checkinGoal.quantity,
      unit: unit,
      interval: interval
    });
  } catch (error) {
    console.error('Error fetching checkin data:', error);
    res.status(500).send(error.message);
  }
});

export default router;
