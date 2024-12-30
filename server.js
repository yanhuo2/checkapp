import express from 'express';
import bodyParser from 'body-parser';
import sqlite3 from 'sqlite3';
// 使用 path.resolve() 获取绝对路径
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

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
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);

    res.sendFile(resolve(__dirname, './public/setup.html'));
});

// 提供 OrderList.html 文件的路由
app.get('/OrderList', (req, res) => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);

    res.sendFile(resolve(__dirname, './public/OrderList.html'));
});

// 提供 Users.html 文件的路由
app.get('/Users', (req, res) => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);

    res.sendFile(resolve(__dirname, './public/Users.html'));
});

// 提供 Prompt.html 文件的路由
app.get('/Prompt', (req, res) => {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);

    res.sendFile(resolve(__dirname, './public/Prompt.html'));
});

// 引入并使用路由文件
import checkinTypeRouter from './src/Router/checkin_type_router.js';
import orderRouter from './src/Router/order_router.js';
import checkinUnitRouter from './src/Router/checkin_unit_router.js';
import checkinIntervalRouter from './src/Router/checkin_interval_router.js';
import checkinRouter from './src/Router/checkin_router.js';
import checkinDataRouter from './src/Router/checkin_data_router.js';
import checkinRecordRouter from './src/Router/checkin_record_router.js'; // 引入 checkin_record_router
import wechatMotionRouter from './src/Router/wechat_motion_router.js'; // 引入 wechat_motion_router
import adviceModuleRouter from './src/Router/advice_module_router.js'; // 引入 advice_module_router
import adviceTypeRouter from './src/Router/advice_type_router.js'; // 引入 advice_type_router
import groupsRouter from './src/Router/groups_router.js'; // 引入 groups_router
import DepartmentRouter from './src/Router/department_router.js'; // 引入 department_router
import CampusRouter from './src/Router/campus_router.js'; // 引入 campus_router
// import SectionRouter from './src/Router/section_router.js'; // 引入 section_router
import PositionRouter from './src/Router/position_router.js'; // 引入 position_router
import userRouter from './src/Router/user_router.js'; // 引入 user_router
import adviceRouter from './src/Router/advice_router.js';
import adviceModuleAdviceTypeRouter from './src/Router/advice_module_advice_type_router.js'; // 引入 advice_module_advice_type_router
import checkinGoalRouter from './src/Router/checkin_goal_router.js'; // 引入 checkin_goal_router
import promptRouter from './src/Router/prompt_router.js'; // 引入 prompt_router

app.use('/api/checkin-type', checkinTypeRouter);
app.use('/api/orders', orderRouter);
app.use('/api/checkin-unit', checkinUnitRouter);
app.use('/api/checkin-interval', checkinIntervalRouter);
app.use('/api', checkinDataRouter);
app.use('/', checkinRouter);
app.use('/', checkinRecordRouter); // 使用 checkin_record_router
app.use('/api', wechatMotionRouter); // 使用 wechat_motion_router
app.use('/api/advice-module', adviceModuleRouter); // 使用 advice_module_router
app.use('/api/advice-type', adviceTypeRouter); // 使用 advice_type_router
app.use('/api/advice', adviceRouter);
app.use('/api/checkin-goal', checkinGoalRouter); // 使用 checkin_goal_router
app.use('/api/prompts', promptRouter); // 使用 prompt_router
app.get('/AdviceEdit/:OrderID', (req, res) => {

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    // res.sendFile(new URL('./public/AdviceEdit.html', import.meta.url).pathname);
    res.sendFile(resolve(__dirname, './public/AdviceEdit.html'));
});
app.use('/api/advice-module-advice-type', adviceModuleAdviceTypeRouter); // 使用 advice_module_advice_type_router
app.use('/api/groups', groupsRouter); // 使用 groups_router
app.use('/api/department', DepartmentRouter); // 使用 department_router
app.use('/api/campus', CampusRouter); // 使用 campus_router
// app.use('/api/section', SectionRouter); // 使用 section_router
app.use('/api/position', PositionRouter); // 使用 position_router
app.use('/api/users', userRouter); // 使用 user_router
app.get('/Users/:id', (req, res) => {
    res.redirect(`/api/users/${req.params.id}`);
});

// 全局错误处理中间件
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).send(err.message);
});

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
