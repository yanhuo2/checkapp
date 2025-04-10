-- 添加余干县人民医院的体软系统数据源记录
INSERT INTO Hospital_System_Api (
  hospital_id,  -- 余干县人民医院ID
  system_id,    -- 体软系统ID
  tag,          -- 唯一标识
  name,         -- 显示名称
  api_tenant_id,-- 租户ID
  api_tenant_url,-- API URL
  is_enable     -- 是否启用
)
VALUES (
  1,            -- 余干县人民医院ID=1
  3,            -- 体软系统ID=3
  'ygxrmyy',    -- 余干县人民医院标识
  '余干县人民医院（体软）', 
  '3A0F6E2A-BF07-45F8-F228-776103260605', -- 从现有记录中获取
  'https://wx-agent.medicheck.com.cn/ygxrmyy', 
  1             -- 启用
);

-- 显示结果
SELECT * FROM Hospital_System_Api WHERE tag = 'ygxrmyy'; 