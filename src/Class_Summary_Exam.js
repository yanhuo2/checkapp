const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

class Summary_Exam {
  constructor(summaryID, examId) {
    this.summaryID = summaryID;
    this.examId = examId;
  }

  save() {
    return new Promise((resolve, reject) => {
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
    });
  }

  static getSummaryExamBySummaryID(summaryID) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT * FROM Summary_Exam WHERE summaryID = ?`,
        [summaryID],
        (err, rows) => {
          if (err) {
            console.error('Error fetching summary_exam:', err.message);
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }

  static getSummaryExamByExamId(examId) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT * FROM Summary_Exam WHERE examId = ?`,
        [examId],
        (err, rows) => {
          if (err) {
            console.error('Error fetching summary_exam:', err.message);
            reject(err);
          } else {
            resolve(rows);
          }
        }
      );
    });
  }
}

module.exports = Summary_Exam;
