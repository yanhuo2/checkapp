import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class User {
  constructor(id, name, phone, password, groupId, departmentId, sectionId, positionId, enable) {
    this.id = id;
    this.name = name;
    this.phone = phone;
    this.password = password;
    this.groupId = groupId;
    this.departmentId = departmentId;
    this.sectionId = sectionId;
    this.positionId = positionId;
    this.enable = enable;
  }

  static create(name, phone, password, groupId, departmentId, sectionId, positionId, enable) {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO User (Name, Phone, Password, GroupID, DepartmentID, SectionID, PositionID, Enable) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [name, phone, password, groupId, departmentId, sectionId, positionId, enable],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ id: this.lastID, name, phone, password, groupId, departmentId, sectionId, positionId, enable });
          }
        }
      );
    });
  }

  static readAllWithDetails() {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT u.ID, u.Name, u.Phone, u.Password, u.GroupID, u.DepartmentID, u.SectionID, u.PositionID, u.Enable,
               g.Name AS GroupName, d.Name AS DepartmentName, s.Name AS SectionName, p.Name AS PositionName
        FROM User u
        LEFT JOIN Groups g ON u.GroupID = g.ID
        LEFT JOIN Department d ON u.DepartmentID = d.ID
        LEFT JOIN Section s ON u.SectionID = s.ID
        LEFT JOIN Position p ON u.PositionID = p.ID
      `, [], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  static readAllWithFilters(enable, positionId) {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT u.ID, u.Name, u.Phone, u.Password, u.GroupID, u.DepartmentID, u.SectionID, u.PositionID, u.Enable,
               g.Name AS GroupName, d.Name AS DepartmentName, s.Name AS SectionName, p.Name AS PositionName
        FROM User u
        LEFT JOIN Groups g ON u.GroupID = g.ID
        LEFT JOIN Department d ON u.DepartmentID = d.ID
        LEFT JOIN Section s ON u.SectionID = s.ID
        LEFT JOIN Position p ON u.PositionID = p.ID
        WHERE 1=1
      `;
      const values = [];

      if (enable !== undefined) {
        query += ' AND u.Enable = ?';
        values.push(parseInt(enable, 10));
      }

      if (positionId !== undefined) {
        query += ' AND u.PositionID = ?';
        values.push(parseInt(positionId, 10));
      }

      db.all(query, values, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  static read(id) {
    return new Promise((resolve, reject) => {
      db.get(`SELECT * FROM User WHERE ID = ?`, [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

static update(id, name, phone, password, groupId, departmentId, sectionId, positionId, enable) {
  console.log("Update User")
  return new Promise((resolve, reject) => {
    const fields = [];
    const values = [];

    if (name !== undefined) {
      fields.push('Name = ?');
      values.push(name);
    }
    if (phone !== undefined) {
      fields.push('Phone = ?');
      values.push(phone);
    }
    if (password !== undefined) {
      fields.push('Password = ?');
      values.push(password);
    }
    if (groupId !== undefined) {
      fields.push('GroupID = ?');
      values.push(groupId);
    }
    if (departmentId !== undefined) {
      fields.push('DepartmentID = ?');
      values.push(departmentId);
    }
    if (sectionId !== undefined) {
      fields.push('SectionID = ?');
      values.push(sectionId);
    }
    if (positionId !== undefined) {
      fields.push('PositionID = ?');
      values.push(positionId);
    }
    if (enable !== undefined) {
      fields.push('Enable = ?');
      values.push(enable);
    }

    if (fields.length === 0) {
      return resolve({ id });
    }

const query = `UPDATE User SET ${fields.join(', ')} WHERE ID = ?`;
console.log(query);
console.log(values); // 记录完整的 values 数组
values.push(parseInt(id, 10)); // 确保 id 被转换为整数

db.run(query, values, function(err) {
  console.log(values); // 再次记录完整的 values 数组
  if (err) {
    reject(err);
  } else {
    resolve({ id, name, phone, password, groupId, departmentId, sectionId, positionId, enable });
  }
});
  });
}

  static delete(id) {
    return new Promise((resolve, reject) => {
      db.run(`DELETE FROM User WHERE ID = ?`, [id], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id });
        }
      });
    });
  }
}

export default User;
