const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

class Review {
  constructor(orderId, reviewId, reportURL) {
    this.orderId = orderId;
    this.reviewId = reviewId;
    this.reportURL = reportURL;
  }

  save() {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO Review (OrderID, reviewId, ReportURL) VALUES (?, ?, ?)`,
        [this.orderId, this.reviewId, this.reportURL],
        function(err) {
          if (err) {
            console.error('Error inserting review:', err.message);
            reject(err);
          } else {
            resolve(this.lastID); // Ensure the last inserted ID is returned
          }
        }
      );
    });
  }

  update() {
    return new Promise((resolve, reject) => {
      db.run(
        `UPDATE Review SET OrderID = ?, ReportURL = ? WHERE reviewId = ?`,
        [this.orderId, this.reportURL, this.reviewId],
        function(err) {
          if (err) {
            console.error('Error updating review:', err.message);
            reject(err);
          } else {
            resolve(this.changes);
          }
        }
      );
    });
  }

  static getReviewByReviewId(reviewId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM Review WHERE reviewId = ?`,
        [reviewId],
        (err, row) => {
          if (err) {
            console.error('Error fetching review:', err.message);
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }
}

module.exports = Review;
