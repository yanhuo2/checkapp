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

  static readByPhone(phone, callback) {
    db.all(`SELECT * FROM Checkin_Goal WHERE phone = ?`, [phone], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const checkinGoals = rows.map(row => new CheckinGoal(row.ID, row.Advice_ID, row.Checkin_Type_ID, row.Quantity, row.Unit_ID, row.Interval_ID));
      callback(null, checkinGoals);
    });
  }

  static create(checkinGoal, callback) {
    db.run(`INSERT INTO Checkin_Goal (Advice_ID, Checkin_Type_ID, Quantity, Unit_ID, Interval_ID) VALUES (?, ?, ?, ?, ?)`, 
           [checkinGoal.adviceId, checkinGoal.checkinTypeId, checkinGoal.quantity, checkinGoal.unitId, checkinGoal.intervalId], 
           function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, this.lastID);
    });
  }

  static update(checkinGoal, callback) {
    db.run(`UPDATE Checkin_Goal SET Advice_ID = ?, Checkin_Type_ID = ?, Quantity = ?, Unit_ID = ?, Interval_ID = ? WHERE ID = ?`,
           [checkinGoal.adviceId, checkinGoal.checkinTypeId, checkinGoal.quantity, checkinGoal.unitId, checkinGoal.intervalId, checkinGoal.id],
           (err) => {
      if (err) {
        return callback(err);
      }
      callback(null);
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Checkin_Goal WHERE ID = ?`, [id], (err) => {
      if (err) {
        return callback(err);
      }
      callback(null);
    });
  }
}

export default CheckinGoal;
