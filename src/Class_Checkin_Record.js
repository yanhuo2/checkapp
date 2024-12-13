import sqlite3 from 'sqlite3';

class CheckinRecord {
  constructor() {
    this.db = new sqlite3.Database('my_app.sqlite');
  }

  // 创建一个新的签到记录
  create(phone, checkinTypeId, quantity, unitId) {
    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO Checkin_Record (phone, Checkin_Type_ID, Quantity, Unit_ID)
        VALUES (?, ?, ?, ?)
      `;
      this.db.run(query, [phone, checkinTypeId, quantity, unitId], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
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

  // 根据 phone 获取签到记录
  getByPhone(phone) {
    return new Promise((resolve, reject) => {
      const query = `SELECT * FROM Checkin_Record WHERE phone = ?`;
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
