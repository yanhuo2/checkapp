import { fetchCustomerDetail, fetchAllCustomerDetail } from './FetchCustomerData.js';
import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');


export async function FetchAllCustomerDetail(dateParam) {
  const reviewStartDateTime = dateParam ? dateParam : new Date().toISOString().split('T')[0];
  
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
          console.log('Customers inserted successfully:');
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
          console.log('Reviews inserted successfully:');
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
          console.log('Summaries inserted successfully:');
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
          console.log('Exams inserted successfully:');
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
          console.log('Summary_Exam inserted successfully:');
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
          console.log('Review_Summary inserted successfully:');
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
const dateParam = process.argv[2];
FetchAllCustomerDetail(dateParam);
