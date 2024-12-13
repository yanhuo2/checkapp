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
          a.ID AS Advice_ID,
          am.Name AS Advice_Module_Name,
          at.Name AS Advice_Type_Name,
          a.Advice_Text,
          a.Advice_User_ID,
          a.datetime,
          ct.Name AS Checkin_Type_Name,
          cg.Quantity,
          cu.Name AS Unit_Name,
          ci.Name AS Interval_Name,
          ct.ID AS Checkin_Type_ID,
          cu.ID AS Unit_ID,
          ci.ID AS Interval_ID
         FROM Customer c
         JOIN Orders o ON c.customer_id = o.UserID
         JOIN Advice a ON o.OrderID = a.OrderID
         JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
         JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
         JOIN Checkin_Goal cg ON a.ID = cg.Advice_ID
         JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
         JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
         JOIN Checkin_Interval ci ON cg.Interval_ID = ci.ID
         WHERE c.phone = ?`,
        [phone],
        (err, rows) => {
          if (err) {
            console.error('Error fetching checkin goal and advice ID:', err.message);
            reject(err);
          } else {
            const advicesMap = new Map();

            rows.forEach(row => {
              const { Advice_ID, Advice_Module_Name, Advice_Type_Name, Advice_Text, Advice_User_ID, datetime, Checkin_Type_Name, Quantity, Unit_Name, Interval_Name, Checkin_Type_ID, Unit_ID, Interval_ID } = row;

              if (!advicesMap.has(Advice_ID)) {
                advicesMap.set(Advice_ID, {
                  Advice_ID,
                  Advice_Module_Name,
                  Advice_Type_Name,
                  Advice_Text,
                  Advice_User_ID,
                  datetime,
                  Goals: []
                });
              }

              const advice = advicesMap.get(Advice_ID);
              advice.Goals.push({
                Checkin_Type_Name,
                Quantity,
                Unit_Name,
                Interval_Name,
                Checkin_Type_ID,
                Unit_ID,
                Interval_ID
              });
            });

            const advices = Array.from(advicesMap.values());

            resolve({
              customer_id: rows[0].customer_id,
              Customer_Phone: rows[0].Customer_Phone,
              Records: [],
              Advices: advices
            });
          }
        }
      );
    });
  }
}

export default Customer;
