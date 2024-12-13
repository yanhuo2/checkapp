import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class CheckinGoal {
  constructor(id, adviceId, checkinTypeId, quantity, unitId, intervalId) {
    this.id = id;
    this.adviceId = adviceId;
    this.checkinTypeId = checkinTypeId;
    this.quantity = quantity;
    this.unitId = unitId;
    this.intervalId = intervalId;
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Checkin_Goal WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new CheckinGoal(row.ID, row.Advice_ID, row.Checkin_Type_ID, row.Quantity, row.Unit_ID, row.Interval_ID));
    });
  }

  static readByAdviceId(adviceId, callback) {
    db.all(`SELECT * FROM Checkin_Goal WHERE Advice_ID = ?`, [adviceId], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const checkinGoals = rows.map(row => new CheckinGoal(row.ID, row.Advice_ID, row.Checkin_Type_ID, row.Quantity, row.Unit_ID, row.Interval_ID));
      callback(null, checkinGoals);
    });
  }
}

export default CheckinGoal;
