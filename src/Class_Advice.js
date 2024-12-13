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

  static read(id, callback) {
    db.get(`SELECT * FROM Advice WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new Advice(row.ID, row.OrderID, row.Advice_Module_ID, row.Advice_Type_ID, row.Prompt_ID, row.Advice_Text, row.Assign_User_ID, row.Advice_User_ID));
    });
  }

  static readByOrderID(orderID, callback) {
    db.all(`SELECT * FROM Advice WHERE OrderID = ?`, [orderID], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const advices = rows.map(row => new Advice(row.ID, row.OrderID, row.Advice_Module_ID, row.Advice_Type_ID, row.Prompt_ID, row.Advice_Text, row.Assign_User_ID, row.Advice_User_ID));
      callback(null, advices);
    });
  }

  static readByAdviceId(adviceId, callback) {
    console.log(`Querying Advice with ID: ${adviceId}`);
    db.get(`SELECT * FROM Advice WHERE ID = ?`, [adviceId], (err, row) => {
      if (err) {
        console.error('Error querying Advice:', err);
        return callback(err);
      }
      console.log('Fetched Advice row:', row);
      if (!row) {
        console.error('No advice found for the given Advice ID.');
        return callback(null, null);
      }
      const advice = new Advice(row.ID, row.OrderID, row.Advice_Module_ID, row.Advice_Type_ID, row.Prompt_ID, row.Advice_Text, row.Assign_User_ID, row.Advice_User_ID);
      console.log('Created Advice object:', advice);
      callback(null, advice);
    });
  }
}

export default Advice;
