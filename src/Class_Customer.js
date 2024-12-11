const sqlite3 = require('sqlite3').verbose();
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
}

module.exports = Customer;
