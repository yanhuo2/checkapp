const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

class Exam {
  constructor(examId, examName) {
    this.examId = examId;
    this.examName = examName;
  }

  save() {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO Exam (examId, examName) VALUES (?, ?)`,
        [this.examId, this.examName],
        function(err) {
          if (err) {
            console.error('Error inserting exam:', err.message);
            reject(err);
          } else {
            resolve(this.lastID);
          }
        }
      );
    });
  }

  static getExamByExamId(examId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM Exam WHERE examId = ?`,
        [examId],
        (err, row) => {
          if (err) {
            console.error('Error fetching exam:', err.message);
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }
}

module.exports = Exam;
