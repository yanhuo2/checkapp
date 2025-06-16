import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class CheckinUnit {
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }

  static create(name, callback) {
    db.run(`INSERT INTO Checkin_Unit (Name) VALUES (?)`, [name], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id: this.lastID, name });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Checkin_Unit WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new CheckinUnit(row.ID, row.Name));
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Checkin_Unit`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const checkinUnits = rows.map(row => new CheckinUnit(row.ID, row.Name));
      callback(null, checkinUnits);
    });
  }

  static update(id, name, callback) {
    db.run(`UPDATE Checkin_Unit SET Name = ? WHERE ID = ?`, [name, id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id, name });
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Checkin_Unit WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id });
    });
  }
}

export default CheckinUnit;
