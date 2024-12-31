import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class Department {
  constructor(id, name, campusId) {
    this.id = id;
    this.name = name;
    this.campusId = campusId;
  }

  static create(name, campusId, callback) {
    db.run(`INSERT INTO Department (Name, CampusID) VALUES (?, ?)`, [name, campusId], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id: this.lastID, name, campusId });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Department WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new Department(row.ID, row.Name, row.CampusID));
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Department`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const departments = rows.map(row => new Department(row.ID, row.Name, row.CampusID));
      callback(null, departments);
    });
  }

  static update(id, name, campusId, callback) {
    db.run(`UPDATE Department SET Name = ?, CampusID = ? WHERE ID = ?`, [name, campusId, id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id, name, campusId });
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Department WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id });
    });
  }
}

export default Department;
