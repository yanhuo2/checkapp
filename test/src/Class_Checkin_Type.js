import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class CheckinType {
  constructor(id, name) {
    this.id = id;
    this.name = name;
  }

  static create(name, callback) {
    db.run(`INSERT INTO Checkin_Type (Name) VALUES (?)`, [name], function(err) {
      if (err) {
        console.error('Error creating Checkin Type:', err.message);
        return callback(err);
      }
      callback(null, { id: this.lastID, name });
    });
  }

  static read(id, callback) {
    db.get(`SELECT * FROM Checkin_Type WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        console.error('Error reading Checkin Type:', err.message);
        return callback(err);
      }
      if (!row) {
        console.error('No checkin type found for the given ID.');
        return callback(null, null);
      }
      const checkinType = new CheckinType(row.ID, row.Name);
      console.log('Created CheckinType object:', checkinType);
      callback(null, checkinType);
    });
  }

  static readAll(callback) {
    db.all(`SELECT * FROM Checkin_Type`, [], (err, rows) => {
      if (err) {
        console.error('Error reading all Checkin Types:', err.message);
        return callback(err);
      }
      const checkinTypes = rows.map(row => new CheckinType(row.ID, row.Name));
      callback(null, checkinTypes);
    });
  }

  static update(id, name, callback) {
    db.run(`UPDATE Checkin_Type SET Name = ? WHERE ID = ?`, [name, id], function(err) {
      if (err) {
        console.error('Error updating Checkin Type:', err.message);
        return callback(err);
      }
      callback(null, { id, name });
    });
  }

  static delete(id, callback) {
    db.run(`DELETE FROM Checkin_Type WHERE ID = ?`, [id], function(err) {
      if (err) {
        console.error('Error deleting Checkin Type:', err.message);
        return callback(err);
      }
      callback(null, { id });
    });
  }
}

export default CheckinType;
