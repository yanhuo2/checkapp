// 引入并使用路由文件
import express from 'express';
import bodyParser from 'body-parser';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import path from 'path';
import session from 'express-session';
import loginRouter from './src/Router/login_router.js';
import checkinTypeRouter from './src/Router/checkin_type_router.js';
import orderRouter from './src/Router/order_router.js';
import checkinUnitRouter from './src/Router/checkin_unit_router.js';
import checkinIntervalRouter from './src/Router/checkin_interval_router.js';
import checkinRouter from './src/Router/checkin_router.js';
import checkinDataRouter from './src/Router/checkin_data_router.js';
import checkinRecordRouter from './src/Router/checkin_record_router.js'; // 引入 checkin_record_router
import wechatMotionRouter from './src/Router/wechat_motion_router.js'; // 引入 wechat_motion_router
import wechatSessionRouter from './src/Router/wechat_session_router.js'; // 引入 wechat_session_router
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
import statisticsRouter from './src/Router/statistics_router.js'; // 引入 statistics_router

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new sqlite3.Database('my_app.sqlite');

import cron from 'node-cron';
import { FetchAllCustomerDetail } from './src/Crontab_FetchCustomerDetail.js';

const app = express();
app.set('view engine', 'ejs'); // 设置 EJS 作为模板引擎

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 配置 express-session
app.use(session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // 设置为 true 如果使用 HTTPS
}));

// 定义 isAuthenticated 函数
function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        return next();
    }
    res.redirect('/login');
}

// 定义 isAllowedToSetup 函数
function isAllowedToSetup(req, res, next) {
    if (req.session.positionId === 1) {
        return next();
    }
    res.status(403).send('Forbidden');
}

// 使用静态文件服务
app.use(express.static(path.resolve(__dirname, 'public')));
app.set('views', path.join(__dirname, 'views'));
app.use('/static/css', express.static(path.resolve(__dirname, 'static/css')));
app.use('/static/js', express.static(path.resolve(__dirname, 'static/js')));
app.use('/public/css', express.static(path.resolve(__dirname, 'public/css')));
app.use('/public/js', express.static(path.resolve(__dirname, 'public/js')));
app.use('/public/common', express.static(path.resolve(__dirname, 'public/common')));

// 使用路由文件
app.use('/', loginRouter);
app.use('/',checkinRecordRouter);
app.use('/api/checkin-type', checkinTypeRouter);
app.use('/api/orders', orderRouter);
app.use('/api/checkin-unit', checkinUnitRouter);
app.use('/api/checkin-interval', checkinIntervalRouter);
app.use('/api', checkinDataRouter);
app.use('/api', wechatMotionRouter); // 使用 wechat_motion_router
app.use('/api', wechatSessionRouter); // 使用 wechat_session_router
app.use('/api/advice-module', adviceModuleRouter); // 使用 advice_module_router
app.use('/api/advice-type', adviceTypeRouter); // 使用 advice_type_router
app.use('/api/advice', adviceRouter);
app.use('/api/checkin-goal', checkinGoalRouter); // 使用 checkin_goal_router
app.use('/api/prompts', promptRouter); // 使用 prompt_router
app.use('/api/advice-module-advice-type', adviceModuleAdviceTypeRouter); // 使用 advice_module_advice_type_router
app.use('/api/groups', groupsRouter); // 使用 groups_router
app.use('/api/department', DepartmentRouter); // 使用 department_router
app.use('/api/campus', CampusRouter); // 使用 campus_router
// app.use('/api/section', SectionRouter); // 使用 section_router
app.use('/api/position', PositionRouter); // 使用 position_router
app.use('/api/users', userRouter); // 使用 user_router
app.use('/api/statistics', statisticsRouter); // 使用 statistics_router

app.get('/setup', isAuthenticated, isAllowedToSetup, (req, res) => {
    res.render('setup', { req });
});

app.get('/OrderList', isAuthenticated, (req, res) => {
    res.render('OrderList', { req });
});

app.get('/Users', isAuthenticated, (req, res) => {
    res.render('Users', { req });
});

app.get('/Users/:id', isAuthenticated, (req, res) => {
    res.redirect(`/api/users/${req.params.id}`);
});

app.get('/Prompt', isAuthenticated, (req, res) => {
    res.render('Prompt', { req });
});

app.get('/AdviceList', isAuthenticated, (req, res) => {
    res.render('AdviceList', { req });
});

app.get('/AdviceEdit/:OrderID', isAuthenticated, (req, res) => {
    res.render('AdviceEdit', { OrderID: req.params.OrderID, req });
});

// 添加统计页面路由
app.get('/Statistics', isAuthenticated, (req, res) => {
    res.render('Statistics', { req });
});

// 保护所有路由，确保用户已登录（除了 /api 路由）
// app.use(isAuthenticated);

// 全局错误处理中间件
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).send(err.message);
});

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);

    // 设置定时任务，每天晚上10点执行
    cron.schedule('0 22 * * *', async () => {
        try {
            console.log("Time to run contrab");
            await FetchAllCustomerDetail();
            console.log('FetchAllCustomerDetail executed successfully at', new Date().toISOString());
        } catch (error) {
            console.error('Error executing FetchAllCustomerDetail:', error);
        }
    });
});
