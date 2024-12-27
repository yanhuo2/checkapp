import express from 'express';
import bodyParser from 'body-parser';
import sqlite3 from 'sqlite3';

const db = new sqlite3.Database('my_app.sqlite');

const app = express();
app.use(bodyParser.json());

// 添加日志中间件来确认静态文件请求
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// 确保提供 public 目录中的静态文件服务
app.use('/public', express.static('public'));

// 确保提供 static 目录中的静态文件服务
app.use('/static', express.static('static'));

// 提供 node_modules 目录中的静态文件服务
app.use('/node_modules', express.static('node_modules'));

// 根路径路由
app.get('/', (req, res) => {
    res.send('Server is running');
});

// 提供 setup.html 文件的路由
app.get('/setup', (req, res) => {
    res.sendFile(new URL('./public/setup.html', import.meta.url).pathname);
});

// 提供 OrderList.html 文件的路由
app.get('/OrderList', (req, res) => {
    res.sendFile(new URL('./public/OrderList.html', import.meta.url).pathname);
});

// 引入并使用路由文件
import checkinTypeRouter from './src/Router/checkin_type_router.js';
import checkinUnitRouter from './src/Router/checkin_unit_router.js';
import checkinIntervalRouter from './src/Router/checkin_interval_router.js';
import checkinRouter from './src/Router/checkin_router.js';
import checkinDataRouter from './src/Router/checkin_data_router.js';
import checkinRecordRouter from './src/Router/checkin_record_router.js'; // 引入 checkin_record_router
import wechatMotionRouter from './src/Router/wechat_motion_router.js'; // 引入 wechat_motion_router
app.use('/api/checkin-type', checkinTypeRouter);
app.use('/api/checkin-unit', checkinUnitRouter);
app.use('/api/checkin-interval', checkinIntervalRouter);
app.use('/api', checkinDataRouter);
app.use('/', checkinRouter);
app.use('/', checkinRecordRouter); // 使用 checkin_record_router
app.use('/api', wechatMotionRouter); // 使用 wechat_motion_router
// 全局错误处理中间件
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).send(err.message);
});

// 启动服务器
const PORT = process.env.PORT || 56009;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
