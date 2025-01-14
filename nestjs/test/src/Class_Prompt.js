import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

class Prompt {
constructor(id, userId, adviceModuleId, adviceTypeId, prompt) {
    this.id = id;
    this.userId = userId;
    this.adviceModuleId = adviceModuleId;
    this.adviceTypeId = adviceTypeId;
    this.prompt = prompt;
}



static read(id, callback) {
    db.get(`SELECT * FROM Prompt WHERE ID = ?`, [id], (err, row) => {
      if (err) {
        return callback(err);
      }
      callback(null, new Prompt(row.ID, row.UserID, row.Advice_Module_ID, row.Advice_Type_ID, row.Prompt));
    });
}

static readAll(callback) {
    db.all(`SELECT * FROM Prompt`, [], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const prompts = rows.map(row => ({
        id: row.ID,
        userId: row.UserID,
        adviceModuleId: row.Advice_Module_ID,
        prompt: row.Prompt,
        adviceTypeId: row.Advice_Type_ID
      }));
      callback(null, prompts);
    });
}

static readByUserId(userId, callback) {
    db.all(`SELECT * FROM Prompt WHERE UserID = ?`, [userId], (err, rows) => {
      if (err) {
        return callback(err);
      }
      const prompts = rows.map(row => ({
        id: row.ID,
        userId: row.UserID,
        adviceModuleId: row.Advice_Module_ID,
        prompt: row.Prompt,
        adviceTypeId: row.Advice_Type_ID
      }));
      callback(null, prompts);
    });
}

static readByUserIdAndAdviceModuleId(userId, adviceModuleId, callback) {
    db.all(`SELECT * FROM Prompt WHERE UserID = ? AND Advice_Module_ID = ?`, [userId, adviceModuleId], (err, rows) => {
        if (err) {
            return callback(err);
        }
        const prompts = rows.map(row => ({
            id: row.ID,
            userId: row.UserID,
            adviceModuleId: row.Advice_Module_ID,
            prompt: row.Prompt,
            adviceTypeId: row.Advice_Type_ID
        }));
        callback(null, prompts);
    });
}

static update(id, userId, adviceModuleId, adviceTypeId, prompt, callback) {
    db.run(
        `UPDATE Prompt SET Prompt = ? WHERE UserID = ? AND Advice_Module_ID = ? AND Advice_Type_ID = ?`,
        [prompt, userId, adviceModuleId, adviceTypeId],
        function(err) {
            if (err) {
                return callback(err);
            }
            callback(null, { id, userId, adviceModuleId, adviceTypeId, prompt });
        }
    );
}

  static delete(id, callback) {
    db.run(`DELETE FROM Prompt WHERE ID = ?`, [id], function(err) {
      if (err) {
        return callback(err);
      }
      callback(null, { id });
    });
  }

  static create(userId, adviceModuleId, adviceTypeId, promptText, callback) {
    db.run(
      `INSERT INTO Prompt (UserID, Advice_Module_ID, Advice_Type_ID, Prompt) VALUES (?, ?, ?, ?)`,
      [userId, adviceModuleId, adviceTypeId, promptText],
      function(err) {
        if (err) {
          return callback(err);
        }
        callback(null, { id: this.lastID, userId, adviceModuleId, adviceTypeId, promptText });
      }
    );
  }
}

export default Prompt;
