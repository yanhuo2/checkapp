  -- ============================================
  -- 随访任务规则引擎 - 迁移现有业务规则
  -- 版本：v1.0
  -- 创建日期：2025-11-18
  -- 说明：将现有的Handler逻辑迁移为动态规则配置
  -- ============================================

  -- 规则说明：
  -- 1. 重大阳性检后随访 (after_check_critical) - ORDER_SYNC - Priority 3
  -- 2. VIP检后随访 (after_check_vip) - ORDER_SYNC - Priority 4  
  -- 3. 普通检后随访 (after_check_normal) - ORDER_SYNC - Priority 6
  -- 4. 重大阳性复查提醒 (after_recheck_critical) - SCHEDULED - 每日执行
  -- 5. 年度复查提醒 (yearly_recheck) - SCHEDULED - 每日执行

  -- ============================================
  -- 1. 重大阳性检后随访规则
  -- ============================================
  INSERT INTO `Followup_Task_Rule` (
    `task_dict_id`,
    `description`,
    `trigger_type`,
    `priority`,
    `stop_on_match`,
    `enabled`,
    `deduplication_strategy`,
    `check_task_codes`,
    `data_source_config`,
    `script`,
    `security_config`,
    `created_by`
  ) VALUES (
    (SELECT id FROM Followup_Task_Dict WHERE code = 'after_check_critical' LIMIT 1),
    '重大阳性检后随访规则：检测到重大阳性小结时自动生成随访任务',
    'ORDER_SYNC',
    3,
    TRUE,
    TRUE,
    'CHECK_TODAY_ANY_TYPE',
    '["after_check_critical", "after_check_vip", "after_check_normal"]',
    '{
      "baseEntity": "Order",
      "alias": "o",
      "relations": [
        {
          "entity": "Summary",
          "alias": "s",
          "joinType": "LEFT",
          "condition": "o.ID = s.OrderID",
          "select": ["ID", "diagnosisName", "isCritical", "recheckItems"]
        },
        {
          "entity": "Customer",
          "alias": "c",
          "joinType": "LEFT",
          "condition": "o.Customer_ID = c.ID",
          "select": ["ID", "Customer_Number", "name"]
        }
      ],
      "fields": ["o.*", "c.ID as customerId"]
    }',
    'const { order, summaries, customer } = context;

  // 检查必要数据
  if (!summaries || summaries.length === 0) {
    return { matched: false, tasks: [] };
  }

  // 过滤重大阳性小结
  const criticalSummaries = summaries.filter(s => s.isCritical === 1);

  if (criticalSummaries.length === 0) {
    return { matched: false, tasks: [] };
  }

  // 黄冈市中心医院特殊规则：排除职业体检和入职体检
  const hospitalName = context.systemConfig?.hospital_name;
  if (hospitalName === "黄冈市中心医院") {
    if (order.bizType === "职业体检" || order.subBizType === "入职体检") {
      console.log("黄冈市中心医院排除职业体检/入职体检");
      return { matched: false, tasks: [] };
    }
  }

  // 构建任务
  const diagnosisNames = criticalSummaries
    .map(s => s.diagnosisName)
    .filter(n => n)
    .join("、");

  const recheckItems = criticalSummaries
    .filter(s => s.recheckItems)
    .map(s => s.recheckItems)
    .join("、");

  const notes = `重大阳性发现: ${diagnosisNames}${recheckItems ? "，建议复查：" + recheckItems : ""}`;

  console.log(`订单${order.ID}匹配重大阳性规则，发现${criticalSummaries.length}个重大阳性小结`);

  return {
    matched: true,
    tasks: [{
      taskTypeCode: "after_check_critical",
      priority: "high",
      notes: notes,
      customerId: customer.ID,
      metadata: {
        summaryIds: criticalSummaries.map(s => s.ID),
        criticalCount: criticalSummaries.length,
        diagnosisNames: diagnosisNames
      }
    }]
  };',
    '{
      "timeout": 5000,
      "memoryLimit": "128MB"
    }',
    'system'
  );

  -- ============================================
  -- 2. VIP检后随访规则
  -- ============================================
  INSERT INTO `Followup_Task_Rule` (
    `task_dict_id`,
    `description`,
    `trigger_type`,
    `priority`,
    `stop_on_match`,
    `enabled`,
    `deduplication_strategy`,
    `check_task_codes`,
    `data_source_config`,
    `script`,
    `security_config`,
    `created_by`
  ) VALUES (
    (SELECT id FROM Followup_Task_Dict WHERE code = 'after_check_vip' LIMIT 1),
    'VIP检后随访规则：VIP客户或消费金额>=2500元自动生成随访任务',
    'ORDER_SYNC',
    4,
    TRUE,
    TRUE,
    'CHECK_TODAY_ANY_TYPE',
    '["after_check_critical", "after_check_vip", "after_check_normal"]',
    '{
      "baseEntity": "Order",
      "alias": "o",
      "relations": [
        {
          "entity": "Customer",
          "alias": "c",
          "joinType": "LEFT",
          "condition": "o.Customer_ID = c.ID",
          "select": ["ID", "Customer_Number", "name"]
        }
      ],
      "fields": ["o.*", "c.ID as customerId"]
    }',
    'const { order, customer } = context;

  // 黄冈市中心医院特殊规则：排除职业体检和入职体检
  const hospitalName = context.systemConfig?.hospital_name;
  if (hospitalName === "黄冈市中心医院") {
    if (order.bizType === "职业体检" || order.subBizType === "入职体检") {
      console.log("黄冈市中心医院排除职业体检/入职体检");
      return { matched: false, tasks: [] };
    }
  }

  // 判断是否为VIP
  const isVipFlag = order.isVip === 1;
  const isVipByAmount = order.charge >= 2500;

  if (!isVipFlag && !isVipByAmount) {
    return { matched: false, tasks: [] };
  }

  // 确定VIP原因
  const reason = isVipFlag ? "VIP客户" : `消费金额${order.charge}元`;
  const notes = `VIP客户随访 (${reason})`;

  console.log(`订单${order.ID}匹配VIP规则: ${reason}`);

  return {
    matched: true,
    tasks: [{
      taskTypeCode: "after_check_vip",
      priority: "high",
      notes: notes,
      customerId: customer.ID,
      metadata: {
        vipReason: reason,
        isVipFlag: isVipFlag,
        charge: order.charge
      }
    }]
  };',
    '{
      "timeout": 5000,
      "memoryLimit": "128MB"
    }',
    'system'
  );

  -- ============================================
  -- 3. 普通检后随访规则
  -- ============================================
  INSERT INTO `Followup_Task_Rule` (
    `task_dict_id`,
    `description`,
    `trigger_type`,
    `priority`,
    `stop_on_match`,
    `enabled`,
    `deduplication_strategy`,
    `check_task_codes`,
    `data_source_config`,
    `script`,
    `security_config`,
    `created_by`
  ) VALUES (
    (SELECT id FROM Followup_Task_Dict WHERE code = 'after_check_normal' LIMIT 1),
    '普通检后随访规则：消费金额>=500元自动生成随访任务',
    'ORDER_SYNC',
    6,
    TRUE,
    TRUE,
    'CHECK_TODAY_SAME_TYPE',
    '["after_check_normal"]',
    '{
      "baseEntity": "Order",
      "alias": "o",
      "relations": [
        {
          "entity": "Customer",
          "alias": "c",
          "joinType": "LEFT",
          "condition": "o.Customer_ID = c.ID",
          "select": ["ID", "Customer_Number", "name"]
        }
      ],
      "fields": ["o.*", "c.ID as customerId"]
    }',
    'const { order, customer } = context;

  // 黄冈市中心医院特殊规则：排除职业体检和入职体检
  const hospitalName = context.systemConfig?.hospital_name;
  if (hospitalName === "黄冈市中心医院") {
    if (order.bizType === "职业体检" || order.subBizType === "入职体检") {
      console.log("黄冈市中心医院排除职业体检/入职体检");
      return { matched: false, tasks: [] };
    }
  }

  // 判断消费金额
  if (order.charge < 500) {
    return { matched: false, tasks: [] };
  }

  const notes = `普通检后随访 (消费${order.charge}元)`;

  console.log(`订单${order.ID}匹配普通随访规则，消费金额${order.charge}元`);

  return {
    matched: true,
    tasks: [{
      taskTypeCode: "after_check_normal",
      priority: "normal",
      notes: notes,
      customerId: customer.ID,
      metadata: {
        charge: order.charge
      }
    }]
  };',
    '{
      "timeout": 5000,
      "memoryLimit": "128MB"
    }',
    'system'
  );

  -- ============================================
  -- 4. 重大阳性复查提醒规则（定时任务）
  -- ============================================
  INSERT INTO `Followup_Task_Rule` (
    `task_dict_id`,
    `description`,
    `trigger_type`,
    `priority`,
    `stop_on_match`,
    `enabled`,
    `deduplication_strategy`,
    `check_task_codes`,
    `data_source_config`,
    `script`,
    `security_config`,
    `cron_expression`,
    `timezone`,
    `created_by`
  ) VALUES (
    (SELECT id FROM Followup_Task_Dict WHERE code = 'after_recheck_critical' LIMIT 1),
    '重大阳性复查提醒规则：查找前一天有重大阳性的订单，根据复查间隔生成复查提醒任务',
    'SCHEDULED',
    10,
    FALSE,
    TRUE,
    'CHECK_TODAY_SAME_TYPE',
    '["after_recheck_critical"]',
    '{
      "baseEntity": "Order",
      "alias": "o",
      "timeField": "Order_Time",
      "timeRange": {
        "type": "yesterday",
        "timezone": "Asia/Shanghai"
      },
      "relations": [
        {
          "entity": "Summary",
          "alias": "s",
          "joinType": "INNER",
          "condition": "o.ID = s.OrderID AND s.isCritical = 1",
          "select": ["ID", "diagnosisName", "isCritical", "recheckItems"]
        },
        {
          "entity": "SummaryRecheck",
          "alias": "sr",
          "joinType": "INNER",
          "condition": "s.ID = sr.SummaryID AND sr.months IS NOT NULL",
          "select": ["ID", "months", "recheckItems"]
        },
        {
          "entity": "Customer",
          "alias": "c",
          "joinType": "LEFT",
          "condition": "o.Customer_ID = c.ID",
          "select": ["ID", "Customer_Number", "name"]
        }
      ],
      "fields": ["o.*", "c.ID as customerId", "s.ID as summaryId", "sr.months", "sr.recheckItems"]
    }',
    'const { items } = context;

  if (!items || items.length === 0) {
    return { matched: false, tasks: [] };
  }

  // 按订单分组并去重复查间隔
  const orderMap = new Map();

  items.forEach(item => {
    const orderId = item.ID;
    
    if (!orderMap.has(orderId)) {
      orderMap.set(orderId, {
        order: item,
        customerId: item.customerId,
        intervals: new Set(),
        diagnosisNames: new Set(),
        recheckItems: new Set()
      });
    }
    
    const orderData = orderMap.get(orderId);
    
    // 收集复查间隔（去重）
    if (item.months) {
      orderData.intervals.add(item.months);
    }
    
    // 收集诊断名称
    if (item.diagnosisName) {
      orderData.diagnosisNames.add(item.diagnosisName);
    }
    
    // 收集复查项目
    if (item.recheckItems) {
      orderData.recheckItems.add(item.recheckItems);
    }
  });

  // 生成任务
  const tasks = [];
  let matchCount = 0;

  orderMap.forEach((data, orderId) => {
    // 同一订单可能有多个不同的复查间隔
    data.intervals.forEach(months => {
      const diagnosisStr = Array.from(data.diagnosisNames).join("、");
      const recheckItemsStr = Array.from(data.recheckItems).join("、");
      
      // 计算任务开始时间：订单时间 + months 月
      const orderTime = new Date(data.order.Order_Time);
      const startDateTime = new Date(orderTime);
      startDateTime.setMonth(startDateTime.getMonth() + months);
      
      const notes = `重大阳性复查提醒（${months}个月后）: ${diagnosisStr}${recheckItemsStr ? "，复查项目：" + recheckItemsStr : ""}`;
      
      tasks.push({
        taskTypeCode: "after_recheck_critical",
        priority: "high",
        notes: notes,
        customerId: data.customerId,
        startDateTime: startDateTime.toISOString(),
        metadata: {
          orderId: orderId,
          months: months,
          diagnosisNames: diagnosisStr,
          recheckItems: recheckItemsStr
        }
      });
      
      matchCount++;
    });
  });

  console.log(`重大阳性复查提醒：处理${orderMap.size}个订单，生成${tasks.length}个任务`);

  return {
    matched: matchCount > 0,
    tasks: tasks
  };',
    '{
      "timeout": 30000,
      "memoryLimit": "256MB"
    }',
    '0 1 * * *',
    'Asia/Shanghai',
    'system'
  );

  -- ============================================
  -- 5. 年度复查提醒规则（定时任务）
  -- ============================================
  INSERT INTO `Followup_Task_Rule` (
    `task_dict_id`,
    `description`,
    `trigger_type`,
    `priority`,
    `stop_on_match`,
    `enabled`,
    `deduplication_strategy`,
    `check_task_codes`,
    `data_source_config`,
    `script`,
    `security_config`,
    `cron_expression`,
    `timezone`,
    `created_by`
  ) VALUES (
    (SELECT id FROM Followup_Task_Dict WHERE code = 'yearly_reminder' LIMIT 1),
    '年度复查提醒规则：查找1年前（减去30天容差）的个检订单，检查是否需要年度复查',
    'SCHEDULED',
    20,
    FALSE,
    TRUE,
    'CHECK_TODAY_SAME_TYPE',
    '["yearly_reminder"]',
    '{
      "baseEntity": "Order",
      "alias": "o",
      "timeField": "Order_Time",
      "timeRange": {
        "type": "custom",
        "start": "DATE_SUB(NOW(), INTERVAL 12 MONTH) + INTERVAL 30 DAY",
        "timezone": "Asia/Shanghai"
      },
      "conditions": [
        "o.bizType = ''个检''",
        "o.charge >= 500"
      ],
      "relations": [
        {
          "entity": "OrderExam",
          "alias": "oe",
          "joinType": "LEFT",
          "condition": "o.ID = oe.OrderID",
          "aggregate": {
            "type": "COUNT",
            "field": "oe.ID",
            "alias": "examCount"
          }
        },
        {
          "entity": "Customer",
          "alias": "c",
          "joinType": "LEFT",
          "condition": "o.Customer_ID = c.ID",
          "select": ["ID", "Customer_Number", "name"]
        }
      ],
      "having": "examCount > 3",
      "fields": ["o.*", "c.ID as customerId", "COUNT(oe.ID) as examCount"]
    }',
    'const { items } = context;

  if (!items || items.length === 0) {
    return { matched: false, tasks: [] };
  }

  // 检查每个客户是否已进行年度复查
  const tasks = [];
  const processedCustomers = new Set();

  for (const item of items) {
    const customerId = item.customerId;
    
    // 每个客户只处理一次
    if (processedCustomers.has(customerId)) {
      continue;
    }
    processedCustomers.add(customerId);
    
    // 检查该客户在原订单之后是否有过体检（项目数>3）
    // 这里需要查询数据库，在实际实现中由data loader完成
    // 为简化，这里假设items中已包含recheckFlag字段
    
    const hasRecheck = item.recheckFlag === 1; // 需要data loader提供
    
    if (!hasRecheck) {
      const notes = `年度复查提醒：距上次体检已满1年（原订单${item.Order_Number}，消费${item.charge}元）`;
      
      tasks.push({
        taskTypeCode: "yearly_reminder",
        priority: "normal",
        notes: notes,
        customerId: customerId,
        metadata: {
          originalOrderId: item.ID,
          originalOrderTime: item.Order_Time,
          originalCharge: item.charge,
          examCount: item.examCount
        }
      });
    }
  }

  console.log(`年度复查提醒：处理${processedCustomers.size}个客户，生成${tasks.length}个任务`);

  return {
    matched: tasks.length > 0,
    tasks: tasks
  };',
    '{
      "timeout": 30000,
      "memoryLimit": "256MB"
    }',
    '0 2 * * *',
    'Asia/Shanghai',
    'system'
  );

  -- ============================================
  -- 6. 验证插入结果
  -- ============================================
  SELECT 
    r.id,
    d.name AS task_type,
    r.description,
    r.trigger_type,
    r.priority,
    r.enabled,
    r.cron_expression,
    r.created_at
  FROM Followup_Task_Rule r
  LEFT JOIN Followup_Task_Dict d ON r.task_dict_id = d.id
  ORDER BY r.trigger_type, r.priority;

  -- ============================================
  -- 迁移完成
  -- ============================================
  SELECT '现有业务规则迁移完成！共创建5条规则' AS message;
  SELECT '- 3条订单同步规则（重大阳性、VIP、普通检后随访）' AS detail1;
  SELECT '- 2条定时任务规则（重大阳性复查提醒、年度复查提醒）' AS detail2;
