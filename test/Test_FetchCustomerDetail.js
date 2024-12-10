const { fetchCustomerDetail } = require('../src/FetchCustomerData');

async function testFetchCustomerDetail() {
  const reviewId = '3a16a833-e35c-7398-1e02-d7471a138b46';
  try {
    const customerDetail = await fetchCustomerDetail(reviewId);
    console.log('Customer Detail:', customerDetail);
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testFetchCustomerDetail();
