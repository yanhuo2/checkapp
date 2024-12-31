import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('./my_app.sqlite');

db.all(`SELECT * FROM Customer c JOIN Orders o ON c.customer_id = o.UserID JOIN Advice a ON o.OrderID = a.OrderID JOIN Advice_Module am ON a.Advice_Module_ID = am.ID JOIN Advice_Type at ON a.Advice_Type_ID = at.ID JOIN Checkin_Goal cg ON c.phone = cg.phone JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID JOIN Checkin_Interval ci ON cg.Interval_ID = ci.ID WHERE c.phone = '15268560292'`, (err, rows) => {
  if (err) {
    console.error(err);
  } else {
    console.log(JSON.stringify(rows, null, 2));
  }
  db.close();
});
