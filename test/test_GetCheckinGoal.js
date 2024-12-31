import assert from 'assert';
import Customer from '../src/Class_Customer.js';

describe('Customer.getCheckinGoalAndAdviceIdByPhone', function() {
  it('should return the correct Checkin_Goal ID and AdviceID for a given phone number', async function() {
    const phone = '15079371949';
    try {
      const result = await Customer.getCheckinGoalAndAdviceIdByPhone(phone);
      assert(result, `No result found for phone number: ${phone}`);
      console.log(`Checkin_Goal ID: ${result.Checkin_Goal_ID}, AdviceID: ${result.AdviceID}`);
    } catch (error) {
      console.error('Error during test:', error.message);
      throw error;
    }
  });
});
