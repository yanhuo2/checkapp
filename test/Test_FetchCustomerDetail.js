const { fetchCustomerDetail, fetchAllCustomerDetail } = require('../src/FetchCustomerData');
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

async function testFetchCustomerDetail() {
  const reviewId = '3a16a833-e35c-7398-1e02-d7471a138b46';
  try {
    const customerDetail = await fetchCustomerDetail(reviewId);
    console.log('Customer Detail:', customerDetail);

    // Verify that the data is inserted into the database
    db.get(
      `SELECT * FROM Customer WHERE customer_id = ?`,
      [customerDetail.customer_id],
      (err, row) => {
        if (err) {
          console.error('Error fetching customer from database:', err.message);
        } else if (row) {
          console.log('Customer inserted successfully:', row);
        } else {
          console.error('Customer not found in the database');
        }
      }
    );

    db.get(
      `SELECT * FROM Review WHERE reviewId = ?`,
      [reviewId],
      (err, row) => {
        if (err) {
          console.error('Error fetching review from database:', err.message);
        } else if (row) {
          console.log('Review inserted successfully:', row);
        } else {
          console.error('Review not found in the database');
        }
      }
    );

    db.all(
      `SELECT * FROM Summary WHERE diagnosisCode IN (?, ?, ?)`,
      [
        '乙型肝炎病毒E抗体偏高',
        '乙型肝炎病毒核心抗体偏高',
        '乙型肝炎病毒表面抗原偏高'
      ],
      (err, rows) => {
        if (err) {
          console.error('Error fetching summaries from database:', err.message);
        } else if (rows.length === 3) {
          console.log('Summaries inserted successfully:', rows);
        } else {
          console.error('Not all summaries found in the database');
        }
      }
    );

    db.all(
      `SELECT * FROM Exam WHERE examName = ?`,
      ['乙肝五项'],
      (err, rows) => {
        if (err) {
          console.error('Error fetching exams from database:', err.message);
        } else if (rows.length === 1) {
          console.log('Exams inserted successfully:', rows);
        } else {
          console.error('Exam not found in the database');
        }
      }
    );

    db.all(
      `SELECT * FROM Summary_Exam WHERE summaryID IN (?, ?, ?)`,
      [
        '3a16ab93-78f6-1300-cf6d-8d9e414c50f8',
        '3a16ab93-78f6-5f9b-3116-099e0aef2c4b'
      ],
      (err, rows) => {
        if (err) {
          console.error('Error fetching summary_exam from database:', err.message);
        } else if (rows.length === 2) {
          console.log('Summary_Exam inserted successfully:', rows);
        } else {
          console.error('Not all Summary_Exam found in the database');
        }
      }
    );

    db.all(
      `SELECT * FROM Review_Summary WHERE ReviewID = ?`,
      [reviewId],
      (err, rows) => {
        if (err) {
          console.error('Error fetching review_summary from database:', err.message);
        } else if (rows.length === 3) {
          console.log('Review_Summary inserted successfully:', rows);
        } else {
          console.error('Not all Review_Summary found in the database');
        }
      }
    );
  } catch (error) {
    console.error('Test failed:', error);
  }
}

async function testFetchAllCustomerDetail() {
  const reviewStartDateTime = '2024-12-04';
  try {
    await fetchAllCustomerDetail(reviewStartDateTime);
    console.log('fetchAllCustomerDetail executed successfully for date:', reviewStartDateTime);

    // Verify that the data is inserted into the database
    db.all(
      `SELECT * FROM Customer`,
      [],
      (err, rows) => {
        if (err) {
          console.error('Error fetching customers from database:', err.message);
        } else if (rows.length > 0) {
          console.log('Customers inserted successfully:', rows);
        } else {
          console.error('No customers found in the database');
        }
      }
    );

    db.all(
      `SELECT * FROM Review`,
      [],
      (err, rows) => {
        if (err) {
          console.error('Error fetching reviews from database:', err.message);
        } else if (rows.length > 0) {
          console.log('Reviews inserted successfully:', rows);
        } else {
          console.error('No reviews found in the database');
        }
      }
    );

    db.all(
      `SELECT * FROM Summary`,
      [],
      (err, rows) => {
        if (err) {
          console.error('Error fetching summaries from database:', err.message);
        } else if (rows.length > 0) {
          console.log('Summaries inserted successfully:', rows);
        } else {
          console.error('No summaries found in the database');
        }
      }
    );

    db.all(
      `SELECT * FROM Exam`,
      [],
      (err, rows) => {
        if (err) {
          console.error('Error fetching exams from database:', err.message);
        } else if (rows.length > 0) {
          console.log('Exams inserted successfully:', rows);
        } else {
          console.error('No exams found in the database');
        }
      }
    );

    db.all(
      `SELECT * FROM Summary_Exam`,
      [],
      (err, rows) => {
        if (err) {
          console.error('Error fetching summary_exam from database:', err.message);
        } else if (rows.length > 0) {
          console.log('Summary_Exam inserted successfully:', rows);
        } else {
          console.error('No Summary_Exam found in the database');
        }
      }
    );

    db.all(
      `SELECT * FROM Review_Summary`,
      [],
      (err, rows) => {
        if (err) {
          console.error('Error fetching review_summary from database:', err.message);
        } else if (rows.length > 0) {
          console.log('Review_Summary inserted successfully:', rows);
        } else {
          console.error('No Review_Summary found in the database');
        }
      }
    );
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// testFetchCustomerDetail();
testFetchAllCustomerDetail();
