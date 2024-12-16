import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class Department {
  constructor(id, name, groupID) {
    this.id = id;
    this.name = name;
    this.groupID = groupID;
  }

  static create(name, groupID, callback) {
    db.run(`INSERT INTO Department (Name, GroupID) VALUES (?, ?)`, [name, groupID], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id: this.lastID, name, groupID });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Department WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new Department(row.ID, row.Name, row.GroupID));
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Department`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const departments = rows.map(row => new Department(row.ID, row.Name, row.GroupID));
      callback(null, departments);
    });
  }

  static update(id, name, groupID, callback) {
    db.run(`UPDATE Department SET Name = ?, GroupID = ? WHERE ID = ?`, [name, groupID, id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id, name, groupID });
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
