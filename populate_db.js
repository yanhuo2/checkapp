const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

db.serialize(() => {
  const customers = [
    { customer_id: 'ID12345', name: '张伟', phone: '13800138000', gender: 'Male' },
    { customer_id: 'ID12346', name: '李娜', phone: '13900139000', gender: 'Female' },
    { customer_id: 'ID12347', name: '王强', phone: '13700137000', gender: 'Male' },
    { customer_id: 'ID12348', name: '赵敏', phone: '13600136000', gender: 'Female' },
    { customer_id: 'ID12349', name: '刘洋', phone: '13500135000', gender: 'Male' }
  ];

  customers.forEach(customer => {
    db.run(`INSERT INTO Customer (customer_id, name, phone, gender) VALUES (?, ?, ?, ?)`, [customer.customer_id, customer.name, customer.phone, customer.gender], function(err) {
      if (err) {
        return console.error(err.message);
      }
      console.log(`Inserted customer with ID: ${customer.customer_id}`);
    });
  });
});

db.close((err) => {
  if (err) {
    console.error(err.message);
  }
  console.log('Database connection closed.');
});
