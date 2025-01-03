import assert from 'assert';
import Customer from '../src/Class_Customer.js';

describe('Customer.getCheckinGoalAndAdviceIdByPhone', function() {
  it('should return the correct Checkin_Goal ID and AdviceID for a given phone number', async function() {
    const phone = '15079371949';
    try {
      const result = await Customer.getCheckinGoalAndAdviceIdByPhone(phone);
      assert(result !== null, `No result found for phone number: ${phone}`);
      if (result === null) {
        throw new Error(`No result found for phone number: ${phone}`);
      }
      console.log(`Checkin_Goal ID: ${result.Goals[0]?.Checkin_Type_ID}, AdviceID: ${result.Advices[0]?.Advice_User_ID}`);
      assert.strictEqual(result.customer_id, '15079371949', 'Customer ID should match');
      assert.strictEqual(result.Customer_Phone, '15079371949', 'Customer phone should match');
      assert(Array.isArray(result.Advices), 'Advices should be an array');
      assert(Array.isArray(result.Goals), 'Goals should be an array');
    } catch (error) {
      console.error('Error during test:', error.message);
      throw error;
    }
  });
});
