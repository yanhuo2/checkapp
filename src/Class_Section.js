import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class Section {
  constructor(id, name, departmentID) {
    this.id = id;
    this.name = name;
    this.departmentID = departmentID;
  }

  static create(name, departmentID, callback) {
    db.run(`INSERT INTO Section (Name, DepartmentID) VALUES (?, ?)`, [name, departmentID], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id: this.lastID, name, departmentID });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Section WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new Section(row.ID, row.Name, row.DepartmentID));
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Section`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const sections = rows.map(row => new Section(row.ID, row.Name, row.DepartmentID));
      callback(null, sections);
    });
  }

  static update(id, name, departmentID, callback) {
    db.run(`UPDATE Section SET Name = ?, DepartmentID = ? WHERE ID = ?`, [name, departmentID, id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id, name, departmentID });
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Section WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id });
    });
  }
}

export default Section;
