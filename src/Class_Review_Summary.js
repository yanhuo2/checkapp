const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

class Review_Summary {
  constructor(reviewID, summaryID) {
    this.reviewID = reviewID;
    this.summaryID = summaryID;
  }

  save() {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO Review_Summary (ReviewID, SummaryID) VALUES (?, ?)`,
        [this.reviewID, this.summaryID],
        function(err) {
          if (err) {
            console.error('Error inserting review_summary:', err.message);
            reject(err);
          } else {
            resolve(this.lastID);
          }
        }
      );
    });
  }

  static getReviewSummaryByReviewID(reviewID) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT * FROM Review_Summary WHERE ReviewID = ?`,
        [reviewID],
        (err, rows) => {
          if (err) {
            console.error('Error fetching review_summary:', err.message);
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }

  static getReviewSummaryBySummaryID(summaryID) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT * FROM Review_Summary WHERE SummaryID = ?`,
        [summaryID],
        (err, rows) => {
          if (err) {
            console.error('Error fetching review_summary:', err.message);
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }
}

module.exports = Review_Summary;
