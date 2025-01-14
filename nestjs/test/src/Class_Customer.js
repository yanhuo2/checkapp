import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class Customer {
  constructor(customer_id, name, phone, gender) {
    this.customer_id = customer_id;
    this.name = name;
    this.phone = phone;
    this.gender = gender;
  }

  save() {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO Customer (customer_id, name, phone, gender) VALUES (?, ?, ?, ?)`,
        [this.customer_id, this.name, this.phone, this.gender],
        function(err) {
          if (err) {
            console.error('Error inserting customer:', err.message);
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
        `UPDATE Customer SET name = ?, phone = ?, gender = ? WHERE customer_id = ?`,
        [this.name, this.phone, this.gender, this.customer_id],
        function(err) {
          if (err) {
            console.error('Error updating customer:', err.message);
            reject(err);
          } else {
            resolve(this.changes);
          }
        }
      );
    });
  }

  static getCustomerByCustomerId(customer_id) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT * FROM Customer WHERE customer_id = ?`,
        [customer_id],
        (err, row) => {
          if (err) {
            console.error('Error fetching customer:', err.message);
            reject(err);
          } else {
            resolve(row);
          }
        }
      );
    });
  }

  static getCheckinGoalAndAdviceIdByPhone(phone) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT 
          c.customer_id,
          c.phone AS Customer_Phone,
          am.Name AS Advice_Module_Name,
          at.Name AS Advice_Type_Name,
          a.Advice_Text,
          a.Advice_User_ID,
          a.datetime,

          ct.Name AS Checkin_Type_Name,
          ct.ID AS Checkin_Type_ID
         FROM Customer c
         JOIN Orders o ON c.customer_id = o.UserID
         JOIN Advice a ON o.OrderID = a.OrderID
         JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
         JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
         JOIN Checkin_Type ct ON a.Advice_Type_ID = ct.ID
         WHERE c.phone = ?`,
        [phone],
        (err, rows) => {
          if (err) {
            console.error('Error fetching checkin goal and advice ID:', err.message);
            reject(err);
          } else {
            const advicesMap = new Map();

rows.forEach(row => {
  const { Advice_Module_Name, Advice_Type_Name, Advice_Text, Advice_User_ID, datetime, Checkin_Type_Name, Checkin_Type_ID } = row;

  if (!advicesMap.has(Advice_Text)) {
    advicesMap.set(Advice_Text, {
      Advice_Module_Name,
      Advice_Type_Name,
      Advice_Text,
      Advice_User_ID,
      datetime
    });
  }
});

            const advices = Array.from(advicesMap.values());

            db.all(
              `SELECT 
                cg.Quantity,
                cu.Name AS Unit_Name,
                ci.Name AS Interval_Name,
                ct.Name AS Checkin_Type_Name,
                ct.ID AS Checkin_Type_ID,
                cu.ID AS Unit_ID,
                ci.ID AS Interval_ID
               FROM Checkin_Goal cg
               JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
               JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
               JOIN Checkin_Interval ci ON cg.Interval_ID = ci.ID
               WHERE cg.phone = ?`,
              [phone],
              (err, goalRows) => {
                if (err) {
                  console.error('Error fetching goals:', err.message);
                  reject(err);
                } else {
                  const goals = goalRows.map(row => ({
                    Checkin_Type_Name: row.Checkin_Type_Name, // Correctly map to Name
                    Quantity: row.Quantity,
                    Unit_Name: row.Unit_Name,
                    Interval_Name: row.Interval_Name,
                    Checkin_Type_ID: row.Checkin_Type_ID,
                    Unit_ID: row.Unit_ID,
                    Interval_ID: row.Interval_ID
                  }));

                  resolve({
                    customer_id: rows[0].customer_id,
                    Customer_Phone: rows[0].Customer_Phone,
                    Records: [],
                    Advices: advices,
                    Goals: goals
                  });
                }
              }
            );
          }
        }
      );
    });
  }
}

export default Customer;
