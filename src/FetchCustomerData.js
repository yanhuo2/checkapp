import axios from 'axios';
import Auth from './Auth.js';
import Customer from './Class_Customer.js';
import Review from './Class_Review.js';
import Summary from './Class_Summary.js';
import Exam from './Class_Exam.js';
import Summary_Exam from './Class_Summary_Exam.js';
import Review_Summary from './Class_Review_Summary.js';
import Order from './Class_Order.js';

// Initialize Auth instance
const auth = new Auth(
  '3a0f6e2a-bf07-45f8-f228-776103260605',
  '丁瑶',
  '123456',
  'AccountService InstitutionService offline_access'
);

// Function to fetch and format customer data
async function fetchCustomerData(reviewStartDateTime, reviewEndDateTime) {
  try {
    const token = await auth.getToken();
    // console.log('Fetched Token:', token);

    const response = await axios.post(
      `https://wx-agent.medicheck.com.cn/ygxrmyy/apihost/api/ins/reviews/query/list-with-order?__tenant=3a0f6e2a-bf07-45f8-f228-776103260605`,
      {
        maxResultCount: 100,
        skipCount: 0,
        reviewStatuses: ["已完成"],
        reviewStartDateTime: reviewStartDateTime,
        reviewEndDateTime: reviewEndDateTime
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const data = response.data;
    // console.log('Customer List Response:', data);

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
    // console.log('Fetched Token:', token);

    const response = await axios.get(
      `https://wx-agent.medicheck.com.cn/ygxrmyy/apihost/api/ins/reviews/query/get?tenantId=3a0f6e2a-bf07-45f8-f228-776103260605&id=${reviewId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    const data = response.data;
    // console.log('Customer Detail Response:', data);

    // Extract customer details
    const order = data.order;
    const customer_id = order.customerIdentity.idNumber;
    const name = order.customerName;
    const phone = order.contactPhone; // Update phone to use order.contactPhone
    const gender = order.customerGender;

    // Create and save or update Customer object
    let customer = await Customer.getCustomerByCustomerId(customer_id);
    if (!customer) {
      customer = new Customer(customer_id, name, phone, gender);
      await customer.save();
    } else {
      customer.name = name;
      customer.phone = phone;
      customer.gender = gender;
      // Convert plain object to Customer instance
      customer = new Customer(customer.customer_id, customer.name, customer.phone, customer.gender);
      await customer.update();
    }

    // Extract order details
    const orderId = order.id;
    const userId = order.customerIdentity.idNumber; // Placeholder for user ID, replace with actual logic to get user ID
    const orderCode = order.code;
    const orderTime = order.createDateTime;
    
    // Create and save or update Order object
let dbOrder = await Order.getOrderById(orderId);
if (!dbOrder.ID) {
  dbOrder = new Order(orderId, userId, orderCode, orderTime);
  await dbOrder.save();
  console.log("====New Order======", orderId, "==========");
} else {
  dbOrder.userId = userId;
  dbOrder.orderCode = orderCode;
  dbOrder.orderTime = orderTime;
  // Convert plain object to Order instance
  dbOrder = new Order(dbOrder.ID, dbOrder.UserID, dbOrder.Order_Code, dbOrder.Order_Time);
  await dbOrder.update();
  console.log("====Update Order======", orderId, "==========");
}

    // Extract review details
    const reportURL = order.guideFileUrl;

    // Create and save or update Review object
    let review = await Review.getReviewByReviewId(reviewId);
    if (!review) {
      review = new Review(orderId, reviewId, reportURL);
      await review.save(); // Save the review without expecting a return value
      console.log("==========", reviewId, "==========");
    } else {
      review.orderId = orderId;
      review.reportURL = reportURL;
      // Convert plain object to Review instance
      review = new Review(review.OrderID, review.reviewId, review.ReportURL);
      await review.update();
    }

    // Extract summaries
    const summaries = data.summaries;

    for (const summary of summaries) {
      const summaryID = summary.id;
      const diagnosisCode = summary.diagnosisCode.trim();
      const diagnosisName = summary.diagnosisName.trim();
      const summaryAdvise = summary.summaryAdvise.trim();
      const consultAdvise = summary.consultAdvise.trim();

      // Check if Summary with the given summaryID already exists
      let dbSummary = await Summary.getSummaryBySummaryID(summaryID);
      if (!dbSummary) {
        dbSummary = new Summary(summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise);
        await dbSummary.save();
      } else {
        // Update existing Summary object
        dbSummary.diagnosisCode = diagnosisCode;
        dbSummary.diagnosisName = diagnosisName;
        dbSummary.summaryAdvise = summaryAdvise;
        dbSummary.consultAdvise = consultAdvise;
        // Convert plain object to Summary instance
        dbSummary = new Summary(dbSummary.summaryID, dbSummary.diagnosisCode, dbSummary.diagnosisName, dbSummary.summaryAdvise, dbSummary.consultAdvise);
        await dbSummary.update();
      }

      // Extract exams
      const exams = summary.exams.items;

      for (const exam of exams) {
        const examId = exam.examId;
        const examName = exam.examName;

        // Create and save or update Exam object
        let dbExam = await Exam.getExamByExamId(examId);
        if (!dbExam) {
          dbExam = new Exam(examId, examName);
          await dbExam.save();
        } else {
          dbExam.examName = examName;
          // Convert plain object to Exam instance
          dbExam = new Exam(dbExam.examId, dbExam.examName);
          await dbExam.update();
        }

        // Create and save Summary_Exam object
        const summary_exam = new Summary_Exam(summaryID, examId);
        await summary_exam.save();

        // Debugging: Print reviewId before inserting Review_Summary
        console.log("Review ID before saving Review_Summary:", reviewId);

        // Create and save Review_Summary object using the provided reviewId
        const review_summary = new Review_Summary(reviewId, summaryID);
        await review_summary.save();
      }
    }

    // Format the data as required
    const formattedData = {
      summaries: summaries.map(summary => ({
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

// Function to fetch all customer details
async function fetchAllCustomerDetail(reviewStartDateTime) {
  try {
    if (!reviewStartDateTime) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      reviewStartDateTime = yesterday.toISOString().split('T')[0];
    }

    const reviewEndDateTime = `${reviewStartDateTime}T23:59:59.999Z`;
    reviewStartDateTime = `${reviewStartDateTime}T00:00:00.000Z`;

    const customerData = await fetchCustomerData(reviewStartDateTime, reviewEndDateTime);
    for (const item of customerData.items) {
      await fetchCustomerDetail(item.review.id);
    }
  } catch (error) {
    console.error('Failed to fetch all customer details:', error);
    throw error;
  }
}

export { fetchCustomerData, fetchCustomerDetail, fetchAllCustomerDetail };
