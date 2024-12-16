import assert from 'assert';
import Order from '../src/Class_Order.js';



async function testGetOrdersByDate() {
  const specificDate = '2024-12-03';
  try {

    const result = await Order.getOrdersByDate(specificDate);
    assert(result, `No result found for date: ${specificDate}`);
    console.log('Fetched Orders:', result);
  } catch (error) {
    console.error('Error during test:', error.message);
    throw error;
  }
}

testGetOrdersByDate();
