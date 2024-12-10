const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

db.serialize(() => {
  // 插入 admin 用户
  const insertAdminUser = `
    INSERT INTO User (Name, Phone, Password)
    VALUES ('admin', 'admin', 'admin')
  `;
  db.run(insertAdminUser, function(err) {
    if (err) {
      console.error(err.message);
    } else {
      console.log('Admin user inserted successfully with ID:', this.lastID);
    }
  });
});

db.close((err) => {
  if (err) {
    console.error(err.message);
  }
  console.log('Database operation completed successfully.');
});
