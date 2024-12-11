const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

class Summary {
  constructor(summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise) {
    this.summaryID = summaryID;
    this.diagnosisCode = diagnosisCode;
    this.diagnosisName = diagnosisName;
    this.summaryAdvise = summaryAdvise;
    this.consultAdvise = consultAdvise;
  }

  save() {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO Summary (summaryID, diagnosisCode, diagnosisName, summaryAdvise, consultAdvise) VALUES (?, ?, ?, ?, ?)`,
        [this.summaryID, this.diagnosisCode, this.diagnosisName, this.summaryAdvise, this.consultAdvise],
        function(err) {
          if (err) {
            console.error('Error inserting summary:', err.message);
            reject(err);
          } else {
            resolve(this.lastID);
          }
        }
      );
    });
  }

  update() {
    return new Promise((resolve, reject) => {
      db.run(
        `UPDATE Summary SET diagnosisName = ?, summaryAdvise = ?, consultAdvise = ? WHERE summaryID = ?`,
        [this.diagnosisName, this.summaryAdvise, this.consultAdvise, this.summaryID],
        function(err) {
          if (err) {
            console.error('Error updating summary:', err.message);
            reject(err);
          } else {
            resolve(this.changes);
          }
        }
      );
    });
  }

  static getSummaryByDiagnosisCode(diagnosisCode) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM Summary WHERE diagnosisCode = ?`,
        [diagnosisCode],
        (err, row) => {
          if (err) {
            console.error('Error fetching summary:', err.message);
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }

  static getSummaryBySummaryID(summaryID) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM Summary WHERE summaryID = ?`,
        [summaryID],
        (err, row) => {
          if (err) {
            console.error('Error fetching summary:', err.message);
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }
}

module.exports = Summary;
