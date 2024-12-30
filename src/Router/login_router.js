import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import express from 'express';
import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');
const router = express.Router();

// 登录路由
router.get('/login', (req, res) => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    res.sendFile(resolve(__dirname, '../../public/login.html'));
});

// 处理登录请求
router.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    console.log(`Received login request for username: ${username}, password: ${password}`); // Debugging line
    db.get('SELECT * FROM User WHERE Username = ? AND Password = ?', [username, password], (err, user) => {
        if (err) {
            console.error('Database query error:', err.message); // Debugging line
            return res.status(500).send('Internal Server Error');
        }
        if (!user) {
            console.log('No user found with the provided credentials'); // Debugging line
            return res.status(401).send('Invalid username or password');
        }
        console.log('User found:', user); // Debugging line

        // 设置会话信息
        req.session.userId = user.ID;
        req.session.positionId = user.PositionID;

        let redirectUrl;
        switch (user.PositionID) {
            case 1:
                redirectUrl = '/setup';
                break;
            case 2:
                redirectUrl = `/Users/${user.ID}`;
                break;
            case 3:
                redirectUrl = '/OrderList';
                break;
            default:
                redirectUrl = '/';
        }
        res.json({ redirect: redirectUrl });
    });
});

// 处理退出请求
router.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Session destruction error:', err.message);
            return res.status(500).send('Internal Server Error');
        }
        res.json({ redirect: '/login' });
    });
});

export default router;
