const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('my_app.sqlite');

const app = express();
app.use(bodyParser.json());
app.use(express.static('static')); // 确保提供 static 目录中的静态文件服务

// 根路径路由
app.get('/', (req, res) => {
    res.send('Server is running');
});

// 提供 setup.html 文件的路由
app.get('/setup', (req, res) => {
    res.sendFile(__dirname + '/public/setup.html');
});

// 创建 API 路由
app.get('/api/:section', (req, res) => {
    const section = req.params.section;
    const tableName = getTableName(section);
    if (!tableName) return res.status(404).send('Invalid section');

    db.all(`SELECT * FROM ${tableName}`, [], (err, rows) => {
        if (err) {
            console.error(err.message);
            res.status(500).send(err.message);
        } else {
            res.json(rows);
        }
    });
});

app.post('/api/:section', (req, res) => {
    const section = req.params.section;
    const tableName = getTableName(section);
    if (!tableName) return res.status(404).send('Invalid section');

    const { name } = req.body;
    db.run(`INSERT INTO ${tableName} (Name) VALUES (?)`, [name], function(err) {
        if (err) {
            console.error(err.message);
            res.status(500).send(err.message);
        } else {
            res.json({ id: this.lastID, name });
        }
    });
});

app.put('/api/:section/:id', (req, res) => {
    const section = req.params.section;
    const tableName = getTableName(section);
    if (!tableName) return res.status(404).send('Invalid section');

    const id = req.params.id;
    const { name } = req.body;
    db.run(`UPDATE ${tableName} SET Name = ? WHERE ID = ?`, [name, id], function(err) {
        if (err) {
            console.error(err.message);
            res.status(500).send(err.message);
        } else {
            res.json({ id: id, name });
        }
    });
});

app.delete('/api/:section/:id', (req, res) => {
    const section = req.params.section;
    const tableName = getTableName(section);
    if (!tableName) return res.status(404).send('Invalid section');

    const id = req.params.id;
    db.run(`DELETE FROM ${tableName} WHERE ID = ?`, [id], function(err) {
        if (err) {
            console.error(err.message);
            res.status(500).send(err.message);
        } else {
            res.json({ message: 'Record deleted successfully' });
        }
    });
});

function getTableName(section) {
    switch (section) {
        case 'checkin-type':
            return 'Checkin_Type';
        case 'checkin-unit':
            return 'Checkin_Unit';
        case 'checkin-interval':
            return 'Checkin_Interval';
        default:
            return null;
    }
}

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
