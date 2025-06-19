import express from 'express';
import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

const router = express.Router();

// 获取所有 Advice Module Advice Types
router.get('/', (req, res) => {
    db.all(`SELECT * FROM Advice_Module_Advice_Type`, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        const adviceModuleAdviceTypes = rows.map(row => ({
            id: row.Advice_Module_ID,
            adviceTypeId: row.Advice_Type_ID
        }));
        res.json(adviceModuleAdviceTypes);
    });
});

// 获取指定 Advice Module 的所有 Advice Type IDs
router.get('/:adviceModuleId', (req, res) => {
    const { adviceModuleId } = req.params;
    db.all(`SELECT Advice_Type_ID FROM Advice_Module_Advice_Type WHERE Advice_Module_ID = ?`, [adviceModuleId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        const adviceTypeIds = rows.map(row => row.Advice_Type_ID);
        res.json(adviceTypeIds);
    });
});

// 创建新的 Advice Module Advice Type
router.post('/', (req, res) => {
    const { adviceModuleId, adviceTypeId } = req.body;
    db.run(`INSERT INTO Advice_Module_Advice_Type (Advice_Module_ID, Advice_Type_ID) VALUES (?, ?)`, [adviceModuleId, adviceTypeId], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ id: adviceModuleId, adviceTypeId });
    });
});

// 获取单个 Advice Module Advice Type
router.get('/:adviceModuleId/:adviceTypeId', (req, res) => {
    const { adviceModuleId, adviceTypeId } = req.params;
    db.get(`SELECT * FROM Advice_Module_Advice_Type WHERE Advice_Module_ID = ? AND Advice_Type_ID = ?`, [adviceModuleId, adviceTypeId], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Advice Module Advice Type not found' });
        }
        res.json({
            id: row.Advice_Module_ID,
            adviceTypeId: row.Advice_Type_ID
        });
    });
});

// 更新 Advice Module Advice Type
router.put('/:adviceModuleId/:adviceTypeId', (req, res) => {
    const { adviceModuleId, adviceTypeId } = req.params;
    const { newAdviceTypeId } = req.body;
    db.run(`UPDATE Advice_Module_Advice_Type SET Advice_Type_ID = ? WHERE Advice_Module_ID = ? AND Advice_Type_ID = ?`, [newAdviceTypeId, adviceModuleId, adviceTypeId], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            id: adviceModuleId,
            adviceTypeId: newAdviceTypeId
        });
    });
});

// 删除 Advice Module Advice Type
router.delete('/:adviceModuleId/:adviceTypeId', (req, res) => {
    const { adviceModuleId, adviceTypeId } = req.params;
    db.run(`DELETE FROM Advice_Module_Advice_Type WHERE Advice_Module_ID = ? AND Advice_Type_ID = ?`, [adviceModuleId, adviceTypeId], function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            id: adviceModuleId,
            adviceTypeId: adviceTypeId
        });
    });
});

export default router;
