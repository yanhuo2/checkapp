const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

class Summary_Exam {
  constructor(summaryID, examId) {
    this.summaryID = summaryID;
    this.examId = examId;
  }

  save() {
    return new Promise((resolve, reject) => {
      // Check if the record already exists
      db.get(
        `SELECT * FROM Summary_Exam WHERE summaryID = ? AND examId = ?`,
        [this.summaryID, this.examId],
        (err, row) => {
          if (err) {
            console.error('Error checking for existing Summary_Exam:', err.message);
            reject(err);
          } else if (row) {
            // Record already exists, resolve without inserting
            resolve();
          } else {
            // Insert new record
            db.run(
              `INSERT INTO Summary_Exam (summaryID, examId) VALUES (?, ?)`,
              [this.summaryID, this.examId],
              function(err) {
                if (err) {
                  console.error('Error inserting summary_exam:', err.message);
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
    // Assuming no need to update Summary_Exam records, as they are unique by summaryID and examId
    return Promise.resolve();
  }

  static getSummaryExamBySummaryAndExam(summaryID, examId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM Summary_Exam WHERE summaryID = ? AND examId = ?`,
        [summaryID, examId],
        (err, row) => {
          if (err) {
            console.error('Error fetching summary_exam:', err.message);
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }
}

module.exports = Summary_Exam;
