import sqlite3 from 'sqlite3';

class CheckinRecord {
  constructor() {
    this.db = new sqlite3.Database('my_app.sqlite');
  }

  // 创建一个新的签到记录
  create(phone, checkinTypeId, quantity, unitId, date) {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO Checkin_Record (phone, Checkin_Type_ID, Quantity, Unit_ID, Completion_Time)
        VALUES (?, ?, ?, ?, ?)
      `;
      this.db.run(query, [phone, checkinTypeId, quantity, unitId, date], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      });
    });
  }

  // 查询是否存在具有相同字段的记录
  findRecordByFields(phone, checkinTypeId, unitId, date) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT id FROM Checkin_Record 
        WHERE phone = ? AND Checkin_Type_ID = ? AND Unit_ID = ? AND Completion_Time = ?
      `;

      this.db.get(query, [phone, checkinTypeId, unitId, date], (err, row) => {
        if (err) {
          reject(err);
        } else {
          const result = row ? row.ID : null;
          resolve(result);
        }
      });
    });
  }

  // 更新签到记录的 quantity
  updateQuantity(id, quantity) {
    return new Promise((resolve, reject) => {
      const query = `
        UPDATE Checkin_Record 
        SET Quantity = ?
        WHERE id = ?
      `;
      this.db.run(query, [quantity, id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes);
        }
      });
    });
  }

  // 获取所有签到记录
  getAll() {
    return new Promise((resolve, reject) => {
      const query = `SELECT * FROM Checkin_Record`;
      this.db.all(query, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // 根据 phone 获取签到记录，并包含 Checkin_Type_Name 和 Unit_Name
  getByPhone(phone) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT 
          cr.id,
          cr.phone,
          cr.Checkin_Type_ID,
          ct.Name AS Checkin_Type_Name,
          cr.Quantity,
          cr.Unit_ID,
          cu.Name AS Unit_Name,
          cr.Completion_Time
        FROM 
          Checkin_Record cr
        JOIN 
          Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
        JOIN 
          Checkin_Unit cu ON cr.Unit_ID = cu.ID
        WHERE 
          cr.phone = ?
        ORDER BY
          cr.Completion_Time ASC
      `;
      this.db.all(query, [phone], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  // 更新签到记录
  update(phone, checkinTypeId, quantity, unitId) {
    return new Promise((resolve, reject) => {
      const query = `
        UPDATE Checkin_Record 
        SET Checkin_Type_ID = ?, Quantity = ?, Unit_ID = ?
        WHERE phone = ?
      `;
      this.db.run(query, [checkinTypeId, quantity, unitId, phone], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes);
        }
      });
    });
  }

  // 删除签到记录
  delete(phone) {
    return new Promise((resolve, reject) => {
      const query = `DELETE FROM Checkin_Record WHERE phone = ?`;
      this.db.run(query, [phone], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.changes);
        }
      });
    });
  }

  // 关闭数据库连接
  close() {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
}

export default CheckinRecord;
