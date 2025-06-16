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

  static createAdviceType(adviseModuleId, adviseTypeId, callback) {
    db.run(`INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID) VALUES (?, ?)`, [adviseModuleId, adviseTypeId], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { adviseModuleId, adviseTypeId });
    });
  }

  static readAdviceTypes(id, callback) {
    db.all(`SELECT Advice_Type_ID FROM Advice_Module_Advice_Type WHERE Advice_Module_ID = ?`, [id], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const adviceTypeIds = rows.map(row => row.Advice_Type_ID);
      callback(null, adviceTypeIds);
    });
  }

  static updateAdviceTypes(adviseModuleId, adviseTypeIds, callback) {
    db.serialize(() => {
      db.run(`DELETE FROM Advice_Module_Advice_Type WHERE Advice_Module_ID = ?`, [adviseModuleId]);
      adviseTypeIds.forEach(adviseTypeId => {
        db.run(`INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID) VALUES (?, ?)`, [adviseModuleId, adviseTypeId]);
      });
      callback(null, { adviseModuleId, adviseTypeIds });
    });
  }

  static deleteAdviceType(adviseModuleId, adviseTypeId, callback) {
    db.run(`DELETE FROM Advice_Module_Advice_Type WHERE Advice_Module_ID = ? AND Advice_Type_ID = ?`, [adviseModuleId, adviseTypeId], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { adviseModuleId, adviseTypeId });
    });
  }
}

export default AdviceModule;
