import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class AdviceModule {
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }

  static create(name, callback) {
    db.run(`INSERT INTO Advice_Module (Name) VALUES (?)`, [name], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id: this.lastID, name });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Advice_Module WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new AdviceModule(row.ID, row.Name));
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Advice_Module`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const adviceModules = rows.map(row => ({
        id: row.ID,
        name: row.Name
      }));
      callback(null, adviceModules);
    });
  }

  static update(id, name, callback) {
    db.run(`UPDATE Advice_Module SET Name = ? WHERE ID = ?`, [name, id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id, name });
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Advice_Module WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id });
    });
  }
}

export default AdviceModule;
