const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

class Review_Summary {
  constructor(reviewId, summaryID) {
    this.reviewId = reviewId;
    this.summaryID = summaryID;
  }

  save() {
    return new Promise((resolve, reject) => {
      // Check if the record already exists
      db.get(
        `SELECT * FROM Review_Summary WHERE ReviewID = ? AND SummaryID = ?`,
        [this.reviewId, this.summaryID],
        (err, row) => {
          if (err) {
            console.error('Error checking for existing Review_Summary:', err.message);
            reject(err);
          } else if (row) {
            // Record already exists, resolve without inserting
            resolve();
          } else {
            // Insert new record
            db.run(
              `INSERT INTO Review_Summary (ReviewID, SummaryID) VALUES (?, ?)`,
              [this.reviewId, this.summaryID],
              function(err) {
                if (err) {
                  console.error('Error inserting review_summary:', err.message);
                  reject(err);
                } else {
                  resolve(this.lastID);
                }
              }
            );
          }
        }
      );
    });
  }

  update() {
    // Assuming no need to update Review_Summary records, as they are unique by ReviewID and SummaryID
    return Promise.resolve();
  }

  static getReviewSummaryByReviewAndSummary(reviewId, summaryID) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM Review_Summary WHERE ReviewID = ? AND SummaryID = ?`,
        [reviewId, summaryID],
        (err, row) => {
          if (err) {
            console.error('Error fetching review_summary:', err.message);
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }
}

module.exports = Review_Summary;
