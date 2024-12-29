import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class Campus {
  constructor(id, name, groupId) {
    this.id = id;
    this.name = name;
    this.groupId = groupId;
  }

  static create(name, groupId, callback) {
    db.run(`INSERT INTO Campus (Name, GroupID) VALUES (?, ?)`, [name, groupId], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id: this.lastID, name, groupId });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Campus WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new Campus(row.ID, row.Name, row.GroupID));
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Campus`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const campuses = rows.map(row => new Campus(row.ID, row.Name, row.GroupID));
      callback(null, campuses);
    });
  }

  static update(id, name, groupId, callback) {
    db.run(`UPDATE Campus SET Name = ?, GroupID = ? WHERE ID = ?`, [name, groupId, id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id, name, groupId });
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Campus WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id });
    });
  }
}

export default Campus;
