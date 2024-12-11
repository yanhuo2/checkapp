const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

class Order {
  constructor(orderId, userId, orderCode, orderTime) {
    this.orderId = orderId;
    this.userId = userId;
    this.orderCode = orderCode;
    this.orderTime = orderTime;
  }

  save() {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO Orders (ID, OrderID, UserID, Order_Code, Order_Time) VALUES (?, ?, ?, ?, ?)`,
        [this.orderId, this.orderId, this.userId, this.orderCode, this.orderTime],
        function(err) {
          if (err) {
            console.error('Error inserting order:', err.message);
            reject(err);
          } else {
            resolve(this.lastID);
          }
        }
      );
    });
  }

  update() {
    return new Promise((resolve, reject) => {
      db.run(
        `UPDATE Orders SET UserID = ?, Order_Code = ?, Order_Time = ? WHERE ID = ?`,
        [this.userId, this.orderCode, this.orderTime, this.orderId],
        function(err) {
          if (err) {
            console.error('Error updating order:', err.message);
            reject(err);
          } else {
            resolve(this.changes);
          }
        }
      );
    });
  }

  static getOrderById(orderId) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM Orders WHERE ID = ?`,
        [orderId],
        (err, row) => {
          if (err) {
            console.error('Error fetching order:', err.message);
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }
}

module.exports = Order;
