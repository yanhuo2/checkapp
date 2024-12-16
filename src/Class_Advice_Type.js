import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class AdviceType {
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }

  static create(name, callback) {
    db.run(`INSERT INTO Advice_Type (Name) VALUES (?)`, [name], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id: this.lastID, name });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Advice_Type WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new AdviceType(row.ID, row.Name));
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Advice_Type`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const adviceTypes = rows.map(row => new AdviceType(row.ID, row.Name));
      callback(null, adviceTypes);
    });
  }

  static update(id, name, callback) {
    db.run(`UPDATE Advice_Type SET Name = ? WHERE ID = ?`, [name, id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id, name });
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Advice_Type WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id });
    });
  }
}

export default AdviceType;
