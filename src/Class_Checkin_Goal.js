import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class CheckinGoal {
  constructor(id, phone, checkinTypeId, quantity, unitId, intervalId) {
    this.id = id;
    this.phone = phone;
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
      callback(null, new CheckinGoal(row.ID, row.phone, row.Checkin_Type_ID, row.Quantity, row.Unit_ID, row.Interval_ID));
    });
  }

  static readByPhone(phone, callback) {
    db.all(`
      SELECT 
        cg.ID,
        cg.phone,
        cg.Quantity,
        ct.Name AS Checkin_Type_Name,
        cu.Name AS Unit_Name,
        ci.Name AS Interval_Name
      FROM 
        Checkin_Goal cg
      JOIN 
        Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
      JOIN 
        Checkin_Unit cu ON cg.Unit_ID = cu.ID
      JOIN 
        Checkin_Interval ci ON cg.Interval_ID = ci.ID
      WHERE 
        cg.phone = ?
    `, [phone], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const checkinGoals = rows.map(row => ({
        id: row.ID,
        phone: row.phone,
        quantity: row.Quantity,
        checkinTypeName: row.Checkin_Type_Name,
        unitName: row.Unit_Name,
        intervalName: row.Interval_Name
      }));
      callback(null, checkinGoals);
    });
  }

  static create(checkinGoal, callback) {
    db.run(`INSERT INTO Checkin_Goal (phone, Checkin_Type_ID, Quantity, Unit_ID, Interval_ID) VALUES (?, ?, ?, ?, ?)`, 
           [checkinGoal.phone, checkinGoal.checkinTypeId, checkinGoal.quantity, checkinGoal.unitId, checkinGoal.intervalId], 
           function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, this.lastID);
    });
  }

  static update(checkinGoal, callback) {
    db.run(`UPDATE Checkin_Goal SET phone = ?, Checkin_Type_ID = ?, Quantity = ?, Unit_ID = ?, Interval_ID = ? WHERE ID = ?`,
           [checkinGoal.phone, checkinGoal.checkinTypeId, checkinGoal.quantity, checkinGoal.unitId, checkinGoal.intervalId, checkinGoal.id],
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
