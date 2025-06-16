import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class Order {
constructor(orderId, userId, orderCode, orderTime) {
  this.orderId = orderId;
  this.userId = userId;
  this.orderCode = orderCode;
  this.orderTime = new Date(orderTime).toISOString().split('T')[0]; // Convert to yyyy-mm-dd
}

save() {
  return new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO Orders (OrderID, UserID, Order_Code, Order_Time) VALUES (?, ?, ?, ?)`,
      [this.orderId, this.userId, this.orderCode, this.orderTime],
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

  static 
  getOrderById(orderId) {
    return new Promise((resolve, reject) => {
      db.get(
        `
SELECT 
  o.ID,
  o.Order_Time,
  o.Order_Code,
  c.name AS customer_name,
  c.phone AS customer_phone,
  c.customer_id AS customer_id,
  c.gender AS customer_gender,
  r.ReviewID as ReviewID,
  GROUP_CONCAT(s.diagnosisName, ' ||| ') AS diagnosisNames,
  a.Advice_Module_ID,
  am.name AS AdviceModuleName
FROM Orders o
JOIN Customer c ON o.UserID = c.customer_id
LEFT JOIN Review r ON o.OrderID = r.OrderID
LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
LEFT JOIN Advice a ON o.OrderID = a.OrderID
LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.id
WHERE o.orderId = ?
        `,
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

  static getOrdersByDate(date) {
    return new Promise((resolve, reject) => {
const startDate = date;
const endDate = date;
      console.log(startDate)
      console.log(endDate)
db.all(`
  SELECT 
    o.OrderID AS OrderID,
    c.name,
    c.phone,
    c.gender,
    o.Order_Time,
    r.ReviewID as ReviewID,
    GROUP_CONCAT(s.diagnosisName, ' ||| ') AS diagnosisNames,
    a.Advice_Module_ID,
    am.name AS AdviceModuleName
  FROM Orders o
  JOIN Customer c ON o.UserID = c.customer_id
  LEFT JOIN Review r ON o.OrderID = r.OrderID
  LEFT JOIN Review_Summary rs ON r.ReviewID = rs.ReviewID
  LEFT JOIN Summary s ON rs.SummaryID = s.summaryID
  LEFT JOIN Advice a ON o.OrderID = a.OrderID
  LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.id
  WHERE o.Order_Time BETWEEN ? AND ?
  GROUP BY o.ID, c.name, c.phone, c.gender, o.Order_Time, a.Advice_Module_ID, am.name
`, [startDate, endDate], (err, rows) => {
  if (err) {
    console.error('Error fetching orders:', err.message);
    reject(err);
  } else {
    // console.log('Fetched Orders:', rows); // 添加日志记录
    resolve(rows);
  }
});
    });
  }
}

export default Order;
