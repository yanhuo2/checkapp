import express from 'express';
import sqlite3 from 'sqlite3';

const router = express.Router();
const db = new sqlite3.Database('my_app.sqlite');

// Create a new advice
router.post('/', (req, res) => {
  const { orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId } = req.body;
  db.run(
    `INSERT INTO Advice (OrderID, Advice_Module_ID, Advice_Type_ID, Prompt_ID, Advice_Text, Assign_User_ID, Advice_User_ID) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id: this.lastID, orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId });
    }
  );
});

// Get all advices
router.get('/', (req, res) => {
  db.all(`SELECT * FROM Advice`, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Get a single advice by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get(`SELECT * FROM Advice WHERE ID = ?`, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Advice not found' });
    }
    res.json(row);
  });
});

// Update an advice by ID
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId } = req.body;
  db.run(
    `UPDATE Advice SET OrderID = ?, Advice_Module_ID = ?, Advice_Type_ID = ?, Prompt_ID = ?, Advice_Text = ?, Assign_User_ID = ?, Advice_User_ID = ? WHERE ID = ?`,
    [orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ id, orderID, adviceModuleId, adviceTypeId, promptId, adviceText, assignUserId, adviceUserId });
    }
  );
});

// Delete an advice by ID
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM Advice WHERE ID = ?`, [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Advice deleted' });
  });
});

export default router;
