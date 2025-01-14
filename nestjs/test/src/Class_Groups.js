import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class Groups {
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }

  static create(name, callback) {
    db.run(`INSERT INTO Groups (Name) VALUES (?)`, [name], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id: this.lastID, name });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Groups WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new Groups(row.ID, row.Name));
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Groups`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const groups = rows.map(row => new Groups(row.ID, row.Name));
      callback(null, groups);
    });
  }

  static update(id, name, callback) {
    db.run(`UPDATE Groups SET Name = ? WHERE ID = ?`, [name, id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id, name });
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Groups WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id });
    });
  }
}

export default Groups;
