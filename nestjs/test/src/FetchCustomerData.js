import axios from 'axios';
import Auth from './Auth.js';
import Customer from './Class_Customer.js';
import Review from './Class_Review.js';
import Summary from './Class_Summary.js';
import Exam from './Class_Exam.js';
import Summary_Exam from './Class_Summary_Exam.js';
import Review_Summary from './Class_Review_Summary.js';
import Order from './Class_Order.js';

// 初始化 Auth 实例
const auth = new Auth(
  '3a0f6e2a-bf07-45f8-f228-776103260605',
  '丁瑶',
  '123456',
  'AccountService InstitutionService offline_access'
);

// 获取并格式化客户数据的函数
async function fetchCustomerData(reviewStartDateTime, reviewEndDateTime) {
  try {
    const token = await auth.getToken();
    // console.log('获取到的 Token:', token);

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
    // console.log('客户列表响应:', data);

    // 格式化数据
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
    console.error('获取客户列表失败:', error);
    throw error;
  }
}

// 根据 ReviewID 获取并格式化客户详细信息的函数
async function fetchCustomerDetail(reviewId) {
  try {
    const token = await auth.getToken();
    // console.log('获取到的 Token:', token);

    const response = await axios.get(
      `https://wx-agent.medicheck.com.cn/ygxrmyy/apihost/api/ins/reviews/query/get?tenantId=3a0f6e2a-bf07-45f8-f228-776103260605&id=${reviewId}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
    );

    const data = response.data;
    // console.log('客户详细信息响应:', data);

    // 提取客户信息
    const order = data.order;
    const customer_id = order.customerIdentity.idNumber;
    const name = order.customerName;
    const phone = order.contactPhone; // 更新为使用 order.contactPhone
    const gender = order.customerGender;

    // 创建或更新 Customer 对象
    let customer = await Customer.getCustomerByCustomerId(customer_id);
    if (!customer) {
      customer = new Customer(customer_id, name, phone, gender);
      await customer.save();
    } else {
      customer.name = name;
      customer.phone = phone;
      customer.gender = gender;
      // 将普通对象转换为 Customer 实例
      customer = new Customer(customer.customer_id, customer.name, customer.phone, customer.gender);
      await customer.update();
    }

    // 提取订单信息
    const orderId = order.id;
    const userId = order.customerIdentity.idNumber; // 用户 ID 的占位符，替换为实际获取用户 ID 的逻辑
    const orderCode = order.code;
    const orderTime = order.createDateTime;
    
    // 创建或更新 Order 对象
    let dbOrder = await Order.getOrderById(orderId);
    if (!dbOrder.ID) {
      dbOrder = new Order(orderId, userId, orderCode, orderTime);
      await dbOrder.save();
      // console.log("==== 新订单 ======", orderId, "==========");
    } else {
      dbOrder.userId = userId;
      dbOrder.orderCode = orderCode;
      dbOrder.orderTime = orderTime;
      // 将普通对象转换为 Order 实例
      dbOrder = new Order(dbOrder.ID, dbOrder.userId, dbOrder.Order_Code, dbOrder.Order_Time);
      await dbOrder.update();
      // console.log("==== 更新订单 ======", orderId, "==========");
    }

    // 提取评审信息
    const reportURL = order.guideFileUrl;

    // 创建或更新 Review 对象
    let review = await Review.getReviewByReviewId(reviewId);
    if (!review) {
      review = new Review(orderId, reviewId, reportURL);
      await review.save(); // 保存评审时不期望返回值
      // console.log("==========", reviewId, "==========");
    } else {
      review.orderId = orderId;
      review.reportURL = reportURL;
      // 将普通对象转换为 Review 实例
      review = new Review(review.OrderID, review.reviewId, review.ReportURL);
      await review.update();
    }

    // 提取摘要
    const summaries = data.summaries;

    for (const summary of summaries) {
      const summaryID = summary.id;
      const diagnosisCode = summary.diagnosisCode.trim();
      const diagnosisName = summary.diagnosisName.trim();
      const summaryAdvise = summary.summaryAdvise.trim();
      const consultAdvise = summary.consultAdvise.trim();

      // 检查是否已存在具有给定 summaryID 的 Summary
      let dbSummary = await Summary.getSummaryBySummaryID(summaryID);
      if (!dbSummary) {
        dbSummary = new Summary(summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise);
        await dbSummary.save();
      } else {
        // 更新现有的 Summary 对象
        dbSummary.diagnosisCode = diagnosisCode;
        dbSummary.diagnosisName = diagnosisName;
        dbSummary.summaryAdvise = summaryAdvise;
        dbSummary.consultAdvise = consultAdvise;
        // 将普通对象转换为 Summary 实例
        dbSummary = new Summary(dbSummary.summaryID, dbSummary.diagnosisCode, dbSummary.diagnosisName, dbSummary.summaryAdvise, dbSummary.consultAdvise);
        await dbSummary.update();
      }

      // 提取检查项目
      const exams = summary.exams.items;

      for (const exam of exams) {
        const examId = exam.examId;
        const examName = exam.examName;

        // 创建或更新 Exam 对象
        let dbExam = await Exam.getExamByExamId(examId);
        if (!dbExam) {
          dbExam = new Exam(examId, examName);
          await dbExam.save();
        } else {
          dbExam.examName = examName;
          // 将普通对象转换为 Exam 实例
          dbExam = new Exam(dbExam.examId, dbExam.examName);
          await dbExam.update();
        }

        // 创建 Summary_Exam 对象
        const summary_exam = new Summary_Exam(summaryID, examId);
        await summary_exam.save();

        // 调试：在插入 Review_Summary 之前打印 reviewId
        // console.log("Review ID 在保存 Review_Summary 之前:", reviewId);

        // 使用提供的 reviewId 创建 Review_Summary 对象
        const review_summary = new Review_Summary(reviewId, summaryID);
        await review_summary.save();
      }
    }

    // 格式化数据
    const formattedData = {
      summaries: summaries.map(summary => ({
        indicatorName: summary.diagnosisName,
        value: summary.summaryAdvise,
        status: summary.consultAdvise
      }))
    };
    return formattedData;

  } catch (error) {
    console.error('获取客户详细信息失败:', error);
    throw error;
  }
}

// 获取所有客户详细信息的函数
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
    console.log("用户详细信息添加完毕: ", customerData.items.length);

  } catch (error) {
    console.error('获取所有客户详细信息失败:', error);
    throw error;
  }
}

export { fetchCustomerData, fetchCustomerDetail, fetchAllCustomerDetail };
