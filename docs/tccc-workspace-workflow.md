# TCCC自由呼叫工作台工作流程文档

## 目录

1. [概述](#概述)
2. [系统架构](#系统架构)
3. [完整工作流程](#完整工作流程)
4. [代码详细分析](#代码详细分析)
5. [接口调用详情](#接口调用详情)
6. [数据库操作](#数据库操作)
7. [状态流转机制](#状态流转机制)
8. [错误处理机制](#错误处理机制)
9. [座席池管理机制](#座席池管理机制)
10. [事件监听机制](#事件监听机制)

---

## 概述

TCCC自由呼叫工作台是一个基于腾讯云呼叫中心（TCCC）SDK的Web应用，允许用户通过浏览器进行外呼操作。系统采用前后端分离架构，前端使用EJS模板渲染，JavaScript处理业务逻辑，后端提供RESTful API接口。

### 核心功能

- **座席管理**：自动分配和释放座席资源
- **外呼功能**：通过TCCC SDK发起外呼
- **状态监控**：实时监控座席和系统状态
- **通话管理**：通话计时、挂断等操作

---

## 系统架构

### 文件结构

```
views/tccc-workspace.ejs          # 主页面模板
├── public/common/message.js      # 消息提示工具
├── static/js/tccc-integration.js # TCCC集成模块
└── public/js/tccc-workspace.js   # 工作台核心脚本
```

### 后端模块

```
src/web/web.controller.ts          # 页面路由控制器
src/tccc/tccc.controller.ts        # TCCC API控制器
src/tccc/tccc.service.ts           # TCCC服务层
src/tccc/tccc-seat-pool.service.ts # 座席池管理服务
```

---

## 完整工作流程

### 流程图

```
用户访问页面
    ↓
检查登录状态 (WebController)
    ↓
渲染EJS模板
    ↓
加载JavaScript文件
    ↓
初始化TCCC工作台 (TCCCWorkspace)
    ↓
初始化TCCC集成 (TCCCIntegration)
    ↓
调用 /tccc/loginTCCC 获取Token
    ↓
分配座席 (TcccSeatPoolService)
    ↓
注入TCCC SDK脚本
    ↓
监听SDK事件
    ↓
用户输入电话号码
    ↓
验证电话号码格式
    ↓
发起外呼 (TCCC SDK)
    ↓
监听通话事件
    ↓
通话结束
    ↓
释放座席 (/tccc/release-seat)
```

---

## 代码详细分析

### 1. 页面加载阶段

#### 1.1 后端路由处理

**文件**: `src/web/web.controller.ts`

```503:543:src/web/web.controller.ts
  @Get('/tccc-workspace')
  tcccWorkspace(@Req() req: Request, @Res() res: Response) {
    console.log('[WebController] 访问TCCC自由呼叫工作台，会话状态:', req.session && req.session['userId'] ? '已登录' : '未登录');
    
    // 检查用户是否已登录
    if (!req.session || !req.session['userId']) {
      console.log('[WebController] 用户未登录，返回401状态码');
      
      // 检查是否是XHR请求
      const isXHR = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
      
      if (isXHR) {
        // 对于XHR请求，返回401状态码，前端会处理弹出登录模态框
        return res.status(401).json({ message: 'Unauthorized', showLoginModal: true });
      } else {
        // 对于普通页面请求，返回带有空session的渲染页面
        // 前端脚本会检测到未登录状态并弹出登录模态框
        return res.render('tccc-workspace', {
          title: '自由呼叫工作台 - 健康管理系统',
          session: { userId: null },
          user: {
            id: null,
            name: '',
            role: ''
          },
          needLogin: true // 标记需要登录
        });
      }
    }

    // 用户已登录，渲染页面
    return res.render('tccc-workspace', {
      title: '自由呼叫工作台 - 健康管理系统',
      session: req.session,
      user: {
        id: req.session['userId'],
        name: req.session['userName'] || '座席',
        role: req.session['userRole'] || '健管师'
      }
    });
  }
```

**说明**:
- **行503**: 定义GET路由 `/tccc-workspace`
- **行508**: 检查用户登录状态（从session获取userId）
- **行514-516**: 如果是XHR请求且未登录，返回401状态码
- **行520-529**: 如果未登录，渲染带空session的页面
- **行534-542**: 如果已登录，渲染完整页面，传递用户信息

#### 1.2 EJS模板渲染

**文件**: `views/tccc-workspace.ejs`

```318:327:views/tccc-workspace.ejs
    <div class="container tccc-workspace">
        <!-- 工作台标题 -->
        <div class="workspace-header text-center">
            <h1><i class="fas fa-phone-alt me-3"></i>自由呼叫工作台</h1>
            <p>智能呼叫中心 - 专业通话管理平台</p>
        </div>
```

**说明**:
- **行318**: 主容器开始
- **行324-327**: 工作台标题区域

```329:359:views/tccc-workspace.ejs
        <div class="row">
            <!-- 左侧：呼叫面板 -->
            <div class="col-lg-8">
                <!-- 系统状态 -->
                <div class="status-card">
                    <h3><i class="fas fa-signal"></i>系统状态</h3>
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <label class="small text-muted">座席状态</label>
                            <div>
                                <span class="status-indicator offline" id="agent-status">
                                    <i class="fas fa-circle"></i>
                                    <span id="agent-status-text">离线</span>
                                </span>
                            </div>
                        </div>
                        <div class="col-md-6 mb-3">
                            <label class="small text-muted">呼叫系统</label>
                            <div>
                                <span class="status-indicator offline" id="system-status">
                                    <i class="fas fa-circle"></i>
                                    <span id="system-status-text">未连接</span>
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="loading-spinner" id="initialization-loading">
                        <div class="spinner"></div>
                        <span>正在初始化TCCC系统...</span>
                    </div>
                </div>
```

**说明**:
- **行333-359**: 系统状态卡片，显示座席状态和系统状态
- **行339-342**: 座席状态指示器（初始为离线）
- **行348-351**: 呼叫系统状态指示器（初始为未连接）
- **行355-358**: 初始化加载提示

```367:391:views/tccc-workspace.ejs
                <!-- 呼叫面板 -->
                <div class="calling-panel">
                    <h3><i class="fas fa-phone"></i>发起呼叫</h3>
                    
                    <div class="phone-input-group">
                        <input type="tel" 
                               id="phone-number" 
                               class="phone-input" 
                               placeholder="请输入手机号码"
                               maxlength="11"
                               pattern="[0-9]{11}">
                        <div class="invalid-feedback mt-2" id="phone-error" style="display: none;">
                            请输入正确的11位手机号码
                        </div>
                    </div>
                    
                    <div class="d-grid gap-2">
                        <button class="call-btn" id="make-call-btn" disabled>
                            <i class="fas fa-phone btn-icon"></i>发起呼叫
                        </button>
                        <button class="hangup-btn" id="hangup-btn">
                            <i class="fas fa-phone-slash btn-icon"></i>挂断通话
                        </button>
                    </div>
                </div>
```

**说明**:
- **行372-377**: 电话号码输入框（限制11位数字）
- **行378-380**: 电话号码错误提示（默认隐藏）
- **行384-386**: 发起呼叫按钮（初始禁用）
- **行387-389**: 挂断通话按钮（默认隐藏）

```458:464:views/tccc-workspace.ejs
    <!-- 引入脚本 -->
    <script src="/static/js/jquery.min.js"></script>
    <script src="/static/js/bootstrap.bundle.min.js"></script>
    <script src="/public/common/message.js"></script>
    <script src="/static/js/tccc-integration.js"></script>
    <script src="/public/js/tccc-workspace.js"></script>
</body>
</html>
```

**说明**:
- **行459-460**: 引入jQuery和Bootstrap（框架级，不分析）
- **行461**: 引入消息提示工具
- **行462**: 引入TCCC集成模块
- **行463**: 引入工作台核心脚本

### 2. JavaScript初始化阶段

#### 2.1 工作台初始化

**文件**: `public/js/tccc-workspace.js`

```540:557:public/js/tccc-workspace.js
// 页面加载完成后初始化工作台
document.addEventListener('DOMContentLoaded', function() {
    console.log('TCCC工作台页面加载完成');
    
    // 等待TCCC集成模块加载
    const initWorkspace = () => {
        if (window.tcccIntegration) {
            window.tcccWorkspace = new TCCCWorkspace();
            console.log('TCCC工作台已初始化');
        } else {
            console.log('等待TCCC集成模块加载...');
            setTimeout(initWorkspace, 1000);
        }
    };
    
    // 延迟初始化，确保所有依赖都已加载
    setTimeout(initWorkspace, 500);
});
```

**说明**:
- **行541**: DOM加载完成后触发
- **行545-553**: 等待TCCC集成模块加载完成
- **行556**: 延迟500ms初始化，确保依赖已加载

```6:31:public/js/tccc-workspace.js
class TCCCWorkspace {
    constructor() {
        this.isInitialized = false;
        this.currentCall = null;
        this.callTimer = null;
        this.callStartTime = null;
        
        // DOM元素引用
        this.elements = {
            agentStatus: document.getElementById('agent-status'),
            agentStatusText: document.getElementById('agent-status-text'),
            systemStatus: document.getElementById('system-status'),
            systemStatusText: document.getElementById('system-status-text'),
            phoneNumber: document.getElementById('phone-number'),
            makeCallBtn: document.getElementById('make-call-btn'),
            hangupBtn: document.getElementById('hangup-btn'),
            phoneError: document.getElementById('phone-error'),
            currentCallInfo: document.getElementById('current-call-info'),
            currentCallPhone: document.getElementById('current-call-phone'),
            currentCallDuration: document.getElementById('current-call-duration'),
            initializationLoading: document.getElementById('initialization-loading')
        };
        
        this.bindEvents();
        this.initializeTCCC();
    }
```

**说明**:
- **行7-11**: 初始化工作台状态变量
- **行14-27**: 缓存DOM元素引用，提高性能
- **行29**: 绑定事件监听器
- **行30**: 初始化TCCC系统

#### 2.2 事件绑定

**文件**: `public/js/tccc-workspace.js`

```36:58:public/js/tccc-workspace.js
    bindEvents() {
        // 电话号码输入验证
        this.elements.phoneNumber.addEventListener('input', (e) => {
            this.validatePhoneNumber(e.target.value);
        });

        // 发起呼叫按钮
        this.elements.makeCallBtn.addEventListener('click', () => {
            this.makeCall();
        });

        // 挂断按钮
        this.elements.hangupBtn.addEventListener('click', () => {
            this.hangupCall();
        });

        // 电话号码输入框回车键
        this.elements.phoneNumber.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && this.elements.makeCallBtn.disabled === false) {
                this.makeCall();
            }
        });
    }
```

**说明**:
- **行38-40**: 电话号码输入时实时验证
- **行43-45**: 点击发起呼叫按钮
- **行48-50**: 点击挂断按钮
- **行53-57**: 回车键快捷发起呼叫

### 3. TCCC系统初始化

#### 3.1 初始化流程

**文件**: `public/js/tccc-workspace.js`

```63:120:public/js/tccc-workspace.js
    async initializeTCCC() {
        try {
            this.showMessage('正在初始化TCCC系统...', 'info');
            this.elements.initializationLoading.style.display = 'flex';

            // 检查TCCC集成是否可用
            if (!window.tcccIntegration) {
                throw new Error('TCCC集成模块未加载');
            }

            // 初始化TCCC
            const success = await window.tcccIntegration.initialize({
                onReady: () => {
                    console.log('TCCC系统就绪');
                    this.onTCCCReady();
                },
                onStatusChange: (statusInfo) => {
                    console.log('TCCC状态变化:', statusInfo);
                    this.updateAgentStatus(statusInfo);
                },
                onCallStart: (callInfo) => {
                    console.log('呼叫开始:', callInfo);
                    this.onCallStart(callInfo);
                },
                onCallConnected: (callInfo) => {
                    console.log('呼叫接通:', callInfo);
                    this.onCallConnected(callInfo);
                },
                onCallEnd: (callInfo) => {
                    console.log('呼叫结束:', callInfo);
                    this.onCallEnd(callInfo);
                },
                onCallFailed: (error) => {
                    console.error('呼叫失败:', error);
                    this.onCallFailed(error);
                },
                onError: (error) => {
                    console.error('TCCC错误:', error);
                    this.onTCCCError(error);
                }
            });

            if (success) {
                this.isInitialized = true;
                this.updateSystemStatus('online', '已连接');
                this.showMessage('TCCC系统初始化成功', 'success');
            } else {
                throw new Error('TCCC初始化失败');
            }

        } catch (error) {
            console.error('TCCC系统初始化失败:', error);
            this.updateSystemStatus('offline', '连接失败');
            this.showMessage(`TCCC系统初始化失败: ${error.message}`, 'error');
        } finally {
            this.elements.initializationLoading.style.display = 'none';
        }
    }
```

**说明**:
- **行65**: 显示初始化提示消息
- **行66**: 显示加载动画
- **行69-71**: 检查TCCC集成模块是否加载
- **行74-103**: 调用TCCC集成模块的initialize方法，注册事件回调
- **行105-109**: 初始化成功后的处理
- **行113-116**: 初始化失败的错误处理
- **行118**: 隐藏加载动画

#### 3.2 TCCC集成模块初始化

**文件**: `static/js/tccc-integration.js`

```34:58:static/js/tccc-integration.js
    async initialize(options = {}) {
        try {
            console.log('正在初始化 TCCC SDK...');

            // 设置事件监听器
            if (options.onReady) this.on('ready', options.onReady);
            if (options.onStatusChange) this.on('statusChange', options.onStatusChange);
            if (options.onCallStart) this.on('callStart', options.onCallStart);
            if (options.onCallEnd) this.on('callEnd', options.onCallEnd);
            if (options.onSessionEnded) this.on('sessionEnded', options.onSessionEnded);

            // 从后端获取 TCCC Token 和配置
            const tcccConfig = await this.fetchTCCCConfig(options.userId);

            // 注入 TCCC SDK
            await this.injectTCCCScript(tcccConfig);

            console.log('TCCC SDK 初始化成功');
            return true;
        } catch (error) {
            console.error('TCCC SDK 初始化失败:', error);
            this.emit('error', { type: 'initialization', error });
            return false;
        }
    }
```

**说明**:
- **行39-43**: 注册事件监听器
- **行46**: 调用后端接口获取TCCC配置（关键步骤）
- **行49**: 动态注入TCCC SDK脚本
- **行52**: 返回成功标志

#### 3.3 获取TCCC配置

**文件**: `static/js/tccc-integration.js`

```63:109:static/js/tccc-integration.js
    async fetchTCCCConfig(userId) {
        try {
            const requestBody = userId ? { userId } : { userId: "3dd272d78778baf52cf33a1755be28a1@hcc.cn" };
            const response = await fetch('/tccc/loginTCCC', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            const data = await response.json();

            // 检查HTTP状态码
            if (!response.ok) {
                // 如果响应不成功，抛出包含错误信息的错误
                let errorMessage = '获取TCCC配置失败';

                if (data && data.message) {
                    errorMessage = data.message;
                } else if (data && data.errMsg) {
                    errorMessage = data.errMsg;
                } else if (typeof data === 'string') {
                    errorMessage = data;
                }

                const error = new Error(errorMessage);
                error.status = response.status;
                error.data = data;
                throw error;
            }

            return data;
        } catch (error) {
            console.error('获取 TCCC 配置失败:', error);

            // 显示错误消息给用户
            let displayMessage = error.message || '获取TCCC配置失败';
            if (typeof showMessage === 'function') {
                showMessage(displayMessage, 'error');
            } else {
                alert(displayMessage);
            }

            throw error;
        }
    }
```

**说明**:
- **行65**: 构建请求体（如果未提供userId，使用默认值）
- **行66-72**: 调用后端接口 `/tccc/loginTCCC`（POST方法）
- **行74**: 解析JSON响应
- **行77-93**: 检查HTTP状态码，处理错误响应
- **行95**: 返回配置数据
- **行97-108**: 错误处理和用户提示

**接口调用详情**:
- **接口路径**: `/tccc/loginTCCC`
- **请求方法**: POST
- **请求头**: `Content-Type: application/json`
- **请求体**: `{ userId: string }`
- **响应格式**: `{ token: string, sdkUrl: string, sdkAppId: string, userId: string }`

#### 3.4 后端处理登录请求

**文件**: `src/tccc/tccc.controller.ts`

```44:47:src/tccc/tccc.controller.ts
  @Post('loginTCCC')
  async loginTCCC(@Req() req: any): Promise<CreateSDKLoginTokenResponse> {
    return this.loginTCCCInternal(req);
  }
```

```52:118:src/tccc/tccc.controller.ts
  private async loginTCCCInternal(@Req() req: any): Promise<CreateSDKLoginTokenResponse> {
    try {
      // 从session中获取当前用户ID
      const sessionUserId = req.session?.userId;
      
      if (!sessionUserId) {
        throw new HttpException('无法获取用户信息，请先登录', HttpStatus.UNAUTHORIZED);
      }

      // 检查用户是否有呼出权限
      const user = await this.userService.findOne(sessionUserId);
      if (!user) {
        throw new HttpException('用户不存在', HttpStatus.NOT_FOUND);
      }

      if (!user.canCallOut) {
        throw new HttpException({
          errMsg: '您没有呼出权限，请联系管理员开通',
          code: 'NoCallOutPermission',
          type: 'PermissionDenied',
        }, HttpStatus.FORBIDDEN);
      }

      // 优先尝试从座席池分配座席
      let tcccUserId = await this.seatPoolService.allocateSeat(sessionUserId);
      
      // 如果座席池没有可用座席，尝试使用用户绑定的座席ID（兼容旧逻辑）
      if (!tcccUserId) {
        tcccUserId = await this.userService.getTcccUserIdByUserId(sessionUserId);
        
        if (!tcccUserId) {
          throw new HttpException({
            errMsg: '当前没有可用座席，请稍后再试或联系管理员',
            code: 'NoAvailableSeat',
            type: 'ResourceUnavailable',
          }, HttpStatus.SERVICE_UNAVAILABLE);
        }
      }
      
      if (!this.tcccService.validateConfig()) {
        throw new HttpException({
          errMsg: 'TCCC服务配置不完整，请检查系统配置',
          code: 'ConfigNotInitialized',
          type: 'NotInitialized',
        }, HttpStatus.INTERNAL_SERVER_ERROR);
      }

      this.logger.log(`用户 ${sessionUserId} 使用座席 ${tcccUserId} 登录TCCC`);
      return await this.tcccService.createSDKLoginToken(tcccUserId);
    } catch (error) {
      this.logger.error(`TCCC 登录失败: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }

      // 处理其他类型的错误，确保错误信息能传递到前端
      throw new HttpException(
        {
          errMsg: error.message || 'TCCC登录过程中发生未知错误',
          code: error.code || 'TCCC_ERROR',
          type: 'InternalError',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
```

**说明**:
- **行55**: 从session获取用户ID
- **行57-59**: 检查用户是否登录
- **行62-65**: 查询用户信息（涉及`User`表）
- **行67-73**: 检查用户是否有呼出权限（`canCallOut`字段）
- **行76**: 从座席池分配座席（涉及`TCCC_Seat_Pool`表）
- **行79-88**: 如果座席池无可用座席，尝试使用用户绑定的座席ID
- **行91-97**: 验证TCCC配置
- **行100**: 调用服务层创建SDK登录Token

**数据库操作**:
1. **查询User表** (`userService.findOne`)
   - 查询条件: `ID = sessionUserId`
   - 返回字段: 用户信息，特别是`canCallOut`字段
2. **操作TCCC_Seat_Pool表** (`seatPoolService.allocateSeat`)
   - 查询条件: `is_active = 1 AND is_occupied = 0`
   - 更新操作: `is_occupied = 1, occupied_by_user_id = userId, occupied_at = NOW(), usage_count += 1`

#### 3.5 座席分配逻辑

**文件**: `src/tccc/tccc-seat-pool.service.ts`

```164:208:src/tccc/tccc-seat-pool.service.ts
  async allocateSeat(userId: number): Promise<string | null> {
    this.logger.log(`开始为用户 ${userId} 分配座席`);

    // 检查该用户是否已经占用了座席
    const existingSeat = await this.seatPoolRepository.findOne({
      where: {
        occupiedByUserId: userId,
        isOccupied: true,
      },
    });

    if (existingSeat) {
      this.logger.log(`用户 ${userId} 已占用座席: ${existingSeat.seatId}`);
      return existingSeat.seatId;
    }

    // 查找第一个可用的座席（启用且未被占用）
    const availableSeat = await this.seatPoolRepository.findOne({
      where: {
        isActive: true,
        isOccupied: false,
      },
      order: {
        usageCount: 'ASC', // 优先分配使用次数少的座席，实现负载均衡
        lastUsedAt: 'ASC', // 然后按最后使用时间排序
      },
    });

    if (!availableSeat) {
      this.logger.warn(`没有可用座席，用户 ${userId} 分配失败`);
      return null;
    }

    // 标记座席为已占用
    availableSeat.isOccupied = true;
    availableSeat.occupiedByUserId = userId;
    availableSeat.occupiedAt = new Date();
    availableSeat.usageCount += 1;
    availableSeat.lastUsedAt = new Date();

    await this.seatPoolRepository.save(availableSeat);
    
    this.logger.log(`成功为用户 ${userId} 分配座席: ${availableSeat.seatId}`);
    return availableSeat.seatId;
  }
```

**说明**:
- **行168-175**: 检查用户是否已占用座席（避免重复分配）
- **行177-178**: 如果已占用，直接返回现有座席ID
- **行181-190**: 查找可用座席（按使用次数和最后使用时间排序，实现负载均衡）
- **行192-195**: 如果没有可用座席，返回null
- **行198-203**: 更新座席状态为已占用
- **行205**: 保存到数据库

**数据库操作**:
- **查询**: `SELECT * FROM TCCC_Seat_Pool WHERE is_active = 1 AND is_occupied = 0 ORDER BY usage_count ASC, last_used_at ASC LIMIT 1`
- **更新**: `UPDATE TCCC_Seat_Pool SET is_occupied = 1, occupied_by_user_id = ?, occupied_at = NOW(), usage_count = usage_count + 1, last_used_at = NOW() WHERE id = ?`

#### 3.6 创建SDK登录Token

**文件**: `src/tccc/tccc.service.ts`

```87:144:src/tccc/tccc.service.ts
  async createSDKLoginToken(
    userId: string
  ): Promise<CreateSDKLoginTokenResponse> {
    try {
      if (!userId) {
        throw new Error("座席用户ID不能为空");
      }

      const client = this.createCccClient();
      const params = {
        SdkAppId: +this.config.sdkAppId,
        SeatUserId: userId,
      };

      this.logger.log(`为用户 ${userId} 创建 TCCC SDK 登录 Token`);

      const data = await client.CreateSDKLoginToken(params);

      if (!data || !data.Token) {
        throw new Error("TCCC API返回的Token为空，请检查座席ID是否正确");
      }

      const response: CreateSDKLoginTokenResponse = {
        token: data.Token,
        sdkUrl: data.SdkURL,
        sdkAppId: this.config.sdkAppId,
        userId,
      };

      this.logger.log(`成功为用户 ${userId} 创建 TCCC SDK Token`);
      return response;
    } catch (error) {
      this.logger.error(
        `创建 TCCC SDK Token 失败: ${error.message}`,
        error.stack
      );

      // 提供更详细的错误信息
      let errorMessage = `创建 TCCC SDK Token 失败: ${error.message}`;

      // 检查是否是腾讯云API错误
      if (error.code) {
        errorMessage += ` (错误代码: ${error.code})`;
      }

      if (error.message && error.message.includes("座席不存在")) {
        errorMessage = `座席ID "${userId}" 不存在，请检查用户配置或联系管理员`;
      } else if (error.message && error.message.includes("SdkAppId")) {
        errorMessage = "TCCC应用ID配置错误，请检查系统配置";
      } else if (error.message && error.message.includes("SecretId")) {
        errorMessage = "TCCC密钥配置错误，请检查系统配置";
      }

      const newError = new Error(errorMessage);
      (newError as any).code = error.code;
      throw newError;
    }
  }
```

**说明**:
- **行95**: 创建腾讯云CCC客户端
- **行96-99**: 构建API请求参数
- **行103**: 调用腾讯云API `CreateSDKLoginToken`
- **行105-107**: 验证返回的Token
- **行109-114**: 构建响应对象
- **行118-143**: 错误处理和详细错误信息

**外部API调用**:
- **API**: 腾讯云TCCC `CreateSDKLoginToken`
- **参数**: `{ SdkAppId: number, SeatUserId: string }`
- **返回**: `{ Token: string, SdkURL: string }`

#### 3.7 注入TCCC SDK脚本

**文件**: `static/js/tccc-integration.js`

```114:144:static/js/tccc-integration.js
    async injectTCCCScript({ token, sdkAppId, userId, sdkUrl }) {
        return new Promise((resolve, reject) => {
            // 移除已存在的脚本
            const existingScript = document.querySelector('script[data-tccc-sdk]');
            if (existingScript) {
                existingScript.remove();
            }

            const scriptElement = document.createElement('script');
            scriptElement.setAttribute('crossorigin', 'anonymous');
            scriptElement.setAttribute('data-tccc-sdk', 'true');
            scriptElement.dataset.token = token;
            scriptElement.dataset.sdkAppId = sdkAppId;
            scriptElement.dataset.userid = userId;
            scriptElement.src = sdkUrl;

            scriptElement.addEventListener('load', () => {
                this.setupTCCCEventListeners(userId);
                resolve();
            });

            scriptElement.addEventListener('error', (error) => {
                console.error('TCCC SDK 脚本加载失败:', error);
                reject(new Error('TCCC SDK 脚本加载失败'));
            });

            document.body.appendChild(scriptElement);

            this.currentUserId = userId;
        });
    }
```

**说明**:
- **行117-120**: 移除已存在的SDK脚本（避免重复加载）
- **行122-129**: 创建script元素，设置属性和数据
- **行131-134**: 脚本加载成功后的处理
- **行136-139**: 脚本加载失败的错误处理
- **行141**: 将脚本添加到页面

#### 3.8 设置TCCC事件监听器

**文件**: `static/js/tccc-integration.js`

```149:170:static/js/tccc-integration.js
    setupTCCCEventListeners(userId) {
        if (!window.tccc) {
            console.error('TCCC SDK 未正确加载');
            return;
        }

        this.tcccInstance = window.tccc;

        // 监听 SDK 就绪事件
        this.tcccInstance.on('ready', () => {
            console.log('TCCC SDK 就绪');
            this.isInitialized = true;
            this.currentStatus = this.tcccInstance.Agent.getStatus();
            this.emit('ready', { userId, status: this.currentStatus });

            // 启动状态监控
            this.startStatusMonitoring();
        });

        // 监听通话相关事件
        this.setupCallEventListeners();
    }
```

**说明**:
- **行150-153**: 检查TCCC SDK是否加载
- **行155**: 保存TCCC实例引用
- **行158-165**: 监听SDK就绪事件
- **行161**: 获取当前座席状态
- **行162**: 触发ready事件，通知工作台
- **行165**: 启动状态监控
- **行168**: 设置通话事件监听器

### 4. 状态监控

#### 4.1 启动状态监控

**文件**: `static/js/tccc-integration.js`

```221:240:static/js/tccc-integration.js
    startStatusMonitoring() {
        if (this.statusMonitor) {
            clearInterval(this.statusMonitor);
        }

        this.statusMonitor = setInterval(() => {
            if (this.tcccInstance && this.tcccInstance.Agent) {
                const newStatus = this.tcccInstance.Agent.getStatus();
                if (newStatus !== this.currentStatus) {
                    const oldStatus = this.currentStatus;
                    this.currentStatus = newStatus;
                    this.emit('statusChange', {
                        oldStatus,
                        newStatus,
                        statusText: this.statusMap[newStatus] || newStatus
                    });
                }
            }
        }, 1000);
    }
```

**说明**:
- **行222-224**: 清除已存在的监控定时器
- **行226-238**: 每秒检查一次座席状态
- **行228**: 获取当前状态
- **行229-236**: 如果状态变化，触发statusChange事件

#### 4.2 更新座席状态显示

**文件**: `public/js/tccc-workspace.js`

```135:215:public/js/tccc-workspace.js
    updateAgentStatus(statusInfo) {
        const statusElement = this.elements.agentStatus;
        const textElement = this.elements.agentStatusText;

        // 移除所有状态类
        statusElement.classList.remove('offline', 'online', 'busy', 'calling');
        
        // 如果有当前通话，强制设置为通话中状态
        if (this.currentCall && this.currentCall.status === 'calling') {
            statusElement.classList.add('calling');
            textElement.textContent = '通话中';
            return;
        }

        // 处理传入的状态信息
        let statusClass = 'online'; // 默认为在线状态，而不是离线
        let displayText = '空闲中';

        if (statusInfo && typeof statusInfo === 'object') {
            const { status, statusText } = statusInfo;
            
            switch (status) {
                case 'free':
                case 'ready':
                case 'idle':
                    statusClass = 'online';
                    displayText = '空闲中';
                    break;
                case 'busy':
                case 'notReady':
                    statusClass = 'busy';
                    displayText = '忙碌中';
                    break;
                case 'calling':
                case 'incall':
                    statusClass = 'calling';
                    displayText = '通话中';
                    break;
                case 'offline':
                    statusClass = 'offline';
                    displayText = '离线';
                    break;
                default:
                    // 对于未知状态，保持在线状态
                    statusClass = 'online';
                    displayText = statusText || '就绪';
            }
        } else if (typeof statusInfo === 'string') {
            // 如果传入的是字符串状态
            switch (statusInfo.toLowerCase()) {
                case 'free':
                case 'ready':
                case 'idle':
                    statusClass = 'online';
                    displayText = '空闲中';
                    break;
                case 'busy':
                case 'notready':
                    statusClass = 'busy';
                    displayText = '忙碌中';
                    break;
                case 'calling':
                case 'incall':
                    statusClass = 'calling';
                    displayText = '通话中';
                    break;
                case 'offline':
                    statusClass = 'offline';
                    displayText = '离线';
                    break;
                default:
                    statusClass = 'online';
                    displayText = '就绪';
            }
        }

        statusElement.classList.add(statusClass);
        textElement.textContent = displayText;
        
        console.log('座席状态已更新:', { statusClass, displayText, originalStatus: statusInfo });
    }
```

**说明**:
- **行140**: 移除所有状态样式类
- **行143-147**: 如果有当前通话，强制显示为通话中
- **行150-209**: 根据状态信息更新UI显示
- **行211-212**: 应用状态样式和文本

### 5. 发起呼叫流程

#### 5.1 电话号码验证

**文件**: `public/js/tccc-workspace.js`

```246:259:public/js/tccc-workspace.js
    validatePhoneNumber(phoneNumber) {
        const isValid = this.isValidPhoneNumber(phoneNumber);
        
        if (phoneNumber && !isValid) {
            this.elements.phoneError.style.display = 'block';
            this.elements.phoneNumber.classList.add('is-invalid');
        } else {
            this.elements.phoneError.style.display = 'none';
            this.elements.phoneNumber.classList.remove('is-invalid');
        }

        this.enableCalling();
        return isValid;
    }

    /**
     * 检查电话号码是否有效
     */
    isValidPhoneNumber(phoneNumber) {
        const cleanNumber = phoneNumber.replace(/\D/g, '');
        return /^1[3-9]\d{9}$/.test(cleanNumber);
    }
```

**说明**:
- **行247**: 调用验证方法
- **行249-252**: 如果无效，显示错误提示
- **行253-255**: 如果有效，隐藏错误提示
- **行257**: 更新呼叫按钮状态
- **行264-266**: 验证规则：11位数字，以1开头，第二位为3-9

#### 5.2 发起呼叫

**文件**: `public/js/tccc-workspace.js`

```272:297:public/js/tccc-workspace.js
    async makeCall() {
        const phoneNumber = this.elements.phoneNumber.value.trim();
        
        if (!this.validatePhoneNumber(phoneNumber)) {
            this.showMessage('请输入正确的手机号码', 'error');
            return;
        }

        if (!this.isInitialized) {
            this.showMessage('TCCC系统未就绪，请稍后重试', 'error');
            return;
        }

        try {
            this.showMessage('正在发起呼叫...', 'info');
            this.elements.makeCallBtn.disabled = true;

            // 调用TCCC SDK发起呼叫
            await window.tcccIntegration.makeOutboundCall(phoneNumber);
            
        } catch (error) {
            console.error('发起呼叫失败:', error);
            this.showMessage(`发起呼叫失败: ${error.message}`, 'error');
            this.elements.makeCallBtn.disabled = false;
        }
    }
```

**说明**:
- **行273**: 获取并清理电话号码
- **行275-278**: 验证电话号码格式
- **行280-283**: 检查TCCC系统是否就绪
- **行286**: 显示发起呼叫提示
- **行287**: 禁用呼叫按钮（防止重复点击）
- **行290**: 调用TCCC集成模块发起外呼
- **行292-296**: 错误处理和用户提示

#### 5.3 TCCC SDK外呼

**文件**: `static/js/tccc-integration.js`

```248:272:static/js/tccc-integration.js
    async makeOutboundCall(phoneNumber, options = {}) {
        try {
            if (!this.isInitialized || !this.tcccInstance) {
                throw new Error('TCCC SDK 未初始化');
            }

            if (!phoneNumber) {
                throw new Error('电话号码不能为空');
            }

            console.log(`正在拨打电话: ${phoneNumber}`);

            // 调用 TCCC SDK 的呼出方法
            await this.tcccInstance.Call.startOutboundCall({
                phoneNumber: phoneNumber.toString(),
                ...options
            });

            return true;
        } catch (error) {
            console.error('外呼失败:', error);
            this.emit('callFailed', { phoneNumber, error: error.message });
            throw error;
        }
    }
```

**说明**:
- **行250-252**: 检查SDK是否初始化
- **行254-256**: 验证电话号码
- **行261-264**: 调用TCCC SDK的`startOutboundCall`方法
- **行266**: 返回成功标志
- **行268-270**: 错误处理和事件触发

**外部API调用**:
- **API**: TCCC SDK `Call.startOutboundCall`
- **参数**: `{ phoneNumber: string, ...options }`
- **说明**: 这是腾讯云TCCC SDK提供的方法，用于发起外呼

### 6. 通话事件处理

#### 6.1 呼叫开始

**文件**: `static/js/tccc-integration.js`

```175:183:static/js/tccc-integration.js
    setupCallEventListeners() {
        if (!this.tcccInstance) return;

        // 监听呼出开始
        this.tcccInstance.on('onCallStart', (callInfo) => {
            console.log('呼叫开始:', callInfo);
            this.emit('callStart', callInfo);
        });
```

**文件**: `public/js/tccc-workspace.js`

```324:342:public/js/tccc-workspace.js
    onCallStart(callInfo) {
        this.currentCall = {
            ...callInfo,
            phoneNumber: callInfo.phoneNumber || this.elements.phoneNumber.value,
            startTime: new Date(),
            status: 'calling'
        };

        this.showCurrentCall();
        // 强制更新座席状态为通话中
        this.updateAgentStatus({ status: 'calling', statusText: '通话中' });
        this.elements.makeCallBtn.style.display = 'none';
        this.elements.hangupBtn.style.display = 'block';
        
        this.showMessage('正在呼叫中...', 'info');
        this.startCallTimer();
        
        console.log('呼叫已开始，当前通话信息:', this.currentCall);
    }
```

**说明**:
- **行325-330**: 创建当前通话对象，记录开始时间
- **行332**: 显示当前通话信息面板
- **行334**: 更新座席状态为通话中
- **行335-336**: 隐藏呼叫按钮，显示挂断按钮
- **行338**: 显示呼叫中提示
- **行339**: 启动通话计时器

#### 6.2 呼叫接通

**文件**: `static/js/tccc-integration.js`

```206:209:static/js/tccc-integration.js
        this.tcccInstance.on('onCallConnected', (callInfo) => {
            console.log('呼叫接通:', callInfo);
            this.emit('callConnected', callInfo);
        });
```

**文件**: `public/js/tccc-workspace.js`

```347:355:public/js/tccc-workspace.js
    onCallConnected(callInfo) {
        if (this.currentCall) {
            this.currentCall.status = 'connected';
            this.currentCall.connectedTime = new Date();
        }
        
        this.showMessage('通话已接通', 'success');
        this.updateAgentStatus({ status: 'calling', statusText: '通话中' });
    }
```

**说明**:
- **行348-351**: 更新通话状态为已接通，记录接通时间
- **行353**: 显示接通成功提示
- **行354**: 保持座席状态为通话中

#### 6.3 通话计时

**文件**: `public/js/tccc-workspace.js`

```432:462:public/js/tccc-workspace.js
    startCallTimer() {
        this.callStartTime = Date.now();
        this.callTimer = setInterval(() => {
            const duration = this.getCurrentCallDuration();
            this.elements.currentCallDuration.textContent = `通话时长: ${duration}`;
        }, 1000);
    }

    /**
     * 停止通话计时
     */
    stopCallTimer() {
        if (this.callTimer) {
            clearInterval(this.callTimer);
            this.callTimer = null;
        }
        this.callStartTime = null;
    }

    /**
     * 获取当前通话时长
     */
    getCurrentCallDuration() {
        if (!this.callStartTime) return '00:00';
        
        const duration = Math.floor((Date.now() - this.callStartTime) / 1000);
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
```

**说明**:
- **行433**: 记录通话开始时间戳
- **行434-437**: 每秒更新一次通话时长显示
- **行444-449**: 停止计时器
- **行454-461**: 计算并格式化通话时长（MM:SS格式）

#### 6.4 显示当前通话信息

**文件**: `public/js/tccc-workspace.js`

```413:420:public/js/tccc-workspace.js
    showCurrentCall() {
        if (!this.currentCall) return;

        const phoneNumber = this.currentCall.phoneNumber || this.elements.phoneNumber.value;
        this.elements.currentCallPhone.textContent = `正在呼叫: ${phoneNumber}`;
        this.elements.currentCallDuration.textContent = '通话时长: 00:00';
        this.elements.currentCallInfo.style.display = 'block';
    }
```

**说明**:
- **行414**: 检查是否有当前通话
- **行416**: 获取电话号码
- **行417**: 显示被叫号码
- **行418**: 初始化通话时长为00:00
- **行419**: 显示通话信息面板

### 7. 通话结束流程

#### 7.1 呼叫结束事件

**文件**: `static/js/tccc-integration.js`

```185:193:static/js/tccc-integration.js
        // 监听呼叫结束
        this.tcccInstance.on('onCallEnd', (callInfo) => {
            console.log('呼叫结束:', callInfo);
            this.emit('callEnd', callInfo);
            
            // 通话结束后释放座席
            this.releaseSeat().catch(error => {
                console.error('释放座席失败:', error);
            });
        });
```

**说明**:
- **行187**: 监听TCCC SDK的`onCallEnd`事件
- **行189**: 触发callEnd事件，通知工作台
- **行191-193**: 自动释放座席（异步处理，不阻塞）

#### 7.2 工作台处理通话结束

**文件**: `public/js/tccc-workspace.js`

```360:374:public/js/tccc-workspace.js
    onCallEnd(callInfo) {
        if (this.currentCall) {
            this.currentCall.endTime = new Date();
            this.currentCall.duration = this.getCurrentCallDuration();
            this.currentCall.status = 'completed';
        }

        this.hideCurrentCall();
        this.stopCallTimer();
        this.resetCallInterface();
        this.updateAgentStatus({ status: 'free', statusText: '空闲中' });
        
        this.showMessage('通话已结束', 'info');
        this.currentCall = null;
    }
```

**说明**:
- **行361-365**: 记录通话结束时间和时长
- **行367**: 隐藏通话信息面板
- **行368**: 停止计时器
- **行369**: 重置呼叫界面（显示呼叫按钮，隐藏挂断按钮）
- **行370**: 更新座席状态为空闲
- **行372**: 显示通话结束提示
- **行373**: 清空当前通话对象

#### 7.3 释放座席

**文件**: `static/js/tccc-integration.js`

```278:306:static/js/tccc-integration.js
    async releaseSeat() {
        try {
            console.log('正在释放座席...');
            
            const response = await fetch('/tccc/release-seat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error(`释放座席请求失败: ${response.status}`);
            }
            
            const result = await response.json();
            
            if (result.success) {
                console.log('座席释放成功');
            } else {
                console.warn('座席释放失败:', result.message);
            }
            
            return result.success;
        } catch (error) {
            console.error('释放座席时发生错误:', error);
            throw error;
        }
    }
```

**说明**:
- **行282-287**: 调用后端接口释放座席（POST方法）
- **行289-291**: 检查HTTP状态码
- **行293**: 解析JSON响应
- **行295-299**: 处理响应结果

**接口调用详情**:
- **接口路径**: `/tccc/release-seat`
- **请求方法**: POST
- **请求头**: `Content-Type: application/json`
- **请求体**: 无（从session获取用户ID）
- **响应格式**: `{ success: boolean, message: string }`

#### 7.4 后端处理释放座席

**文件**: `src/tccc/tccc.controller.ts`

```146:185:src/tccc/tccc.controller.ts
  @Post('release-seat')
  async releaseSeat(@Req() req: any) {
    try {
      const sessionUserId = req.session?.userId;
      
      if (!sessionUserId) {
        throw new HttpException('无法获取用户信息，请先登录', HttpStatus.UNAUTHORIZED);
      }

      const released = await this.seatPoolService.releaseSeat(sessionUserId);
      
      if (released) {
        this.logger.log(`用户 ${sessionUserId} 释放座席成功`);
        return {
          success: true,
          message: '座席释放成功',
        };
      } else {
        return {
          success: false,
          message: '用户未占用座席',
        };
      }
    } catch (error) {
      this.logger.error(`释放座席失败: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          success: false,
          message: '释放座席失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
```

**说明**:
- **行149**: 从session获取用户ID
- **行151-154**: 检查用户是否登录
- **行156**: 调用服务层释放座席
- **行158-167**: 根据释放结果返回响应

#### 7.5 服务层释放座席

**文件**: `src/tccc/tccc-seat-pool.service.ts`

```214:247:src/tccc/tccc-seat-pool.service.ts
  async releaseSeat(userId: number): Promise<boolean> {
    this.logger.log(`开始释放用户 ${userId} 占用的座席`);

    const occupiedSeat = await this.seatPoolRepository.findOne({
      where: {
        occupiedByUserId: userId,
        isOccupied: true,
      },
    });

    if (!occupiedSeat) {
      this.logger.warn(`用户 ${userId} 没有占用任何座席`);
      return false;
    }

    // 先调用TCCC API让座席下线
    try {
      await this.tcccService.stopStaffStatus(occupiedSeat.seatId);
      this.logger.log(`已调用TCCC API让座席 ${occupiedSeat.seatId} 下线`);
    } catch (error) {
      this.logger.error(`调用TCCC API下线座席失败: ${error.message}`);
      // 继续执行释放流程，不因API调用失败而中断
    }

    // 释放座席
    occupiedSeat.isOccupied = false;
    occupiedSeat.occupiedByUserId = null;
    occupiedSeat.releasedAt = new Date();

    await this.seatPoolRepository.save(occupiedSeat);
    
    this.logger.log(`成功释放用户 ${userId} 占用的座席: ${occupiedSeat.seatId}`);
    return true;
  }
```

**说明**:
- **行217-223**: 查找用户占用的座席
- **行225-228**: 如果未占用，返回false
- **行230-236**: 调用TCCC API让座席下线（异步，失败不影响释放流程）
- **行239-242**: 更新座席状态为空闲
- **行244**: 保存到数据库
- **行246**: 返回成功标志

**数据库操作**:
- **查询**: `SELECT * FROM TCCC_Seat_Pool WHERE occupied_by_user_id = ? AND is_occupied = 1`
- **更新**: `UPDATE TCCC_Seat_Pool SET is_occupied = 0, occupied_by_user_id = NULL, released_at = NOW() WHERE id = ?`

**外部API调用**:
- **API**: 腾讯云TCCC `StopStaffStatusSession`
- **参数**: `{ SdkAppId: number, SeatUserId: string }`
- **说明**: 让座席在TCCC系统中下线

### 8. 挂断通话

#### 8.1 挂断操作

**文件**: `public/js/tccc-workspace.js`

```302:319:public/js/tccc-workspace.js
    async hangupCall() {
        if (!this.currentCall) {
            return;
        }

        try {
            this.showMessage('正在挂断通话...', 'info');
            
            // 调用TCCC SDK挂断通话
            if (window.tcccIntegration && window.tcccIntegration.hangupCall) {
                await window.tcccIntegration.hangupCall();
            }
            
        } catch (error) {
            console.error('挂断通话失败:', error);
            this.showMessage(`挂断通话失败: ${error.message}`, 'error');
        }
    }
```

**说明**:
- **行303-305**: 检查是否有当前通话
- **行308**: 显示挂断提示
- **行311-313**: 调用TCCC集成模块的挂断方法（如果存在）
- **注意**: 当前代码中`hangupCall`方法未在TCCC集成模块中实现，实际挂断由TCCC SDK自动处理

### 9. 错误处理

#### 9.1 呼叫失败处理

**文件**: `public/js/tccc-workspace.js`

```379:394:public/js/tccc-workspace.js
    onCallFailed(error) {
        if (this.currentCall) {
            this.currentCall.endTime = new Date();
            this.currentCall.duration = this.getCurrentCallDuration();
            this.currentCall.status = 'failed';
            this.currentCall.error = error.message || '呼叫失败';
        }

        this.hideCurrentCall();
        this.stopCallTimer();
        this.resetCallInterface();
        this.updateAgentStatus({ status: 'free', statusText: '空闲中' });
        
        this.showMessage(`呼叫失败: ${error.message || '未知错误'}`, 'error');
        this.currentCall = null;
    }
```

**说明**:
- **行380-385**: 记录失败信息
- **行387-390**: 清理界面和状态
- **行392**: 显示错误提示

#### 9.2 TCCC系统错误处理

**文件**: `public/js/tccc-workspace.js`

```399:408:public/js/tccc-workspace.js
    onTCCCError(error) {
        console.error('TCCC系统错误:', error);
        this.updateSystemStatus('offline', '连接异常');
        this.showMessage(`TCCC系统错误: ${error.message || '未知错误'}`, 'error');
        
        // 如果有当前通话，结束它
        if (this.currentCall) {
            this.onCallEnd({ reason: 'system_error' });
        }
    }
```

**说明**:
- **行401**: 更新系统状态为离线
- **行402**: 显示错误提示
- **行405-407**: 如果有当前通话，强制结束

### 10. 消息提示

#### 10.1 消息提示工具

**文件**: `public/common/message.js`

```8:79:public/common/message.js
function showMessage(config = {}) {
    const { message = '操作成功', type = 'success', duration = 3000 } = config;

    // 创建一个消息容器
    const messageContainer = document.createElement('div');
    messageContainer.className = 'el-message el-message--' + type;
    messageContainer.style.position = 'fixed';
    messageContainer.style.top = '20px';
    messageContainer.style.left = '50%';
    messageContainer.style.transform = 'translateX(-50%)';
    messageContainer.style.zIndex = '2000';
    messageContainer.style.padding = '20px 10px 10px 10px';
    messageContainer.style.margin = '0 auto';
    messageContainer.style.width = '300px';
    messageContainer.style.borderRadius = '4px';
    messageContainer.style.boxShadow = '0 2px 12px 0 rgba(0, 0, 0, 0.1)';
    messageContainer.style.display = 'flex';
    messageContainer.style.alignItems = 'center';
    messageContainer.style.justifyContent = 'center'; // 水平居中

    // 创建消息内容
    const messageContent = document.createElement('p');
    messageContent.className = 'el-message__content';
    messageContent.textContent = message;

    // 将消息内容和关闭按钮添加到消息容器
    messageContainer.appendChild(messageContent);

    // 将消息容器添加到 body
    document.body.appendChild(messageContainer);

    // 设置消息的背景颜色和文本颜色
    switch (type) {
        case 'success':
            messageContainer.style.backgroundColor = '#f0f9eb';
            messageContainer.style.borderColor = '#e1f3d8';
            messageContent.style.color = '#67c23a';
            break;
        case 'warning':
            messageContainer.style.backgroundColor = '#fdf6ec';
            messageContainer.style.borderColor = '#faecd8';
            messageContent.style.color = '#e6a23c';
            break;
        case 'danger':
            messageContainer.style.backgroundColor = '#fef0f0';
            messageContainer.style.borderColor = '#fde2e2';
            messageContent.style.color = '#f56c6c';
            break;
        default:
            messageContainer.style.backgroundColor = '#edf2fc';
            messageContainer.style.borderColor = '#ebeef5';
            messageContent.style.color = '#909399';
            break;
    }

    // 添加动画效果
    messageContainer.style.opacity = '0';
    messageContainer.style.transition = 'opacity 0.5s ease-in-out';

    // 显示消息
    setTimeout(() => {
        messageContainer.style.opacity = '1';
    }, 100);

    // 设置自动隐藏
    setTimeout(() => {
        messageContainer.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(messageContainer);
        }, 500);
    }, duration);
}
```

**说明**:
- **行9**: 解析配置参数（消息内容、类型、持续时间）
- **行12-26**: 创建消息容器DOM元素
- **行29-31**: 创建消息内容
- **行34**: 添加消息内容到容器
- **行37**: 添加到页面body
- **行40-61**: 根据类型设置样式（success/warning/danger/info）
- **行64-70**: 淡入动画
- **行73-78**: 自动隐藏（淡出后移除）

#### 10.2 工作台消息提示

**文件**: `public/js/tccc-workspace.js`

```494:537:public/js/tccc-workspace.js
    showMessage(message, type = 'info') {
        const toast = document.getElementById('toast');
        const toastMessage = document.getElementById('toast-message');
        
        if (!toast || !toastMessage) {
            console.log(`[${type}] ${message}`);
            return;
        }

        // 设置消息内容
        toastMessage.textContent = message;
        
        // 设置toast样式
        toast.className = 'toast';
        const header = toast.querySelector('.toast-header i');
        
        switch (type) {
            case 'success':
                if (header) {
                    header.className = 'fas fa-check-circle text-success me-2';
                }
                break;
            case 'error':
                if (header) {
                    header.className = 'fas fa-exclamation-circle text-danger me-2';
                }
                break;
            case 'warning':
                if (header) {
                    header.className = 'fas fa-exclamation-triangle text-warning me-2';
                }
                break;
            default: // info
                if (header) {
                    header.className = 'fas fa-info-circle text-primary me-2';
                }
        }

        // 显示toast
        const bsToast = new bootstrap.Toast(toast, {
            delay: type === 'error' ? 8000 : 5000
        });
        bsToast.show();
    }
```

**说明**:
- **行495-500**: 获取Toast元素，如果不存在则使用console.log
- **行503**: 设置消息内容
- **行506-530**: 根据类型设置图标样式
- **行533-536**: 使用Bootstrap Toast组件显示消息（错误消息显示8秒，其他5秒）

---

## 接口调用详情

### 1. 页面路由接口

**接口**: `GET /tccc-workspace`  
**控制器**: `WebController.tcccWorkspace()`  
**文件**: `src/web/web.controller.ts:503`

**功能**: 渲染TCCC自由呼叫工作台页面

**请求参数**: 无（从session获取用户信息）

**响应**: 
- 已登录: 渲染完整页面，传递用户信息
- 未登录: 渲染空session页面或返回401

**数据库操作**: 无（仅读取session）

---

### 2. TCCC登录接口

**接口**: `POST /tccc/loginTCCC`  
**控制器**: `TcccController.loginTCCC()`  
**文件**: `src/tccc/tccc.controller.ts:44`

**功能**: 获取TCCC SDK登录Token和配置信息

**请求参数**:
```json
{
  "userId": "string" // 可选，不提供时使用默认值
}
```

**响应格式**:
```json
{
  "token": "string",      // TCCC SDK登录Token
  "sdkUrl": "string",     // TCCC SDK脚本URL
  "sdkAppId": "string",   // TCCC应用ID
  "userId": "string"      // 座席用户ID
}
```

**错误响应**:
- `401`: 用户未登录
- `403`: 用户没有呼出权限
- `503`: 没有可用座席
- `500`: TCCC配置不完整或其他错误

**数据库操作**:
1. **查询User表**
   - SQL: `SELECT * FROM User WHERE ID = ?`
   - 用途: 检查用户是否存在，验证`canCallOut`权限
   - 字段: `ID`, `canCallOut`, `TCCC_USER_ID`

2. **操作TCCC_Seat_Pool表**
   - 查询: `SELECT * FROM TCCC_Seat_Pool WHERE is_active = 1 AND is_occupied = 0 ORDER BY usage_count ASC, last_used_at ASC LIMIT 1`
   - 更新: `UPDATE TCCC_Seat_Pool SET is_occupied = 1, occupied_by_user_id = ?, occupied_at = NOW(), usage_count = usage_count + 1, last_used_at = NOW() WHERE id = ?`
   - 用途: 分配可用座席，实现负载均衡

**外部API调用**:
- **API**: 腾讯云TCCC `CreateSDKLoginToken`
- **参数**: `{ SdkAppId: number, SeatUserId: string }`
- **返回**: `{ Token: string, SdkURL: string }`

---

### 3. 释放座席接口

**接口**: `POST /tccc/release-seat`  
**控制器**: `TcccController.releaseSeat()`  
**文件**: `src/tccc/tccc.controller.ts:146`

**功能**: 释放用户占用的座席资源

**请求参数**: 无（从session获取用户ID）

**响应格式**:
```json
{
  "success": true,
  "message": "座席释放成功"
}
```

**错误响应**:
- `401`: 用户未登录
- `500`: 释放座席失败

**数据库操作**:
1. **查询TCCC_Seat_Pool表**
   - SQL: `SELECT * FROM TCCC_Seat_Pool WHERE occupied_by_user_id = ? AND is_occupied = 1`
   - 用途: 查找用户占用的座席

2. **更新TCCC_Seat_Pool表**
   - SQL: `UPDATE TCCC_Seat_Pool SET is_occupied = 0, occupied_by_user_id = NULL, released_at = NOW() WHERE id = ?`
   - 用途: 释放座席，标记为空闲状态

**外部API调用**:
- **API**: 腾讯云TCCC `StopStaffStatusSession`
- **参数**: `{ SdkAppId: number, SeatUserId: string }`
- **用途**: 让座席在TCCC系统中下线

**调用时机**:
- 通话结束时自动调用
- 页面卸载时调用（`beforeunload`事件）
- 页面隐藏时调用（`visibilitychange`事件）

---

## 数据库操作

### 涉及的数据表

#### 1. User表

**表名**: `User`  
**实体类**: `src/user/entities/user.entity.ts`

**相关字段**:
- `ID` (number): 用户主键ID
- `canCallOut` (boolean): 是否允许呼出权限
- `TCCC_USER_ID` (string): 绑定的TCCC座席ID（兼容旧逻辑）

**操作场景**:
- **查询**: 验证用户登录状态和呼出权限
- **SQL**: `SELECT ID, canCallOut, TCCC_USER_ID FROM User WHERE ID = ?`

---

#### 2. TCCC_Seat_Pool表

**表名**: `TCCC_Seat_Pool`  
**实体类**: `src/tccc/entities/tccc-seat-pool.entity.ts`

**表结构**:
```sql
CREATE TABLE TCCC_Seat_Pool (
  id INT PRIMARY KEY AUTO_INCREMENT,
  seat_id VARCHAR(100) UNIQUE NOT NULL COMMENT 'TCCC座席ID（邮箱格式）',
  seat_name VARCHAR(100) COMMENT '座席名称',
  is_active TINYINT DEFAULT 1 COMMENT '是否启用：1-启用 0-禁用',
  is_occupied TINYINT DEFAULT 0 COMMENT '是否被占用：1-占用中 0-空闲',
  occupied_by_user_id INT COMMENT '当前占用该座席的用户ID',
  occupied_at DATETIME COMMENT '占用时间',
  released_at DATETIME COMMENT '释放时间',
  last_used_at DATETIME COMMENT '最后使用时间',
  usage_count INT DEFAULT 0 COMMENT '使用次数统计',
  notes TEXT COMMENT '备注信息',
  created_at DATETIME COMMENT '创建时间',
  updated_at DATETIME COMMENT '更新时间'
);
```

**操作场景**:

1. **分配座席** (`allocateSeat`)
   - **查询**: 查找可用座席（启用且未占用）
   - **SQL**: 
     ```sql
     SELECT * FROM TCCC_Seat_Pool 
     WHERE is_active = 1 AND is_occupied = 0 
     ORDER BY usage_count ASC, last_used_at ASC 
     LIMIT 1
     ```
   - **更新**: 标记座席为已占用
   - **SQL**:
     ```sql
     UPDATE TCCC_Seat_Pool 
     SET is_occupied = 1, 
         occupied_by_user_id = ?, 
         occupied_at = NOW(), 
         usage_count = usage_count + 1, 
         last_used_at = NOW() 
     WHERE id = ?
     ```

2. **释放座席** (`releaseSeat`)
   - **查询**: 查找用户占用的座席
   - **SQL**: 
     ```sql
     SELECT * FROM TCCC_Seat_Pool 
     WHERE occupied_by_user_id = ? AND is_occupied = 1
     ```
   - **更新**: 标记座席为空闲
   - **SQL**:
     ```sql
     UPDATE TCCC_Seat_Pool 
     SET is_occupied = 0, 
         occupied_by_user_id = NULL, 
         released_at = NOW() 
     WHERE id = ?
     ```

3. **检查已占用座席** (`allocateSeat`中的检查)
   - **SQL**: 
     ```sql
     SELECT * FROM TCCC_Seat_Pool 
     WHERE occupied_by_user_id = ? AND is_occupied = 1
     ```
   - **用途**: 避免重复分配，如果用户已占用座席，直接返回

---

#### 3. System_Config表（可能涉及）

**表名**: `System_Config`  
**用途**: 存储系统配置，可能包含TCCC相关配置（如主叫号码列表）

**操作场景**:
- 从系统配置读取主叫号码列表（`tccc.callers`）
- 文件: `src/tccc/tccc.service.ts:260-282`

---

## 状态流转机制

### 座席状态流转

```
offline (离线)
    ↓ [初始化成功]
free/ready/idle (空闲中)
    ↓ [发起呼叫]
calling/incall (通话中)
    ↓ [通话结束]
free/ready/idle (空闲中)
    ↓ [系统错误]
offline (离线)
```

### 系统状态流转

```
offline (未连接)
    ↓ [初始化成功]
online (已连接)
    ↓ [系统错误]
offline (连接异常)
```

### 通话状态流转

```
null (无通话)
    ↓ [发起呼叫]
calling (呼叫中)
    ↓ [接通]
connected (已接通)
    ↓ [结束]
completed (已完成)
    ↓ [重置]
null (无通话)
```

### 界面状态流转

```
[呼叫按钮禁用] → [输入有效号码] → [呼叫按钮启用]
    ↓ [点击呼叫]
[呼叫按钮隐藏] → [挂断按钮显示] → [显示通话信息]
    ↓ [通话结束]
[挂断按钮隐藏] → [呼叫按钮显示] → [隐藏通话信息]
```

---

## 错误处理机制

### 1. 初始化错误

**场景**: TCCC SDK初始化失败

**处理流程**:
1. 捕获错误（`tccc-integration.js:54-56`）
2. 触发error事件（`tccc-integration.js:55`）
3. 工作台接收错误（`tccc-workspace.js:99-102`）
4. 更新系统状态为离线（`tccc-workspace.js:115`）
5. 显示错误提示（`tccc-workspace.js:116`）

**错误类型**:
- TCCC配置获取失败
- SDK脚本加载失败
- 座席分配失败
- 用户权限不足

---

### 2. 呼叫错误

**场景**: 发起呼叫失败

**处理流程**:
1. TCCC SDK抛出错误（`tccc-integration.js:268-270`）
2. 触发callFailed事件
3. 工作台接收错误（`tccc-workspace.js:379-394`）
4. 记录失败信息
5. 重置界面状态
6. 显示错误提示

**错误类型**:
- SDK未初始化
- 电话号码格式错误
- 网络错误
- TCCC服务错误

---

### 3. 座席释放错误

**场景**: 释放座席失败

**处理流程**:
1. 捕获错误（`tccc-integration.js:302-304`）
2. 记录错误日志
3. 不阻塞主流程（异步处理）

**错误类型**:
- 用户未占用座席
- 网络错误
- TCCC API调用失败

**容错机制**:
- 即使TCCC API调用失败，仍会释放数据库中的座席资源
- 页面卸载时使用同步请求确保释放（`tccc-integration.js:422-427`）
- 页面隐藏时使用sendBeacon API（`tccc-integration.js:438-440`）

---

## 座席池管理机制

### 分配策略

1. **负载均衡**: 优先分配使用次数少的座席
2. **时间均衡**: 相同使用次数时，优先分配最后使用时间早的座席
3. **避免重复**: 如果用户已占用座席，直接返回现有座席

**实现代码**: `src/tccc/tccc-seat-pool.service.ts:181-190`

```typescript
order: {
  usageCount: 'ASC',    // 使用次数升序
  lastUsedAt: 'ASC',   // 最后使用时间升序
}
```

---

### 释放策略

1. **自动释放**: 通话结束时自动释放
2. **页面卸载释放**: 页面关闭时释放
3. **页面隐藏释放**: 页面切换到后台时释放
4. **定时清理**: 每10分钟清理超过1小时未活动的座席

**定时任务**: `src/tccc/tccc-seat-pool.service.ts:309-347`

```typescript
@Cron(CronExpression.EVERY_10_MINUTES)
async cleanupStaleSeats()
```

---

### 兼容性处理

1. **座席池优先**: 优先从座席池分配
2. **用户绑定回退**: 如果座席池无可用座席，尝试使用用户绑定的座席ID

**实现代码**: `src/tccc/tccc.controller.ts:76-88`

---

## 事件监听机制

### 事件系统架构

```
TCCC SDK事件
    ↓
TCCCIntegration (事件转发)
    ↓
TCCCWorkspace (业务处理)
    ↓
UI更新
```

---

### 事件列表

#### 1. ready事件

**触发时机**: TCCC SDK初始化完成

**处理流程**:
- `tccc-integration.js:158-165` → 触发ready事件
- `tccc-workspace.js:75-78` → 工作台接收，调用`onTCCCReady()`
- `tccc-workspace.js:125-130` → 更新系统状态，启用呼叫功能

---

#### 2. statusChange事件

**触发时机**: 座席状态发生变化（每秒检查一次）

**处理流程**:
- `tccc-integration.js:226-237` → 检测状态变化，触发事件
- `tccc-workspace.js:79-82` → 工作台接收，调用`updateAgentStatus()`
- `tccc-workspace.js:135-215` → 更新UI显示

---

#### 3. callStart事件

**触发时机**: 呼叫开始

**处理流程**:
- `tccc-integration.js:179-182` → TCCC SDK触发，转发事件
- `tccc-workspace.js:83-86` → 工作台接收，调用`onCallStart()`
- `tccc-workspace.js:324-342` → 显示通话信息，启动计时器

---

#### 4. callConnected事件

**触发时机**: 呼叫接通

**处理流程**:
- `tccc-integration.js:206-209` → TCCC SDK触发，转发事件
- `tccc-workspace.js:87-90` → 工作台接收，调用`onCallConnected()`
- `tccc-workspace.js:347-355` → 更新通话状态为已接通

---

#### 5. callEnd事件

**触发时机**: 呼叫结束

**处理流程**:
- `tccc-integration.js:185-193` → TCCC SDK触发，转发事件并自动释放座席
- `tccc-workspace.js:91-94` → 工作台接收，调用`onCallEnd()`
- `tccc-workspace.js:360-374` → 清理通话信息，重置界面

---

#### 6. callFailed事件

**触发时机**: 呼叫失败

**处理流程**:
- `tccc-integration.js:212-215` → TCCC SDK触发，转发事件
- `tccc-workspace.js:95-98` → 工作台接收，调用`onCallFailed()`
- `tccc-workspace.js:379-394` → 记录失败信息，重置界面

---

#### 7. error事件

**触发时机**: TCCC系统发生错误

**处理流程**:
- `tccc-integration.js:55` → 触发error事件
- `tccc-workspace.js:99-102` → 工作台接收，调用`onTCCCError()`
- `tccc-workspace.js:399-408` → 更新系统状态为离线，结束当前通话

---

### 事件监听器管理

**实现**: `tccc-integration.js:337-364`

```typescript
on(event, callback)    // 注册事件监听器
off(event, callback)   // 移除事件监听器
emit(event, data)      // 触发事件
```

**数据结构**: `Map<event, callback[]>`

---

## 补充信息

### 1. 电话号码验证规则

**正则表达式**: `/^1[3-9]\d{9}$/`

**规则说明**:
- 11位数字
- 以1开头
- 第二位为3-9
- 示例: 13800138000

**实现**: `tccc-workspace.js:264-266`

---

### 2. 通话计时机制

**计时方式**: 基于时间戳差值计算

**更新频率**: 每秒更新一次

**显示格式**: `MM:SS`（例如：05:23）

**实现**: `tccc-workspace.js:432-462`

---

### 3. 页面生命周期管理

**初始化**: DOMContentLoaded事件触发

**清理**: 
- beforeunload事件：同步释放座席
- visibilitychange事件：使用sendBeacon API释放座席

**实现**: `tccc-integration.js:419-442`

---

### 4. 消息提示系统

**两种实现**:
1. **Element UI风格**: `message.js`（全局函数）
2. **Bootstrap Toast**: `tccc-workspace.js`（工作台专用）

**消息类型**:
- success: 成功（绿色）
- error/danger: 错误（红色）
- warning: 警告（黄色）
- info: 信息（蓝色）

---

### 5. 座席状态映射

**TCCC SDK状态 → 显示文本**:
- `offline` → "离线"
- `free/ready/idle` → "空闲中"
- `busy/notReady` → "忙碌中"
- `calling/incall` → "通话中"
- `rest` → "小休中"
- `countdown` → "话后倒计时"
- `arrange` → "话后整理中"

**实现**: `tccc-integration.js:13-22`, `tccc-workspace.js:156-208`

---

### 6. 安全机制

1. **Session验证**: 所有接口都需要用户登录
2. **权限检查**: 验证用户`canCallOut`权限
3. **座席分配**: 防止重复分配，检查用户是否已占用座席
4. **资源释放**: 确保座席资源正确释放，避免资源泄漏

---

### 7. 性能优化

1. **DOM元素缓存**: 初始化时缓存所有DOM元素引用
2. **事件委托**: 合理使用事件监听，避免内存泄漏
3. **异步处理**: 座席释放等操作使用异步，不阻塞主流程
4. **状态监控**: 使用定时器监控状态，但及时清理避免内存泄漏

---

## 总结

TCCC自由呼叫工作台是一个完整的呼叫中心Web应用，实现了从页面加载、系统初始化、座席分配、外呼发起、通话管理到资源释放的完整流程。系统采用事件驱动架构，通过TCCC SDK与腾讯云呼叫中心服务集成，实现了座席池的智能管理和负载均衡。

**核心特点**:
- ✅ 完整的座席池管理机制
- ✅ 智能负载均衡分配策略
- ✅ 完善的错误处理和容错机制
- ✅ 实时状态监控和UI更新
- ✅ 自动资源释放机制
- ✅ 良好的用户体验和交互反馈

---

**文档版本**: v1.0  
**最后更新**: 2024年  
**维护者**: 开发团队

