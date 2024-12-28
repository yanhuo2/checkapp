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
console.log('Inserting advice:', {
  OrderID: this.orderID,
  Advice_Module_ID: this.adviceModuleId,
  Advice_Type_ID: this.adviceTypeId,
  Prompt_ID: this.promptId,
  Advice_Text: this.adviceText,
  Assign_User_ID: this.assignUserId,
  Advice_User_ID: this.adviceUserId
});
db.get(`SELECT * FROM Advice WHERE OrderID = ?`, [this.orderID], (err, row) => {
  if (err) {
    console.error('Error checking for existing advice:', err.message);
    return callback(err);
  }
  if (row) {
    db.run(`DELETE FROM Advice WHERE OrderID = ?`, [this.orderID], (deleteErr) => {
      if (deleteErr) {
        console.error('Error deleting existing advice:', deleteErr.message);
        return callback(deleteErr);
      }
      db.run(
        `INSERT INTO Advice (OrderID, Advice_Module_ID, Advice_Type_ID, Prompt_ID, Advice_Text, Assign_User_ID, Advice_User_ID) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [this.orderID, this.adviceModuleId, this.adviceTypeId, this.promptId, this.adviceText, this.assignUserId, this.adviceUserId],
        function(err) {
          if (err) {
            console.error('Error inserting advice:', err.message);
            return callback(err);
          }
          callback(null, { id: this.lastID, ...this });
        }
      );
    });
  } else {
    db.run(
      `INSERT INTO Advice (OrderID, Advice_Module_ID, Advice_Type_ID, Prompt_ID, Advice_Text, Assign_User_ID, Advice_User_ID) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [this.orderID, this.adviceModuleId, this.adviceTypeId, this.promptId, this.adviceText, this.assignUserId, this.adviceUserId],
      function(err) {
        if (err) {
          console.error('Error inserting advice:', err.message);
          return callback(err);
        }
        callback(null, { id: this.lastID, ...this });
      }
    );
  }
});
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Advice WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, row ? new Advice(row.ID, row.OrderID, row.Advice_Module_ID, row.Advice_Type_ID, row.Prompt_ID, row.Advice_Text, row.Assign_User_ID, row.Advice_User_ID) : null);
    });
  }

  static getByAdviceUserID(adviceUserId) {
    return new Promise((resolve, reject) => {
      db.all(`
SELECT 
  a.OrderID,
  a.Advice_Module_ID,
  a.Prompt_ID,
  a.Advice_Text,
  a.Assign_User_ID,
  a.Advice_User_ID,
  c.name,
  c.phone,
  c.gender,
  o.Order_Time,
  am.name AS AdviceModuleName,
  GROUP_CONCAT(s.diagnosisName, ' ||| ') AS diagnosisNames
FROM Advice a
JOIN Orders o ON a.OrderID = o.ID
JOIN Customer c ON o.UserID = c.customer_id
LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.id
LEFT JOIN Review r ON o.ID = r.OrderID
LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
WHERE a.Advice_User_ID = ?
GROUP BY a.OrderID, a.Advice_Module_ID, a.Prompt_ID, a.Advice_Text, a.Assign_User_ID, a.Advice_User_ID, c.name, c.phone, c.gender, o.Order_Time, am.name
      `, [adviceUserId], (err, rows) => {
        if (err) {
          return reject(err);
        }
const uniqueAdvicesMap = new Map();
rows.forEach(row => {
  const key = `${row.OrderID}-${row.Advice_Module_ID}`;
  if (!uniqueAdvicesMap.has(key)) {
    uniqueAdvicesMap.set(key, {
      id: row.ID,
      orderID: row.OrderID,
      adviceModuleId: row.Advice_Module_ID,
      promptId: row.Prompt_ID,
      adviceText: row.Advice_Text,
      assignUserId: row.Assign_User_ID,
      adviceUserId: row.Advice_User_ID,
      name: row.name,
      phone: row.phone,
      gender: row.gender,
      orderTime: row.Order_Time,
      adviceModuleName: row.AdviceModuleName,
      diagnosisNames: row.diagnosisNames
    });
  }
});
const advices = Array.from(uniqueAdvicesMap.values());
        resolve(advices);
      });
    });
  }

  static readAll() {
    return new Promise((resolve, reject) => {
      db.all(`SELECT * FROM Advice`, [], (err, rows) => {
        if (err) {
          return reject(err);
        }
        const advices = rows.map(row => new Advice(row.ID, row.OrderID, row.Advice_Module_ID, row.Advice_Type_ID, row.Prompt_ID, row.Advice_Text, row.Assign_User_ID, row.Advice_User_ID));
        resolve(advices);
      });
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
