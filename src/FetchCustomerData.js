const axios = require('axios');
const Auth = require('./Auth');

// Initialize Auth instance
const auth = new Auth(
  '3a0f6e2a-bf07-45f8-f228-776103260605',
  '丁瑶',
  '123456',
  'AccountService InstitutionService offline_access'
);

// Function to fetch and format customer data
async function fetchCustomerData() {
  try {
    const token = await auth.getToken();
    console.log('Fetched Token:', token);

    const response = await axios.post(
      `https://wx-agent.medicheck.com.cn/ygxrmyy/apihost/api/ins/reviews/query/list-with-order?__tenant=3a0f6e2a-bf07-45f8-f228-776103260605`,
      {
        maxResultCount: 100,
        skipCount: 0,
        reviewStartDateTime: "2024-12-05T09:20:41.142Z",
        reviewEndDateTime: "2024-12-06T14:20:41.142Z"
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const data = response.data;
    console.log('Customer List Response:', data);

    // Format the data as required
    const formattedData = {
      totalCount: data.totalCount,
      items: data.items.map(item => ({
        order: {
          code: item.order.code,
          patientId: item.order.patientId,
          customerName: item.order.customerName,
          customerGender: item.order.customerGender,
          customerDob: item.order.customerDob,
          customerAge: item.order.customerAge,
          customerIdentity: item.order.customerIdentity,
          createDateTime: item.order.createDateTime,
          id: item.order.id
        },
        review: {
          orderId: item.review.orderId,
          id: item.review.id
        }
      }))
    };

    return formattedData;
  } catch (error) {
    console.error('Failed to fetch customer list:', error);
    throw error;
  }
}

// Function to fetch and format customer detail by ReviewID
async function fetchCustomerDetail(reviewId) {
  try {
    const token = await auth.getToken();
    console.log('Fetched Token:', token);

    const response = await axios.get(
      `https://wx-agent.medicheck.com.cn/ygxrmyy/apihost/api/ins/reviews/query/get?tenantId=3a0f6e2a-bf07-45f8-f228-776103260605&id=${reviewId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    const data = response.data;
    console.log('Customer Detail Response:', data);

    // Format the data as required
    const formattedData = {
      summaries: data.summaries.map(summary => ({
        indicatorName: summary.diagnosisName,
        value: summary.summaryAdvise,
        status: summary.consultAdvise
      }))
    };

    return formattedData;
  } catch (error) {
    console.error('Failed to fetch customer detail:', error);
    throw error;
  }
}

module.exports = { fetchCustomerData, fetchCustomerDetail };
