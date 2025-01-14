import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class CheckinInterval {
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }

  static create(name, callback) {
    db.run(`INSERT INTO Checkin_Interval (Name) VALUES (?)`, [name], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id: this.lastID, name });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Checkin_Interval WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new CheckinInterval(row.ID, row.Name));
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Checkin_Interval`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const checkinIntervals = rows.map(row => new CheckinInterval(row.ID, row.Name));
      callback(null, checkinIntervals);
    });
  }

  static update(id, name, callback) {
    db.run(`UPDATE Checkin_Interval SET Name = ? WHERE ID = ?`, [name, id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id, name });
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Checkin_Interval WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id });
    });
  }
}

export default CheckinInterval;
