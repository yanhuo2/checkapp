const mysql = require('mysql2');

// 数据库连接配置
const config = {
  host: '210.12.11.251',
  port: 58033,
  user: 'root',
  password: 'G3nt00567@',
  database: 'check_in_app_beta_b'
};

console.log('测试数据库连接...');
console.log('连接配置:', {
  host: config.host,
  port: config.port,
  user: config.user,
  database: config.database
});

// 创建连接
const connection = mysql.createConnection(config);

// 测试连接
connection.connect((err) => {
  if (err) {
    console.error('连接失败:', err.message);
    process.exit(1);
  }
  console.log('连接成功!');
  
  // 测试查询
  connection.query('SELECT 1 as test', (err, results) => {
    if (err) {
      console.error('查询失败:', err.message);
    } else {
      console.log('查询成功:', results);
    }
    connection.end();
  });
});
