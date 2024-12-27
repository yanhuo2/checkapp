import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class Advice {
  constructor(id, orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId) {
    this.id = id;
    this.orderID = orderID;
    this.adviceModuleId = adviceModuleId;
    this.adviceTypeId = adviceTypeId;
    this.promptId = promptId;
    this.adviceText = adviceText;
    this.assignUserId = assignUserId;
    this.adviceUserId = adviceUserId;
  }

  save(callback) {
    db.run(
      `INSERT INTO Advice (OrderID, Advice_Module_ID, Advice_Type_ID, Prompt_ID, Advice_Text, Assign_User_ID, Advice_User_ID) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [this.orderID, this.adviceModuleId, this.adviceTypeId, this.promptId, this.adviceText, this.assignUserId, this.adviceUserId],
      function(err) {
        if (err) {
          return callback(err);
        }
        callback(null, { id: this.lastID, ...this });
      }
    );
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Advice WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, row ? new Advice(row.ID, row.OrderID, row.Advice_Module_ID, row.Advice_Type_ID, row.Prompt_ID, row.Advice_Text, row.Assign_User_ID, row.Advice_User_ID) : null);
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Advice`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const advices = rows.map(row => new Advice(row.ID, row.OrderID, row.Advice_Module_ID, row.Advice_Type_ID, row.Prompt_ID, row.Advice_Text, row.Assign_User_ID, row.Advice_User_ID));
      callback(null, advices);
    });
  }

  static update(id, orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId, callback) {
    db.run(
      `UPDATE Advice SET OrderID = ?, Advice_Module_ID = ?, Advice_Type_ID = ?, Prompt_ID = ?, Advice_Text = ?, Assign_User_ID = ?, Advice_User_ID = ? WHERE ID = ?`,
      [orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId, id],
      function(err) {
        if (err) {
          return callback(err);
        }
        callback(null, { id, orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId });
      }
    );
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Advice WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null);
    });
  }
}

export default Advice;
