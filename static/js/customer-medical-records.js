/**
 * 客户体检记录管理模块
 * Customer Medical Records Manager
 *
 * 功能包括：
 * - 体检记录数据加载和渲染
 * - 折叠卡片交互
 * - 阳性指标解读
 * - 体检记录操作（查看、下载、编辑等）
 * - 体格测量和检查项目展示
 */

class CustomerMedicalRecords {
  constructor() {
    this.currentCustomer = null;
    this.container = null;
    this.isInitialized = false;
    this.isLoading = false; // 添加加载状态标志
    this.quickJumpCache = {}; // 缓存每条体检记录的快速跳转项目
  }

  /**
   * 初始化体检记录模块
   */
  init() {
    if (this.isInitialized) return;

    console.log("初始化客户体检记录模块");
    this.container = document.getElementById("exam-records-list");
    this.setupEventListeners();
    this.injectStyles();
    this.createBackToTopButton();
    this.setupScrollListener();
    this.isInitialized = true;
  }

  /**
   * 注入必要的样式
   */
  injectStyles() {
    if (document.getElementById("customer-medical-records-styles")) {
      return; // 已经注入过了
    }

    const style = document.createElement("style");
    style.id = "customer-medical-records-styles";
    style.textContent = `
            /* 测量网格样式 */
            .measurements-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                gap: 12px;
                margin-top: 12px;
            }
            
            .measurement-item {
                background: #f8f9fa;
                padding: 12px;
                border-radius: 6px;
                text-align: center;
                border: 1px solid #e9ecef;
            }
            
            .measurement-label {
                font-size: 12px;
                color: #6c757d;
                margin-bottom: 4px;
            }
            
            .measurement-value {
                font-size: 16px;
                font-weight: 600;
                color: #212529;
            }
            
            .measurement-value .unit {
                font-size: 12px;
                color: #6c757d;
                font-weight: 400;
            }
            
            /* 检查项目样式 */
            .exam-sub-item {
                border: 1px solid #e9ecef;
                border-radius: 6px;
                overflow: hidden;
            }
            
            .exam-sub-header {
                background: #f8f9fa;
                padding: 12px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid #e9ecef;
            }
            
            .exam-sub-title {
                font-size: 14px;
                font-weight: 600;
                color: #495057;
                margin: 0;
            }
            
            .exam-sub-content {
                padding: 12px;
            }
            
            /* 检查项目容器和表头样式 */
            .exam-items-container {
                margin-top: 10px;
            }
            
            .exam-items-header {
                display: grid;
                grid-template-columns: 2fr 2fr 1fr 1.5fr 1fr;
                gap: 10px;
                background: #f8f9fa;
                padding: 10px;
                border: 1px solid #dee2e6;
                border-bottom: none;
                border-radius: 6px 6px 0 0;
                font-weight: 600;
                font-size: 13px;
                color: #495057;
            }
            
            .exam-header-item {
                text-align: center;
                padding: 4px;
            }
            
            .exam-items-grid {
                border: 1px solid #dee2e6;
                border-top: none;
                border-radius: 0 0 6px 6px;
                overflow: hidden;
            }
            
            .exam-item {
                display: grid;
                grid-template-columns: 2fr 2fr 1fr 1.5fr 1fr;
                gap: 10px;
                padding: 10px;
                border-bottom: 1px solid #e9ecef;
                align-items: center;
            }
            
            .exam-item:last-child {
                border-bottom: none;
            }
            
            /* 异常行整行变红 */
            .exam-item.abnormal-row {
                background-color: #fff5f5;
                border-left: 3px solid #f56565;
            }
            
            .exam-item-name,
            .exam-item-value,
            .exam-item-unit,
            .exam-item-reference {
                text-align: center;
                font-size: 13px;
                padding: 4px;
            }
            
            .exam-item-status {
                text-align: center;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 12px;
                font-weight: 500;
            }
            
            /* 状态颜色样式 - 与AdviceEdit_MedicalRecords.js保持一致 */
            .status-normal {
                background: #d4edda;
                color: #155724;
            }
            
            .status-abnormal {
                background: #f8d7da;
                color: #721c24;
            }
            
            .status-low {
                background: #d1ecf1;
                color: #0c5460;
            }
            
            .status-high {
                background: #f8d7da;
                color: #721c24;
            }
            
            .status-warning {
                background: #fff3cd;
                color: #856404;
            }
            
            .exam-results-table {
                margin-bottom: 0;
            }
            
            .exam-results-table th {
                background: #f8f9fa;
                font-size: 12px;
                padding: 8px;
                border: 1px solid #dee2e6;
            }
            
            .exam-results-table td {
                font-size: 13px;
                padding: 8px;
                border: 1px solid #dee2e6;
            }
            
            /* 诊断标签样式 */
            .diagnosis-list {
                margin-top: 8px;
            }
            
            .bg-danger-soft {
                background-color: #f8d7da !important;
            }
            
            /* 影像结果样式 */
            .imaging-result {
                background: linear-gradient(135deg, #f8f9ff 0%, #e8f2ff 100%);
                border: 1px solid #d1e7ff;
                border-radius: 12px;
                padding: 20px;
                margin: 10px 0;
                font-size: 15px;
                line-height: 1.7;
                color: #2c3e50;
                position: relative;
                box-shadow: 0 4px 12px rgba(52, 152, 219, 0.1);
                transition: all 0.3s ease;
            }
            
            .imaging-result:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(52, 152, 219, 0.15);
            }
            
            .imaging-result::before {
                content: "📋";
                position: absolute;
                top: 15px;
                right: 20px;
                font-size: 20px;
                opacity: 0.6;
            }
            
            .imaging-result::after {
                content: "";
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 3px;
                background: linear-gradient(90deg, #3498db, #2980b9);
                border-radius: 12px 12px 0 0;
            }
            
            .imaging-content {
                position: relative;
                z-index: 1;
            }
            
            .imaging-label {
                font-size: 13px;
                font-weight: 600;
                color: #3498db;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                margin-bottom: 8px;
                opacity: 0.8;
            }
            
            .imaging-text {
                font-size: 15px;
                line-height: 1.7;
                color: #2c3e50;
                font-weight: 400;
                word-wrap: break-word;
                white-space: pre-wrap;
            }
            
            .imaging-section {
                margin-bottom: 16px;
            }
            
            .imaging-section:last-child {
                margin-bottom: 0;
            }
            
            /* 折叠卡片样式 */
            .collapse-card {
                margin-bottom: 20px;
                border: none;
                border-radius: 12px;
                overflow: hidden;
                background: white;
                box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
            }
            
            .collapse-card-header {
                background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
                padding: 20px 10px;
                cursor: pointer;
                border-bottom: 1px solid rgba(0, 0, 0, 0.06);
                transition: all 0.3s ease;
                position: relative;
            }
            
            .collapse-card-header:hover {
                background: linear-gradient(135deg, #f1f3f5 0%, #f8f9fa 100%);
            }
            
            .collapse-card-header.expanded {
                background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);
                border-bottom: 1px solid rgba(103, 126, 234, 0.2);
            }
            
            .collapse-card-title {
                font-size: 18px;
                font-weight: 600;
                color: #212529;
                margin-bottom: 8px;
                line-height: 1.4;
            }
            
            .collapse-card-meta {
                display: flex;
                gap: 16px;
                margin-bottom: 12px;
                flex-wrap: wrap;
            }
            
            .collapse-card-summary {
                display: flex;
                gap: 12px;
                flex-wrap: wrap;
                align-items: center;
            }
            
            .collapse-card-body {
                padding: 0;
                background: linear-gradient(135deg, #ffffff 0%, #fafbfc 100%);
                max-height: 0;
                overflow: hidden;
                transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                opacity: 0;
            }
            
            .collapse-card-body.expanded {
                opacity: 1;
                border-top: 1px solid rgba(0, 0, 0, 0.04);
            }
            
            .collapse-toggle {
                font-size: 20px;
                color: #6c757d;
                transition: transform 0.3s ease;
                position: absolute;
                right: 20px;
                top: 15px;
            }
            
            .collapse-toggle.expanded {
                transform: rotate(180deg);
            }
            
            .exam-records-panel {
                background: #f8f9fa;
                padding: 10px 20px;
                box-sizing: border-box;
                border-radius: 10px;
                border-left: 4px solid #007bff;
            }
            
            .exam-records-panel .text {
                font-size: 16px;
            }
            
            .exam-records-panel .fa-clipboard-list {
                font-size: 16px;
            }
            
            .exam-records-panel .exam-records-header {
                padding-bottom: 10px;
            }
            
            /* 电子报告下拉框样式 */
            .report-dropdown {
                position: relative;
                display: inline-block;
            }

            .report-dropdown-button {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 8px 16px;
                border: none;
                border-radius: 20px;
                cursor: pointer;
                font-size: 13px;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                transition: all 0.3s ease;
                box-shadow: 0 2px 8px rgba(102, 126, 234, 0.4);
                font-weight: 500;
            }

            .report-dropdown-button:hover {
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(102, 126, 234, 0.6);
            }

            .report-dropdown-button.small {
                padding: 5px 12px;
                font-size: 12px;
                border-radius: 15px;
            }

            /* 多个报告按钮样式 */
            .report-dropdown-button.multiple {
                background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
                box-shadow: 0 2px 8px rgba(245, 87, 108, 0.4);
            }

            .report-dropdown-button.multiple:hover {
                box-shadow: 0 4px 12px rgba(245, 87, 108, 0.6);
            }

            .report-dropdown-content {
                display: none;
                background-color: white;
                min-width: 200px;
                max-height: 70vh;
                overflow-x: hidden;
                overflow-y: auto;
                box-shadow: 0 10px 40px rgba(0,0,0,0.15);
                border-radius: 12px;
                border: 1px solid #e8e8e8;
                z-index: 9999;
                animation: dropdownFadeIn 0.2s ease;
            }

            .report-dropdown-content.show {
                display: flex;
                flex-direction: column;
            }

            @keyframes dropdownFadeIn {
                from {
                    opacity: 0;
                    transform: translateY(10px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            .report-dropdown-item {
                color: #495057;
                padding: 10px 16px;
                text-decoration: none;
                display: flex;
                align-items: center;
                cursor: pointer;
                font-size: 13px;
                transition: all 0.2s ease;
                border: none;
                background: none;
                width: 100%;
                text-align: left;
                gap: 10px;
            }

            .report-dropdown-item:hover {
                background: linear-gradient(90deg, #f8f9ff 0%, #e8f4ff 100%);
                color: #667eea;
            }

            .report-dropdown-item i {
                width: 16px;
                text-align: center;
                color: #667eea;
            }

            .report-dropdown-item:hover i {
                color: #667eea;
            }

            /* 分隔线 */
            .report-dropdown-divider {
                height: 1px;
                background: linear-gradient(90deg, transparent, #e9ecef, transparent);
                margin: 4px 0;
            }

            /* 多报告下拉框容器样式 */
            .report-multi-dropdown {
                position: relative;
                display: inline-block;
            }
            }

            /* ========== 快速跳转功能样式 ========== */
            
            /* 导航区域容器 */
            .column-navigation {
                background: #f8f9fa;
                border-bottom: 1px solid #dee2e6;
                padding: 0.75rem 1rem;
            }

            .column-navigation .nav-menu {
                display: flex;
                flex-wrap: wrap;
                gap: 0.5rem;
            }

            .column-navigation .nav-item {
                background: #e9ecef;
                color: #495057;
                padding: 0.25rem 0.5rem;
                border-radius: 15px;
                font-size: 0.75rem;
                cursor: pointer;
                transition: all 0.2s ease;
                text-decoration: none;
            }

            .column-navigation .nav-item.nav-item-dropdown {
                position: relative;
                padding-right: 1.25rem;
            }

            .column-navigation .nav-item:hover {
                background: #007bff;
                color: white;
                text-decoration: none;
            }

            /* 快速跳转容器 */
            .quick-jump-container {
                position: relative;
                margin-left: 0;
                display: inline-block;
            }

            .quick-jump-btn {
                background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
                color: white;
                border: none;
                padding: 0.25rem 0.75rem;
                border-radius: 15px;
                font-size: 0.75rem;
                cursor: pointer;
                transition: all 0.2s ease;
                display: flex;
                align-items: center;
                gap: 0.25rem;
                white-space: nowrap;
            }

            .quick-jump-btn:hover {
                background: linear-gradient(135deg, #218838 0%, #1e7e34 100%);
                transform: translateY(-1px);
                box-shadow: 0 2px 4px rgba(40, 167, 69, 0.3);
            }

            .quick-jump-menu {
                position: absolute;
                top: 100%;
                left: 0;
                z-index: 1000;
                background: white;
                border: 1px solid #dee2e6;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                min-width: 250px;
                max-width: 300px;
                max-height: 400px;
                overflow-y: auto;
                margin-top: 0.25rem;
            }

            .quick-jump-header {
                background: #f8f9fa;
                padding: 0.75rem 1rem;
                border-bottom: 1px solid #dee2e6;
                font-weight: 600;
                font-size: 0.9rem;
                color: #495057;
            }

            .quick-jump-group {
                border-bottom: 1px solid #f1f3f4;
            }

            .quick-jump-group:last-child {
                border-bottom: none;
            }

            .quick-jump-group-title {
                background: #f8f9fa;
                padding: 0.5rem 1rem;
                font-size: 0.8rem;
                font-weight: 600;
                color: #6c757d;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }

            .quick-jump-item {
                padding: 0.5rem 1rem;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 0.5rem;
                transition: all 0.2s ease;
                font-size: 0.85rem;
                border-left: 3px solid transparent;
            }

            .quick-jump-item:hover {
                background: #f8f9fa;
                border-left-color: #007bff;
                padding-left: 1.25rem;
            }

            .quick-jump-item i {
                width: 14px;
                text-align: center;
                font-size: 0.8rem;
            }

            .quick-jump-item span {
                flex: 1;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .quick-jump-empty {
                padding: 2rem 1rem;
                text-align: center;
                color: #6c757d;
                font-style: italic;
            }

            /* 快速跳转高亮效果 */
            .quick-jump-highlight {
                background: linear-gradient(120deg, #e3f2fd 0%, #bbdefb 100%);
                border: 2px solid #2196f3 !important;
                animation: quickJumpPulse 2s ease-out;
                position: relative;
            }

            .quick-jump-highlight::after {
                content: '';
                position: absolute;
                top: -2px;
                left: -2px;
                right: -2px;
                bottom: -2px;
                background: linear-gradient(45deg, #2196f3, transparent, #2196f3);
                border-radius: inherit;
                z-index: -1;
                animation: quickJumpBorderGlow 2s ease-out;
            }

            @keyframes quickJumpPulse {
                0% {
                    transform: scale(1);
                    box-shadow: 0 0 0 0 rgba(33, 150, 243, 0.7);
                }
                70% {
                    transform: scale(1.02);
                    box-shadow: 0 0 0 10px rgba(33, 150, 243, 0);
                }
                100% {
                    transform: scale(1);
                    box-shadow: 0 0 0 0 rgba(33, 150, 243, 0);
                }
            }

            @keyframes quickJumpBorderGlow {
                0%, 100% {
                    opacity: 0;
                }
                50% {
                    opacity: 1;
                }
            }

            /* ========== 返回顶部按钮样式 ========== */
            .back-to-top-btn {
                position: fixed;
                width: 50px;
                height: 50px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                border-radius: 50%;
                cursor: pointer;
                box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
                transition: all 0.3s ease;
                z-index: 999;
                opacity: 0;
                visibility: hidden;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 20px;
            }

            .back-to-top-btn.show {
                opacity: 1;
                visibility: visible;
            }

            .back-to-top-btn:hover {
                background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
                transform: translateY(-3px);
                box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
            }

            .back-to-top-btn:active {
                transform: translateY(-1px);
            }

            .back-to-top-btn i {
                transition: transform 0.3s ease;
            }

            .back-to-top-btn:hover i {
                transform: translateY(-2px);
            }

            /* 体检记录数量角标样式 */
            #exam-records-count-badge {
                background-color: white !important;
                color: #007bff !important;
                border: 1px solid #007bff;
                font-size: 11px;
                font-weight: 600;
                padding: 2px 6px;
                border-radius: 10px;
                line-height: 1;
            }
        `;

    document.head.appendChild(style);
  }

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    console.log("🎯 设置体检记录事件监听器");

    // 设置全局点击事件来关闭下拉框
    document.addEventListener('click', this.handleGlobalClick.bind(this));

    // 监听体检记录选项卡激活事件
    const examTab = document.querySelector('a[href="#exam-records-tab"]');
    console.log("📑 体检记录选项卡元素:", examTab);

    if (examTab) {
      // 只监听shown.bs.tab事件，这是Bootstrap选项卡的标准激活事件
      examTab.addEventListener("shown.bs.tab", () => {
        console.log("📋 体检记录选项卡被激活");
        this.loadExamRecordsData();

        // 重新计算已展开的卡片高度（修复从其他tab切换过来时高度不对的问题）
        setTimeout(() => {
          this.recalculateExpandedCardsHeight();
        }, 50);
      });
    }

    // 页面加载时自动加载体检记录数据，用于检查多条记录提醒
    console.log("🚀 页面加载时自动加载体检记录数据");
    // 使用setTimeout确保DOM完全渲染后再加载
    setTimeout(() => {
      this.loadExamRecordsData();
    }, 1000); // 延迟1秒确保页面完全加载
  }

  /**
   * 加载体检记录数据
   */
  async loadExamRecordsData() {
    // 防止重复加载
    if (this.isLoading) {
      console.log("⚠️ 体检记录正在加载中，跳过重复请求");
      return;
    }

    console.log("🔍 开始加载体检记录数据");
    console.log("🌐 当前URL:", window.location.href);

    this.isLoading = true; // 设置加载状态

    try {
      // 获取当前客户ID
      const urlParams = new URLSearchParams(window.location.search);
      const customerId =
        urlParams.get("customerId") || window.currentCustomerId;

      console.log("📋 URL参数:", Object.fromEntries(urlParams));
      console.log("👤 客户ID:", customerId);
      console.log("🌍 全局客户ID:", window.currentCustomerId);

      if (!customerId) {
        console.warn("⚠️ 未找到客户ID，使用模拟数据");
        this.renderFallbackExamData();
        return;
      }

      console.log("🚀 开始加载客户体检记录，客户ID:", customerId);

      // 直接调用基于客户ID的体检记录加载函数
      await this.loadAllPhysicalExamRecordsByCustomerId(customerId);
    } catch (error) {
      console.error("❌ 加载体检记录出错:", error);
      this.renderFallbackExamData();
    } finally {
      this.isLoading = false; // 重置加载状态
    }
  }

  /**
   * 获取当前订单ID
   */
  async getCurrentOrderId() {
    // 尝试从多个可能的位置获取订单ID
    const orderIdElement = document.getElementById("order-id");
    if (orderIdElement) {
      return orderIdElement.value;
    }

    // 从URL参数获取
    const urlParams = new URLSearchParams(window.location.search);
    let orderId = urlParams.get("orderId");
    if (orderId) {
      return orderId;
    }

    // 从全局变量获取
    if (window.currentOrderId) {
      return window.currentOrderId;
    }

    // 如果没有订单ID，但有客户ID，尝试获取该客户的第一个订单
    const customerId = urlParams.get("customerId") || window.currentCustomerId;
    if (customerId) {
      try {
        console.log(`基于客户ID ${customerId} 获取订单`);
        const response = await fetch(`/api/orders/by-customer/${customerId}`);
        if (response.ok) {
          const ordersData = await response.json();
          let orders = [];

          // 适配不同格式的API返回
          if (Array.isArray(ordersData)) {
            orders = ordersData;
          } else if (ordersData.data && Array.isArray(ordersData.data)) {
            orders = ordersData.data;
          } else if (
            ordersData.code === 200 &&
            ordersData.data &&
            Array.isArray(ordersData.data)
          ) {
            orders = ordersData.data;
          }

          // 过滤有效订单并按时间排序，取最新的订单
          const validOrders = orders
            .filter((order) => {
              return (
                order.Order_Code ||
                order.Order_Time ||
                order.pkg_name ||
                order.Check_Group_Name
              );
            })
            .sort((a, b) => {
              const dateA = a.Order_Time ? new Date(a.Order_Time) : new Date(0);
              const dateB = b.Order_Time ? new Date(b.Order_Time) : new Date(0);
              return dateB - dateA; // 最新的在前
            });

          if (validOrders.length > 0) {
            orderId = validOrders[0].ID;
            console.log(`找到客户${customerId}的最新订单ID: ${orderId}`);
            return orderId;
          }
        }
      } catch (error) {
        console.error("获取客户订单失败:", error);
      }
    }

    return null;
  }

  /**
   * 基于客户ID加载所有体检记录 - 采用与AdviceEdit_MedicalRecords.js相同的逻辑
   */
  async loadAllPhysicalExamRecordsByCustomerId(customerId) {
    try {
      console.log("🏥 开始加载体检记录，客户ID:", customerId);
      console.log("📦 容器元素:", this.container);

      if (!customerId) {
        console.error("未找到客户ID");
        if (this.container) {
          this.container.innerHTML =
            '<div class="alert alert-danger">未找到客户ID，无法加载体检记录</div>';
        }
        return;
      }

      // 检查是否已经加载过，避免重复加载
      if (this.container && this.container.dataset.loaded === "true") {
        console.log("✅ 体检记录已加载，跳过重复加载");
        return;
      }

      // 获取客户的所有订单
      console.log(`请求客户所有订单API: /api/orders/by-customer/${customerId}`);
      const allOrdersResponse = await fetch(
        `/api/orders/by-customer/${customerId}`
      );

      if (!allOrdersResponse.ok) {
        throw new Error(
          `获取客户所有订单失败: ${allOrdersResponse.status} ${allOrdersResponse.statusText}`
        );
      }

      // 解析订单数据，适配新格式 - 与AdviceEdit_MedicalRecords.js完全一致
      const allOrdersData = await allOrdersResponse.json();
      let allOrders = [];

      // 正确处理不同格式的返回数据
      if (Array.isArray(allOrdersData)) {
        allOrders = allOrdersData;
      } else if (allOrdersData.data && Array.isArray(allOrdersData.data)) {
        allOrders = allOrdersData.data;
      } else if (
        allOrdersData.code === 200 &&
        allOrdersData.data &&
        Array.isArray(allOrdersData.data)
      ) {
        // 处理带有code和message的新格式API响应
        allOrders = allOrdersData.data;
      }

      // 过滤掉可能混入的客户数据（有些API会将客户ID作为订单返回）
      allOrders = allOrders.filter((order) => {
        // 确保它是订单而不是客户ID
        return (
          order.Order_Code ||
          order.Order_Time ||
          order.pkg_name ||
          order.Check_Group_Name
        );
      });

      // 处理订单数据，确保pkg_name字段有值
      allOrders = allOrders.map((order) => {
        // 如果pkg_name为空，直接设置为"暂无套餐"
        if (!order.pkg_name) {
          order.pkg_name = "暂无套餐";
        }
        return order;
      });

      console.log("客户所有订单 (过滤后):", allOrders);

      // 处理没有订单的情况
      if (allOrders.length === 0) {
        if (this.container) {
          this.container.innerHTML =
            '<div class="alert alert-info">暂无体检记录数据</div>';
        }
        return;
      }

      // 请求体检记录数据
      console.log(
        `请求体检记录API: /api/physical-exam-record/by-customer/${customerId}`
      );
      const response = await fetch(
        `/api/physical-exam-record/by-customer/${customerId}`
      );

      if (!response.ok) {
        throw new Error(
          `获取体检记录失败: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log("通过客户ID获取的体检记录数据:", data);

      // 基于所有订单创建记录，确保每个订单都显示 - 与AdviceEdit_MedicalRecords.js完全一致
      const orderBasedRecords = allOrders.map((order) => {
        // 查找对应的体检记录
        const matchedRecord =
          data && data.length > 0
            ? data.find((record) => record.orderId === order.ID)
            : null;

        // 如果有匹配的体检记录，使用体检记录数据，否则使用订单数据创建基础记录
        return (
          matchedRecord || {
            ID: order.ID,
            userId: order.Customer_ID,
            orderId: order.ID,
            Order_ID: order.ID,
            exam_date: order.Order_Time,
            pkg_name: order.pkg_name || "暂无套餐",
            height: null,
            weight: null,
            bmi: null,
          }
        );
      });

      console.log("基于订单创建的完整记录:", orderBasedRecords);

      // 渲染体检记录
      await this.renderMultiPhysicalExamRecords(
        orderBasedRecords,
        allOrders,
        null
      );

      // 标记为已加载，避免重复加载
      if (this.container) {
        this.container.dataset.loaded = "true";
      }

      // 检查多条体检记录提醒
      if (typeof window.checkMultipleExamsAlert === 'function') {
        console.log('🔍 体检记录加载完成，检查多条体检记录提醒...');
        window.checkMultipleExamsAlert(orderBasedRecords);
      } else {
        console.warn('⚠️ checkMultipleExamsAlert 函数未定义');
      }
    } catch (error) {
      console.error("加载体检记录出错:", error);
      if (this.container) {
        this.container.innerHTML = `<div class="alert alert-danger">加载体检记录失败: ${error.message}</div>`;
      }
    }
  }

  /**
   * 加载客户的所有体检记录（基于订单ID - 保留原有接口）
   */
  async loadAllPhysicalExamRecords(orderId) {
    try {
      console.log("开始加载体检记录，订单ID:", orderId);

      // 检查是否已经加载过，避免重复加载
      if (this.container && this.container.dataset.loaded === "true") {
        console.log("体检记录已加载，跳过重复加载");
        return;
      }

      // 首先获取当前订单信息以获取客户ID
      console.log(`请求客户订单API: /api/orders/${orderId}`);
      let orderResponse = await fetch(`/api/orders/${orderId}`);
      debugger

      if (!orderResponse.ok) {
        throw new Error(
          `获取订单信息失败: ${orderResponse.status} ${orderResponse.statusText}`
        );
      }

      let orderData = await orderResponse.json();
      console.log("获取的订单数据:", orderData);

      // 适配不同格式的API返回
      let orderDetails;
      if (Array.isArray(orderData)) {
        orderDetails = orderData[0];
      } else if (orderData.data && Array.isArray(orderData.data)) {
        orderDetails = orderData.data[0];
      } else {
        orderDetails = orderData;
      }

      const customerId = orderDetails?.Customer_ID || orderDetails?.customer_id;

      if (!customerId) {
        throw new Error("未能从订单数据中获取客户ID");
      }

      console.log("提取的客户ID:", customerId);

      // 获取客户的所有订单
      console.log(`请求客户所有订单API: /api/orders/by-customer/${customerId}`);
      const allOrdersResponse = await fetch(
        `/api/orders/by-customer/${customerId}`
      );

      if (!allOrdersResponse.ok) {
        throw new Error(
          `获取客户所有订单失败: ${allOrdersResponse.status} ${allOrdersResponse.statusText}`
        );
      }

      // 解析订单数据，适配新格式
      const allOrdersData = await allOrdersResponse.json();
      let allOrders = [];

      if (Array.isArray(allOrdersData)) {
        allOrders = allOrdersData;
      } else if (allOrdersData.data && Array.isArray(allOrdersData.data)) {
        allOrders = allOrdersData.data;
      } else if (
        allOrdersData.code === 200 &&
        allOrdersData.data &&
        Array.isArray(allOrdersData.data)
      ) {
        allOrders = allOrdersData.data;
      }

      // 过滤订单数据并确保pkg_name字段
      allOrders = allOrders
        .filter((order) => {
          return (
            order.Order_Code ||
            order.Order_Time ||
            order.pkg_name ||
            order.Check_Group_Name
          );
        })
        .map((order) => {
          if (!order.pkg_name) {
            order.pkg_name = "暂无套餐";
          }
          return order;
        });

      console.log("客户所有订单 (过滤后):", allOrders);

      // 请求体检记录数据
      console.log(
        `请求体检记录API: /api/physical-exam-record/by-customer/${customerId}`
      );
      const response = await fetch(
        `/api/physical-exam-record/by-customer/${customerId}`
      );

      if (!response.ok) {
        throw new Error(
          `获取体检记录失败: ${response.status} ${response.statusText}`
        );
      }

      const data = await response.json();
      console.log("通过客户ID获取的体检记录数据:", data);

      // 基于所有订单创建记录
      const orderBasedRecords = allOrders.map((order) => {
        const matchedRecord =
          data && data.length > 0
            ? data.find((record) => record.orderId === order.ID)
            : null;

        return (
          matchedRecord || {
            ID: order.ID,
            userId: order.Customer_ID,
            orderId: order.ID,
            Order_ID: order.ID,
            exam_date: order.Order_Time,
            pkg_name: order.pkg_name || "暂无套餐",
            height: null,
            weight: null,
            bmi: null,
          }
        );
      });

      console.log("基于订单创建的完整记录:", orderBasedRecords);

      // 渲染体检记录
      await this.renderMultiPhysicalExamRecords(
        orderBasedRecords,
        allOrders,
        orderId
      );

      // 标记为已加载
      if (this.container) {
        this.container.dataset.loaded = "true";
      }

      // 检查多条体检记录提醒
      if (typeof window.checkMultipleExamsAlert === 'function') {
        console.log('🔍 体检记录加载完成，检查多条体检记录提醒...');
        window.checkMultipleExamsAlert(orderBasedRecords);
      } else {
        console.warn('⚠️ checkMultipleExamsAlert 函数未定义');
      }
    } catch (error) {
      console.error("加载体检记录出错:", error);
      if (this.container) {
        this.container.innerHTML = `<div class="alert alert-danger">加载体检记录失败: ${error.message}</div>`;
      }
    }
  }

  /**
   * 获取当前客户数据
   */
  getCurrentCustomer() {
    // 优先从当前加载的客户数据获取
    if (window.currentCustomer) {
      return window.currentCustomer;
    }

    // 如果有客户ID但没有当前客户数据，从API获取
    if (window.currentCustomerId && !window.currentCustomer) {
      // 这里应该从API获取客户数据，但为了避免async问题，返回null
      console.warn('需要从API加载客户数据');
      return null;
    }

    return null;
  }


  /**
   * 渲染多个体检记录 - 采用与AdviceEdit_MedicalRecords.js相同的逻辑
   */
  async renderMultiPhysicalExamRecords(records, orders, currentOrderId) {
    if (!this.container) return;

    // 清空容器
    this.container.innerHTML = "";

    console.log(
      "📋 开始渲染体检记录，记录数:",
      records?.length,
      "订单数:",
      orders?.length
    );

    // 如果没有记录，显示提示信息
    if (!records || records.length === 0) {
      this.container.innerHTML =
        '<div class="alert alert-info">暂无体检记录数据</div>';
      return;
    }

    // 由于传入的records已经是基于订单创建的，每个record对应一个order，直接渲染
    // 按日期排序，最新的在前面 - 与AdviceEdit_MedicalRecords.js完全一致
    const sortedRecords = records.sort((a, b) => {
      const dateA = a.exam_date ? new Date(a.exam_date) : new Date(0);
      const dateB = b.exam_date ? new Date(b.exam_date) : new Date(0);
      return dateB - dateA;
    });

    console.log("📅 按日期排序后的记录:", sortedRecords);

    // 转换为原有格式并渲染
    for (let i = 0; i < sortedRecords.length; i++) {
      const record = sortedRecords[i];
      const order = orders.find((o) => o.ID === record.orderId) || {
        ID: record.orderId,
        pkg_name: record.pkg_name,
        Order_Time: record.exam_date,
        Order_Code: "",
        data_source_name: "未知医院",
      };

      console.log(`🏥 处理第${i + 1}个记录:`, {
        recordId: record.ID,
        orderId: order.ID,
        pkgName: order.pkg_name,
        examDate: record.exam_date,
      });

      // 获取医院信息和报告信息（hospitalName 仅作为回退，不会直接显示为卡片内容，除非需要）
      const hospitalName = await this.getHospitalName(order);
      const reportInfo = await this.getReportInfo(order.ID);

      // 获取诊断情况
      const diagnosisData = await this.getDiagnosisData(order.ID);

      // 如订单来源的数据可能未包含 bizType/subBizType 等字段，
      // 这里尝试拉取订单详情以补全字段（接口返回可能包含更多字段）
      try {
        const detailRespForOrder = await fetch(`/api/orders/${order.ID}`);
        if (detailRespForOrder.ok) {
          const detailData = await detailRespForOrder.json();
          const detailInfo = Array.isArray(detailData)
            ? detailData[0] || {}
            : detailData.data && Array.isArray(detailData.data)
              ? detailData.data[0] || {}
              : detailData;
          // 补全可能缺失的字段
          order.Check_Group_Name = order.Check_Group_Name || detailInfo.Check_Group_Name || detailInfo.check_group_name || null;
          order.bizType = order.bizType || detailInfo.bizType || detailInfo.BizType || detailInfo.biz_type || null;
          order.subBizType = order.subBizType || detailInfo.subBizType || detailInfo.SubBizType || detailInfo.sub_biz_type || null;
        } else {
          console.debug(`Fetch order details failed for ${order.ID}: ${detailRespForOrder.status}`);
        }
      } catch (e) {
        console.debug('Error fetching order details for order.ID=' + order.ID, e && e.message ? e.message : e);
      }

      // 转换为原有的exam对象格式
      const examData = {
        id: order.ID,
        packageName: order.pkg_name || "暂无套餐",
        // 标准化并优先使用团检单位/体检类型字段，兼容多种返回字段名
        groupName:
          order.Check_Group_Name ||
          order.check_group_name ||
          order.checkGroupName ||
          order.groupName ||
          null,
        // 体检类型与体检类别（可选，兼容不同命名）
        bizType:
          order.bizType ||
          order.BizType ||
          order.biz_type ||
          null,
        subBizType:
          order.subBizType ||
          order.SubBizType ||
          order.sub_biz_type ||
          order.subBizType ||
          null,
        // hospital 字段仅作为显示团检单位（如果有），否则为空（以便上层决定是否显示医院名或隐藏）
        hospital: order.Check_Group_Name || order.check_group_name || null,
        // 原始订单对象，供渲染时备用（兼容不同字段命名）
        rawOrder: order,
        examDate: order.Order_Time
          ? new Date(order.Order_Time).toLocaleDateString("zh-CN")
          : "未知日期",
        orderNo: order.Order_Code || "无订单号",
        status: "已完成",
        reportUrls: reportInfo.hasReport ? reportInfo.urls : [],
        positiveIndicators: diagnosisData, // 诊断情况作为阳性指标
        // 添加体检记录的体格测量数据
        physicalData: {
          height: record.height,
          weight: record.weight,
          bmi: record.bmi,
          systolic_pressure: record.systolic_pressure,
          diastolic_pressure: record.diastolic_pressure,
          waist: record.waist,
          hip: record.hip,
          bust: record.bust,
        },
      };
      // 调试日志：只打印关键字段并列出订单键，避免直接打印整个对象导致控制台错误
      try {
        const debugOrderFields = {
          ID: order.ID,
          Check_Group_Name:
            order.Check_Group_Name || order.check_group_name || order.groupName || null,
          bizType: order.bizType || order.BizType || order.biz_type || null,
          subBizType:
            order.subBizType || order.SubBizType || order.sub_biz_type || null,
          Order_Type: order.Order_Type || order.orderType || null,
          pkg_name: order.pkg_name || null,
        };
        const orderKeys = Object.keys(order || {}).slice(0, 100);
        console.log(`🧭 Debug Order fields for order.ID=${order.ID}:`, debugOrderFields, "keys:", orderKeys);
      } catch (e) {
        console.log("🧭 Debug Order fields - failed to read order keys:", e && e.message ? e.message : e);
      }
      console.log("📝 生成的examData:", {
        id: examData.id,
        packageName: examData.packageName,
        groupName: examData.groupName,
        bizType: examData.bizType,
        subBizType: examData.subBizType,
      });

      // 使用原有的renderExamCard函数，传入索引以判断是否是第一条记录
      const examCardHTML = this.renderExamCard(examData, i);
      this.container.insertAdjacentHTML("beforeend", examCardHTML);

      // 异步加载检查项目数据
      this.loadExamItemsForRecord(examData.id);
    }

    console.log(
      "✅ 体检记录渲染完成，总共渲染了",
      sortedRecords.length,
      "条记录"
    );

    // 更新体检记录数量角标
    this.updateExamRecordsCountBadge(sortedRecords.length);

    // 自动展开第一个体检记录
    if (sortedRecords.length > 0) {
      setTimeout(() => {
        const firstCard = this.container.querySelector('.collapse-card');
        if (firstCard) {
          const firstCardHeader = firstCard.querySelector('.collapse-card-header');
          const firstCardBody = firstCard.querySelector('.collapse-card-body');
          const firstCardToggle = firstCard.querySelector('.collapse-toggle');

          if (firstCardHeader && firstCardBody && firstCardToggle) {
            firstCardHeader.classList.add('expanded');
            firstCardBody.classList.add('expanded');
            firstCardToggle.classList.add('expanded');
            firstCardBody.style.maxHeight = firstCardBody.scrollHeight + 'px';
            console.log('✅ 第一个体检记录已自动展开');
          }
        }
      }, 100);
    }
  }

  /**
   * 更新体检记录数量角标
   */
  updateExamRecordsCountBadge(count) {
    const badge = document.getElementById('exam-records-count-badge');
    if (badge) {
      badge.textContent = count;
      if (count > 0) {
        badge.style.display = 'inline-block';
        console.log(`✅ 体检记录数量角标已更新: ${count}`);
      } else {
        badge.style.display = 'none';
      }
    }
  }

  /**
   * 重新计算已展开卡片的高度
   * 用于修复从其他tab切换过来时，已展开的卡片高度不正确的问题
   */
  recalculateExpandedCardsHeight() {
    if (!this.container) return;

    const expandedCards = this.container.querySelectorAll('.collapse-card-body.expanded');
    expandedCards.forEach(cardBody => {
      // 重新计算并设置maxHeight
      cardBody.style.maxHeight = cardBody.scrollHeight + 'px';
    });

    if (expandedCards.length > 0) {
      console.log(`✅ 重新计算了 ${expandedCards.length} 个已展开卡片的高度`);
    }
  }

  /**
   * 获取医院名称
   */
  async getHospitalName(order) {
    try {
      if (order.data_source_name) {
        return order.data_source_name;
      }

      // 如果订单中没有医院信息，尝试从API获取
      const orderResponse = await fetch(`/api/orders/${order.ID}`);
      if (orderResponse.ok) {
        const orderData = await orderResponse.json();
        const orderInfo = Array.isArray(orderData)
          ? orderData[0] || {}
          : orderData.data && Array.isArray(orderData.data)
            ? orderData.data[0] || {}
            : orderData;
        return orderInfo.data_source_name || "未知医院";
      }
    } catch (error) {
      console.error("获取医院信息失败:", error);
    }
    return "未知医院";
  }

  /**
   * 获取电子报告信息
   */
  async getReportInfo(orderId) {
    try {
      const reportResponse = await fetch(`/api/orders/report/${orderId}`);
      if (reportResponse.ok) {
        const reportData = await reportResponse.json();
        // 支持单个URL和多个URL两种格式
        if (reportData && reportData.reportUrls && Array.isArray(reportData.reportUrls) && reportData.reportUrls.length > 0) {
          return {
            hasReport: true,
            urls: reportData.reportUrls,
          };
        } else if (reportData && reportData.reportUrl) {
          return {
            hasReport: true,
            urls: [reportData.reportUrl],
          };
        }
      }
    } catch (error) {
      console.error("获取报告信息失败:", error);
    }
    return {
      hasReport: false,
      urls: [],
    };
  }

  /**
   * 获取诊断数据
   */
  async getDiagnosisData(orderId) {
    try {
      const orderResponse = await fetch(`/api/orders/${orderId}`);
      if (orderResponse.ok) {
        const orderData = await orderResponse.json();
        const orderInfo = Array.isArray(orderData)
          ? orderData[0] || {}
          : orderData.data && Array.isArray(orderData.data)
            ? orderData.data[0] || {}
            : orderData;

        // 获取诊断情况 - 使用新的summaries数组格式
        const summaries = orderInfo.summaries || [];

        if (summaries.length > 0) {
          // 转换为原有格式，并添加summaryId、isCritical和sort
          return summaries
            .filter(summary => summary.diagnosisName && summary.diagnosisName.trim())
            .map((summary) => ({
              name: summary.diagnosisName,
              value: summary.isCritical === 1 ? "重要结果" : "阳性",
              note: "请注意相关指标",
              interpretation: "建议咨询医生获取详细解释",
              summaryId: summary.summaryId,
              isCritical: summary.isCritical,
              sort: summary.sort
            }));
        }
      }
    } catch (error) {
      console.error("获取诊断数据失败:", error);
    }
    return [];
  }

  /**
   * 为特定记录加载检查项目
   */
  async loadExamItemsForRecord(orderId) {
    try {
      const container = document.getElementById(`exam-items-${orderId}`);
      if (!container) return;

      // 获取检查项目
      const examsResponse = await fetch(`/api/exam/by-order/${orderId}`);
      const detailsResponse = await fetch(
        `/api/exam-details/by-order/${orderId}`
      );

      let exams = [];
      let details = [];

      if (examsResponse.ok) {
        exams = await examsResponse.json();
      }

      if (detailsResponse.ok) {
        details = await detailsResponse.json();
      }

      if (exams.length === 0) {
        container.innerHTML =
          '<div class="text-muted text-center py-3">暂无检查项目数据</div>';
        return;
      }

      // 按照项目分组详情数据
      const detailsByExam = {};
      if (details && details.length > 0) {
        details.forEach((detail) => {
          const examId = detail.Exam_Main_ID;
          if (!detailsByExam[examId]) {
            detailsByExam[examId] = [];
          }
          detailsByExam[examId].push(detail);
        });
      }

      // 分离影像检查和常规检查
      const { imagingExams, regularExams } = this.separateImagingExams(exams, detailsByExam);

      // 渲染检查项目 - 先常规检查,后影像检查
      let html = "";

      // 1. 渲染检查项目情况区块（不含影像类）
      if (regularExams.length > 0) {
        html += `
          <div class="detail-section" id="regular-${orderId}">
            <div class="detail-section-title">
              <i class="fas fa-stethoscope"></i>
              检查项目情况
            </div>
        `;
        regularExams.forEach((exam) => {
          const examId = exam.ID;
          const examDetails = detailsByExam[examId] || [];
          html += this.renderExamCategory(exam, examDetails);
        });
        html += `</div>`;
      }

      // 2. 渲染影像检查情况区块
      if (imagingExams.length > 0) {
        html += `
          <div class="detail-section" id="imaging-${orderId}">
            <div class="detail-section-title">
              <i class="fas fa-x-ray"></i>
              影像检查情况
            </div>
        `;
        imagingExams.forEach((exam) => {
          const examId = exam.ID;
          const examDetails = detailsByExam[examId] || [];
          html += this.renderExamCategory(exam, examDetails);
        });
        html += `</div>`;
      }

      container.innerHTML = html;
    } catch (error) {
      console.error("加载检查项目失败:", error);
      const container = document.getElementById(`exam-items-${orderId}`);
      if (container) {
        container.innerHTML =
          '<div class="text-danger text-center py-3">检查项目加载失败</div>';
      }
    }
  }

  /**
   * 渲染单个检查项目分类
   */
  renderExamCategory(exam, details) {
    const reportButton = exam.ReportURL
      ? `<div style="margin-left: 10px; display: inline-block;">${this.createReportDropdown(exam.ReportURL, true)}</div>`
      : "";

    let itemsHTML = "";

    if (details.length === 0) {
      itemsHTML = '<div class="text-muted">暂无详细数据</div>';
    } else {
      console.log(exam.Exam_Name, details, 'details')

      // 使用统一的 isImagingType 方法判断
      const isImagingExam = this.isImagingType(details);

      // 调试信息
      console.log('检查项目判断:', {
        examName: exam.Exam_Name,
        detailsLength: details.length,
        itemName: details[0]?.Item_Name,
        unit: details[0]?.Unit,
        textValue: details[0]?.Text_Value?.substring(0, 50),
        diagnosis: details[0]?.Diagnosis,
        isImagingExam: isImagingExam
      });

      if (isImagingExam) {
        // 影像类型显示 Text_Value 和 Diagnosis 字段（均可能存在）
        const textValue = details[0].Text_Value || "";
        const diagnosis = details[0].Diagnosis || "";

        itemsHTML = `
          <div class="imaging-result">
            <div class="imaging-content">
              ${textValue ? `
                <div class="imaging-section">
                  <div class="imaging-label">影像描述</div>
                  <div class="imaging-text">${this.formatImagingText(textValue)}</div>
                </div>
              ` : ''}
              ${diagnosis ? `
                <div class="imaging-section">
                  <div class="imaging-label">影像诊断结果</div>
                  <div class="imaging-text">${this.formatImagingText(diagnosis)}</div>
                </div>
              ` : ''}
            </div>
          </div>
        `;
      } else {
        // 常规检查显示表格
        const sortedDetails = details.sort((a, b) => {
          const sortA = a.Sort !== undefined ? a.Sort : 999;
          const sortB = b.Sort !== undefined ? b.Sort : 999;
          return sortA - sortB;
        });

        // 添加表头
        itemsHTML = `
                    <div class="exam-items-container">
                        <div class="exam-items-header">
                            <div class="exam-header-item">检查项目</div>
                            <div class="exam-header-item">检测结果</div>
                            <div class="exam-header-item">单位</div>
                            <div class="exam-header-item">参考范围</div>
                            <div class="exam-header-item">状态</div>
                        </div>
                        <div class="exam-items-grid">
                `;

        sortedDetails.forEach((detail) => {
          const itemName = detail.Item_Name || "";
          // 优先使用 Text_Value，为空时使用 Diagnosis
          const textValue = detail.Text_Value || detail.Diagnosis || "";
          const unit = detail.Unit || "";
          const refRange = detail.Ref_Range || "";
          const resultFlag = detail.Result_Flag || "";
          const isRisk = detail.Is_Risk || false;

          const statusClass = this.getStatusClass(resultFlag, isRisk);
          const statusText = this.getStatusText(resultFlag);

          // 如果是异常且有Result_Flag值，整行变红
          const rowClass =
            resultFlag && isRisk === true
              ? "exam-item abnormal-row"
              : "exam-item";

          itemsHTML += `
                        <div class="${rowClass}">
                            <div class="exam-item-name">${itemName}</div>
                            <div class="exam-item-value">${textValue}</div>
                            <div class="exam-item-unit">${unit}</div>
                            <div class="exam-item-reference">${refRange}</div>
                            <div class="exam-item-status ${statusClass}">${statusText}</div>
                        </div>
                    `;
        });

        itemsHTML += `
                        </div>
                    </div>
                `;
      }
    }

    return `
            <div class="exam-category">
                <div class="category-title exam-category-title">
                    ${exam.Exam_Name || "未知检查项目"}
                    ${reportButton}
                </div>
                ${itemsHTML}
            </div>
        `;
  }

  /**
   * 降级渲染函数 - 当主要函数不可用时使用
   */
  renderFallbackExamData() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="no-exams-message">
        <i class="fas fa-clipboard-list"></i>
        <div style="font-size: 16px; font-weight: 500; margin-bottom: 8px;">暂无体检记录</div>
        <div style="font-size: 14px; opacity: 0.7;">当前客户尚未上传体检记录</div>
      </div>
    `;
  }

  /**
   * 构建单个体检记录的内容
   */
  async buildExamRecordContent(record, orderId) {
    try {
      console.log(`开始构建体检记录内容，订单ID: ${orderId}，记录:`, record);

      // 获取订单信息
      console.log(`请求订单API: /api/orders/${orderId}`);
      const orderResponse = await fetch(`/api/orders/${orderId}`);
      if (!orderResponse.ok) {
        console.error(
          `获取订单信息失败: ${orderResponse.status} ${orderResponse.statusText}`
        );
        return this.buildBasicContentFromRecord(record);
      }

      const orderData = await orderResponse.json();
      console.log(`订单 ${orderId} 数据:`, orderData);

      // 适配不同格式的API返回
      const orderInfo = Array.isArray(orderData)
        ? orderData[0] || {}
        : orderData.data && Array.isArray(orderData.data)
          ? orderData.data[0] || {}
          : orderData;

      // 获取诊断情况 - 使用新的summaries数组格式
      const summaries = orderInfo.summaries || [];

      // 从summaries数组中提取诊断信息
      const diagnosisArray = summaries.map(summary => ({
        name: summary.diagnosisName,
        summaryId: summary.summaryId
      })).filter(item => item.name && item.name.trim());

      // 获取检查项目
      let exams = [];
      let details = [];

      try {
        const examsResponse = await fetch(`/api/exam/by-order/${orderId}`);
        if (examsResponse.ok) {
          exams = await examsResponse.json();
          console.log(`订单${orderId}的检查项目数据:`, exams);
        }

        const detailsResponse = await fetch(
          `/api/exam-details/by-order/${orderId}`
        );
        if (detailsResponse.ok) {
          details = await detailsResponse.json();
          console.log(`订单${orderId}的检查项目详情数据:`, details);
        }
      } catch (error) {
        console.error(`获取检查项目数据出错 (orderId: ${orderId}):`, error);
      }

      // 检查项目是否存在
      const hasExams = exams && exams.length > 0;
      console.log(`订单${orderId}的检查项目数量:`, exams.length);

      // 构建HTML - 使用原有的样式结构
      let html = `
                <!-- 诊断情况 -->
                <div class="detail-section">
                    <h6 class="detail-section-title">
                        <i class="fas fa-stethoscope text-danger"></i>
                        诊断情况
                    </h6>
                    <div class="diagnosis-list">
                        ${diagnosisArray.length > 0
          ? diagnosisArray
            .map(
              (item) =>
                `<span class="badge bg-danger-soft text-danger me-1 mb-1" data-summary-id="${item.summaryId}">${item.name}</span>`
            )
            .join("")
          : '<span class="text-muted">暂无诊断信息</span>'
        }
                    </div>
                </div>
                
                <!-- 体格测量 -->
                <div class="detail-section">
                    <h6 class="detail-section-title">
                        <i class="fas fa-ruler text-info"></i>
                        体格测量
                    </h6>
                    <div class="measurements-grid">
                        <div class="measurement-item">
                            <div class="measurement-label">身高</div>
                            <div class="measurement-value">${record.height || "--"} <span class="unit">cm</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">体重</div>
                            <div class="measurement-value">${record.weight || "--"} <span class="unit">kg</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">BMI</div>
                            <div class="measurement-value">${record.bmi || "--"}</div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">血压</div>
                            <div class="measurement-value">
                                ${record.systolic_pressure || "--"}/${record.diastolic_pressure || "--"} <span class="unit">mmHg</span>
                            </div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">腰围</div>
                            <div class="measurement-value">${record.waist || "--"} <span class="unit">cm</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">臀围</div>
                            <div class="measurement-value">${record.hip || "--"} <span class="unit">cm</span></div>
                        </div>
                        <div class="measurement-item">
                            <div class="measurement-label">胸围</div>
                            <div class="measurement-value">${record.bust || "--"} <span class="unit">cm</span></div>
                        </div>
                    </div>
                </div>
            `;

      // 添加检查项目
      html += `
                <!-- 检查项目 -->
                <div class="detail-section">
                    <h6 class="detail-section-title">
                        <i class="fas fa-microscope text-success"></i>
                        检查项目
                    </h6>
                    <div class="exam-items-container">
            `;

      if (hasExams) {
        // 按照项目分组详情数据
        const detailsByExam = {};
        if (details && details.length > 0) {
          details.forEach((detail) => {
            const examId = detail.Exam_Main_ID;
            if (!detailsByExam[examId]) {
              detailsByExam[examId] = [];
            }
            detailsByExam[examId].push(detail);
          });
        }

        // 渲染每个检查项目
        exams.forEach((exam) => {
          const examId = exam.ID;
          const examDetails = detailsByExam[examId] || [];

          // 判断检查类型
          const isImagingExam = this.isImagingType(examDetails);

          if (isImagingExam) {
            // 渲染影像类型检查（如肝胆脾检查）
            html += this.renderImagingExamWithStyles(exam, examDetails);
          } else {
            // 渲染常规检查（如血常规）
            html += this.renderRegularExamWithStyles(exam, examDetails);
          }
        });
      } else {
        // 没有检查项目数据，显示提示信息
        html += `<div class="text-muted text-center py-3">暂无检查项目数据</div>`;
      }

      html += `
                    </div>
                </div>
            `;

      return html;
    } catch (error) {
      console.error("构建体检记录内容出错:", error);
      return `<div class="alert alert-danger">加载体检记录详情失败: ${error.message}</div>`;
    }
  }

  /**
   * 从记录中构建基本内容（当无法获取订单信息时使用）
   */
  buildBasicContentFromRecord(record) {
    return `
            <!-- 体格测量 -->
            <div class="physical-measurements-container">
                <h3>体格测量</h3>
                <div class="row">
                    <div class="col-lg-3 col-md-4 col-6 mb-3">
                        <div class="measurement-item">
                            <div class="measurement-label">身高</div>
                            <div class="measurement-value">${record.height || "--"} <span class="unit">cm</span></div>
                        </div>
                    </div>
                    <div class="col-lg-3 col-md-4 col-6 mb-3">
                        <div class="measurement-item">
                            <div class="measurement-label">体重</div>
                            <div class="measurement-value">${record.weight || "--"} <span class="unit">kg</span></div>
                        </div>
                    </div>
                    <div class="col-lg-3 col-md-4 col-6 mb-3">
                        <div class="measurement-item">
                            <div class="measurement-label">BMI</div>
                            <div class="measurement-value">${record.bmi || "--"}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
  }


  /**
   * 判断是否为影像类型检查
   */
  isImagingType(details) {
    // 影像类型：
    // 1. 单条明细，或多条明细但只有第一个有数据
    // 2. 第一条有 Text_Value 或 Diagnosis 字段
    // 3. 第一条的 Unit 和 Ref_Range 为空（影像检查通常没有单位和参考范围）
    // 4. 其他明细（如果有）都是空的（Item_Name、Text_Value、Diagnosis等都为空）

    if (!details || details.length === 0) {
      return false;
    }

    const firstDetail = details[0];

    // 检查第一条是否符合影像检查特征
    const firstIsImaging =
      firstDetail &&
      (firstDetail.Unit === null || firstDetail.Unit === "") &&
      (firstDetail.Ref_Range === null || firstDetail.Ref_Range === "") &&
      ((firstDetail.Text_Value && firstDetail.Text_Value.trim() !== "") ||
        (firstDetail.Diagnosis && firstDetail.Diagnosis.trim() !== ""));

    if (!firstIsImaging) {
      return false;
    }

    // 如果只有一条明细，直接返回 true
    if (details.length === 1) {
      return true;
    }

    // 如果有多条明细，检查其他明细是否都是空的
    for (let i = 1; i < details.length; i++) {
      const detail = details[i];
      if (!detail) continue;

      // 检查是否有任何有效数据
      const hasItemName = detail.Item_Name && detail.Item_Name.trim() !== "";
      const hasTextValue = detail.Text_Value && detail.Text_Value.trim() !== "";
      const hasDiagnosis = detail.Diagnosis && detail.Diagnosis.trim() !== "";
      const hasValue = detail.Value && detail.Value.trim() !== "";

      // 如果有任何有效数据，说明不是纯空记录
      if (hasItemName || hasTextValue || hasDiagnosis || hasValue) {
        return false;
      }
    }

    // 所有其他明细都是空的，认为是影像检查
    return true;
  }

  /**
   * 渲染影像类型检查
   */
  renderImagingExam(exam, details) {
    const detail = details[0] || {};
    const textValue = detail.Text_Value || "";
    const diagnosis = detail.Diagnosis || "";

    // 添加电子报告下拉框，如果有URL的话
    const reportButton = exam.ReportURL
      ? `<div class="ms-2" style="display: inline-block;">${this.createReportDropdown(exam.ReportURL, true)}</div>`
      : "";

    return `
            <div class="exam-item">
                <div class="exam-item-header" style="cursor:pointer">
                    <div class="d-flex justify-content-between align-items-center w-100">
                        <h5 class="exam-item-title mb-0">${exam.Exam_Name || "未知检查项目"}</h5>
                        <div class="d-flex align-items-center">
                            ${reportButton}
                            <i class="fas fa-chevron-up toggle-icon ms-2"></i>
                        </div>
                    </div>
                </div>
                <div class="exam-item-content">
                    ${textValue ? `
                        <div class="imaging-section">
                            <div class="imaging-label">影像描述</div>
                            <div class="imaging-text">${this.formatImagingText(textValue)}</div>
                        </div>
                    ` : ''}
                    ${diagnosis ? `
                        <div class="imaging-section">
                            <div class="imaging-label">影像诊断结果</div>
                            <div class="imaging-text">${this.formatImagingText(diagnosis)}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
  }

  /**
   * 格式化影像检查文本
   */
  formatImagingText(text) {
    const raw = typeof text === "string" ? text : "";
    if (!raw) return "";
    const normalized = raw
      .replace(/\r\n|\r|\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n");
    return normalized
      .split("\n")
      .map((line) => this.escapeHtml(line))
      .join("<br>");
  }

  escapeHtml(input) {
    const value = typeof input === "string" ? input : "";
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return value.replace(/[&<>"']/g, (m) => map[m]);
  }

  /**
   * 渲染常规检查
   */
  renderRegularExam(exam, details) {
    if (!details || details.length === 0) {
      // 添加电子报告下拉框，如果有URL的话
      const reportButton = exam.ReportURL
        ? `<div class="ms-2" style="display: inline-block;">${this.createReportDropdown(exam.ReportURL, true)}</div>`
        : "";

      return `
                <div class="exam-item">
                    <div class="exam-item-header" style="cursor:pointer">
                        <div class="d-flex justify-content-between align-items-center w-100">
                            <h5 class="exam-item-title mb-0">${exam.Exam_Name || "未知检查项目"}</h5>
                            <div class="d-flex align-items-center">
                                ${reportButton}
                                <i class="fas fa-chevron-up toggle-icon ms-2"></i>
                            </div>
                        </div>
                    </div>
                    <div class="exam-item-content">
                        <div class="alert alert-info">暂无详细数据</div>
                    </div>
                </div>
            `;
    }

    // 按照Sort字段排序详情，如果没有Sort字段则保持原顺序
    const sortedDetails = [...details].sort((a, b) => {
      const sortA = a.Sort !== undefined ? a.Sort : 999;
      const sortB = b.Sort !== undefined ? b.Sort : 999;
      return sortA - sortB;
    });

    // 构建表格HTML
    let tableHtml = `
            <table class="exam-detail-table">
                <thead>
                    <tr>
                        <th style="width: 20%">检查项目</th>
                        <th style="width: 40%">检测结果</th>
                        <th style="width: 10%">单位</th>
                        <th style="width: 20%">参考范围</th>
                        <th style="width: 10%">状态</th>
                    </tr>
                </thead>
                <tbody>
        `;

    // 添加表格行
    sortedDetails.forEach((detail) => {
      const itemName = detail.Item_Name || "";
      const textValue = detail.Text_Value || "";
      const unit = detail.Unit || "";
      const refRange = detail.Ref_Range || "";
      const resultFlag = detail.Result_Flag || "";
      const isRisk = detail.Is_Risk || false;

      tableHtml += `
                <tr>
                    <td>${itemName}</td>
                    <td>${textValue}</td>
                    <td>${unit}</td>
                    <td>${refRange}</td>
                    <td class="${this.getStatusClass(resultFlag, isRisk)}">${this.getStatusText(resultFlag)}</td>
                </tr>
            `;
    });

    tableHtml += `
                </tbody>
            </table>
        `;

    // 添加电子报告下拉框，如果有URL的话
    const reportButton = exam.ReportURL
      ? `<div class="ms-2" style="display: inline-block;">${this.createReportDropdown(exam.ReportURL, true)}</div>`
      : "";

    return `
            <div class="exam-item">
                <div class="exam-item-header" style="cursor:pointer">
                    <div class="d-flex justify-content-between align-items-center w-100">
                        <h5 class="exam-item-title mb-0">${exam.Exam_Name || "未知检查项目"}</h5>
                        <div class="d-flex align-items-center">
                            ${reportButton}
                            <i class="fas fa-chevron-up toggle-icon ms-2"></i>
                        </div>
                    </div>
                </div>
                <div class="exam-item-content">
                    ${tableHtml}
                </div>
            </div>
        `;
  }

  /**
   * 获取状态文本 - Result_Flag是纯文本，直接显示
   */
  getStatusText(resultFlag) {
    return resultFlag || "";
  }

  /**
   * 获取状态CSS类 - 只根据Is_Risk判断
   */
  getStatusClass(resultFlag, isRisk) {
    // 如果Result_Flag没有值，不显示颜色
    if (!resultFlag) {
      return "";
    }

    // Is_Risk为true就是阳性（异常），false就是阴性（正常）
    if (isRisk === true) {
      return "status-abnormal"; // 阳性 - 红色
    } else {
      return "status-normal"; // 阴性 - 绿色
    }
  }

  /**
   * 渲染影像类型检查（带样式）
   */
  renderImagingExamWithStyles(exam, details) {
    const detail = details[0] || {};
    const textValue = detail.Text_Value || "";
    const diagnosis = detail.Diagnosis || "";

    return `
            <div class="exam-sub-item mb-3">
                <div class="exam-sub-header">
                    <h7 class="exam-sub-title">${exam.Exam_Name || "未知检查项目"}</h7>
                    ${exam.ReportURL
        ? this.createReportDropdown(exam.ReportURL, true)
        : ""
      }
                </div>
                <div class="exam-sub-content">
                    <div class="imaging-result">
                        <div class="imaging-content">
                            ${textValue ? `
                                <div class="imaging-section">
                                    <div class="imaging-label">影像描述</div>
                                    <div class="imaging-text">${this.formatImagingText(textValue)}</div>
                                </div>
                            ` : ''}
                            ${diagnosis ? `
                                <div class="imaging-section">
                                    <div class="imaging-label">影像诊断结果</div>
                                    <div class="imaging-text">${this.formatImagingText(diagnosis)}</div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
  }

  /**
   * 渲染常规检查（带样式）
   */
  renderRegularExamWithStyles(exam, details) {
    if (!details || details.length === 0) {
      return `
                <div class="exam-sub-item mb-3">
                    <div class="exam-sub-header">
                        <h7 class="exam-sub-title">${exam.Exam_Name || "未知检查项目"}</h7>
                        ${exam.ReportURL
          ? this.createReportDropdown(exam.ReportURL, true)
          : ""
        }
                    </div>
                    <div class="exam-sub-content">
                        <div class="text-muted">暂无详细数据</div>
                    </div>
                </div>
            `;
    }

    // 按照Sort字段排序详情
    const sortedDetails = [...details].sort((a, b) => {
      const sortA = a.Sort !== undefined ? a.Sort : 999;
      const sortB = b.Sort !== undefined ? b.Sort : 999;
      return sortA - sortB;
    });

    // 构建检查结果表格
    let tableHtml = `
            <table class="table table-sm exam-results-table">
                <thead>
                    <tr>
                        <th>检查项目</th>
                        <th>检测结果</th>
                        <th>单位</th>
                        <th>参考范围</th>
                        <th>状态</th>
                    </tr>
                </thead>
                <tbody>
        `;

    sortedDetails.forEach((detail) => {
      const itemName = detail.Item_Name || "";
      const textValue = detail.Text_Value || "";
      const unit = detail.Unit || "";
      const refRange = detail.Ref_Range || "";
      const resultFlag = detail.Result_Flag || "";
      const isRisk = detail.Is_Risk || false;

      tableHtml += `
                <tr>
                    <td>${itemName}</td>
                    <td><strong>${textValue}</strong></td>
                    <td>${unit}</td>
                    <td>${refRange}</td>
                    <td>
                        <span class="badge ${this.getStatusBadgeClass(resultFlag, isRisk)}">
                            ${this.getStatusText(resultFlag)}
                        </span>
                    </td>
                </tr>
            `;
    });

    tableHtml += `
                </tbody>
            </table>
        `;

    return `
            <div class="exam-sub-item mb-3">
                <div class="exam-sub-header">
                    <h7 class="exam-sub-title">${exam.Exam_Name || "未知检查项目"}</h7>
                    ${exam.ReportURL
        ? this.createReportDropdown(exam.ReportURL, true)
        : ""
      }
                </div>
                <div class="exam-sub-content">
                    ${tableHtml}
                </div>
            </div>
        `;
  }

  /**
   * 获取状态徽章CSS类
   */
  getStatusBadgeClass(resultFlag, isRisk) {
    // 如果Result_Flag没有值，不显示颜色
    if (!resultFlag) {
      return "";
    }

    // Is_Risk为true就是阳性（异常），false就是阴性（正常）
    if (isRisk === true) {
      return "bg-danger"; // 阳性 - 红色徽章
    } else {
      return "bg-success"; // 阴性 - 绿色徽章
    }
  }

  /**
   * 渲染体检记录卡片
   * @param {Object} exam - 体检记录数据
   * @param {Number} index - 记录索引（可选，用于判断是否是第一条记录）
   */
  renderExamCard(exam, index = -1) {
    const positiveCount = exam.positiveIndicators
      ? exam.positiveIndicators.length
      : 0;

    // 兼容性处理：确保 bizType/subBizType 能从 exam 或原始订单中读取到
    const displayBizType =
      exam.bizType ||
      (exam.rawOrder &&
        (exam.rawOrder.bizType || exam.rawOrder.BizType || exam.rawOrder.biz_type || null));
    const displaySubBizType =
      exam.subBizType ||
      (exam.rawOrder &&
        (exam.rawOrder.subBizType ||
          exam.rawOrder.SubBizType ||
          exam.rawOrder.sub_biz_type ||
          exam.rawOrder.subBizType ||
          null));

    return `
            <div class="collapse-card">
                <div class="collapse-card-header" onclick="customerMedicalRecords.toggleCollapseCard(this)">
                    <div>
                        <div class="collapse-card-title">
                            ${exam.packageName}
                        </div>
                        ${(exam.hospital || exam.bizType || exam.subBizType) ? `
                        <div class="collapse-card-meta">
                            ${exam.hospital ? `<span><i class="fas fa-hospital me-1"></i>${exam.hospital}</span>` : ''}
                            <span><i class="fas fa-calendar-alt me-1"></i>${exam.examDate}</span>
                            ${displayBizType ? `<span><i class="fas fa-layer-group me-1"></i>${displayBizType}</span>` : ''}
                            ${displaySubBizType ? `<span><i class="fas fa-tags me-1"></i>${displaySubBizType}</span>` : ''}
                        </div>` : `
                        <div class="collapse-card-meta">
                            <span><i class="fas fa-calendar-alt me-1"></i>${exam.examDate}</span>
                        </div>`}
                        <div class="collapse-card-summary">
                            <span class="summary-item">
                                <i class="fas fa-hashtag me-1"></i>订单号: ${exam.orderNo}
                            </span>
                            <span class="summary-item ${exam.status === "已完成" ? "status-completed" : "status-pending"}">
                                <i class="fas fa-${exam.status === "已完成" ? "check-circle" : "clock"} me-1"></i>状态: ${exam.status}
                            </span>
                            ${this.createReportDropdowns(exam.reportUrls, false)}
                            ${positiveCount > 0
        ? `<span class="summary-item status-abnormal">
                                <i class="fas fa-exclamation-triangle me-1"></i>阳性指标: ${positiveCount}项
                            </span>`
        : `<span class="summary-item status-completed">
                                <i class="fas fa-heart me-1"></i>无异常指标
                            </span>`
      }
                        </div>
                    </div>
                    <div class="collapse-toggle">
                        <i class="fas fa-chevron-down"></i>
                    </div>
                </div>
                <div class="collapse-card-body">
                    ${this.renderNavigation(exam.id)}
                    <div class="exam-details">
                        ${(() => { this.currentExamId = exam.id; return ''; })()}
                        ${this.renderPositiveIndicators(exam.positiveIndicators)}
                        ${this.renderExamCategories(exam)}
                    </div>
                </div>
            </div>
        `;
  }

  /**
   * 渲染阳性指标部分
   */
  renderPositiveIndicators(positiveIndicators) {
    if (!positiveIndicators || positiveIndicators.length === 0) {
      return `
                <div class="detail-section">
                    <div class="detail-section-title">
                        <i class="fas fa-heart text-success"></i>
                        检查结果
                    </div>
                    <div class="normal-result">
                        <i class="fas fa-check-circle text-success me-2"></i>
                        本次体检各项指标均正常，请继续保持健康的生活方式。
                    </div>
                </div>
            `;
    }

    return `
            <div class="detail-section" id="positive-${this.currentExamId}">
                <div class="detail-section-title">
                    <i class="fas fa-exclamation-triangle"></i>
                    诊断结果（阳性指标）
                </div>
                ${positiveIndicators
        .map(
          (indicator) => `
                    <div class="positive-indicator" data-summary-id="${indicator.summaryId || ''}">
                        <div class="indicator-header">
                            <span class="indicator-name">${indicator.name}</span>
                            <span class="indicator-value">${indicator.value}</span>
                        </div>
                        <div class="indicator-note">${indicator.note}</div>
                        <div class="indicator-actions">
                            <button class="btn-interpret" onclick="customerMedicalRecords.toggleInterpretation(this)">查看解读</button>
                        </div>
                        <div class="interpretation-content" style="display: none;">
                            <div class="interpretation-section">
                                <div class="interpretation-title">医学解释</div>
                                <div class="interpretation-text">${indicator.interpretation || "暂无详细解释"}</div>
                            </div>
                            <div class="interpretation-section">
                                <div class="interpretation-title">饮食建议</div>
                                <div class="interpretation-text">${indicator.dietAdvice || indicator.advice || "请遵医嘱"}</div>
                            </div>
                            <div class="interpretation-section">
                                <div class="interpretation-title">运动建议</div>
                                <div class="interpretation-text">${indicator.exerciseAdvice || "建议适量运动"}</div>
                            </div>
                            <div class="interpretation-section">
                                <div class="interpretation-title">治疗建议</div>
                                <div class="interpretation-text">${indicator.treatmentAdvice || "请咨询专科医生"}</div>
                            </div>
                        </div>
                    </div>
                `
        )
        .join("")}
            </div>
        `;
  }

  /**
   * 渲染体格测量部分 - 使用真实数据
   */
  renderPhysicalMeasurements(physicalData = {}) {
    return `
            <div class="detail-section">
                <div class="detail-section-title">
                    <i class="fas fa-ruler"></i>
                    体格测量
                </div>
                <div class="measurements-grid">
                    <div class="measurement-item">
                        <div class="measurement-label">身高</div>
                        <div class="measurement-value">${physicalData.height || "--"} ${physicalData.height ? "cm" : ""}</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">体重</div>
                        <div class="measurement-value">${physicalData.weight || "--"} ${physicalData.weight ? "kg" : ""}</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">BMI</div>
                        <div class="measurement-value">${physicalData.bmi || "--"}</div>
                        <div class="measurement-reference">参考: 18.5-23.9</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">血压</div>
                        <div class="measurement-value">${physicalData.systolic_pressure || "--"}/${physicalData.diastolic_pressure || "--"} ${physicalData.systolic_pressure && physicalData.diastolic_pressure ? "mmHg" : ""}</div>
                        <div class="measurement-reference">参考: <140/90</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">腰围</div>
                        <div class="measurement-value">${physicalData.waist || "--"} ${physicalData.waist ? "cm" : ""}</div>
                        <div class="measurement-reference">参考: <90</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">臀围</div>
                        <div class="measurement-value">${physicalData.hip || "--"} ${physicalData.hip ? "cm" : ""}</div>
                    </div>
                    <div class="measurement-item">
                        <div class="measurement-label">胸围</div>
                        <div class="measurement-value">${physicalData.bust || "--"} ${physicalData.bust ? "cm" : ""}</div>
                    </div>
                </div>
            </div>
        `;
  }

  /**
   * 渲染检查项目分类 - 使用真实数据
   */
  renderExamCategories(exam) {
    return `
            <div class="detail-section">
                <div class="detail-section-title">
                </div>
                <div id="exam-items-${exam.id}" class="exam-categories-container">
                    <div class="text-center py-3">
                        <div class="spinner-border spinner-border-sm text-primary" role="status">
                            <span class="visually-hidden">Loading...</span>
                        </div>
                        <span class="ms-2 text-muted">加载检查项目中...</span>
                    </div>
                </div>
            </div>
        `;
  }





  /**
   * 折叠卡片功能
   */
  toggleCollapseCard(headerElement) {
    const card = headerElement.closest(".collapse-card");
    const body = card.querySelector(".collapse-card-body");
    const toggle = headerElement.querySelector(".collapse-toggle");
    const isExpanded = body.classList.contains("expanded");

    if (isExpanded) {
      // 折叠
      body.style.maxHeight = '0';
      body.classList.remove("expanded");
      headerElement.classList.remove("expanded");
      toggle.classList.remove("expanded");
    } else {
      // 展开
      body.classList.add("expanded");
      headerElement.classList.add("expanded");
      toggle.classList.add("expanded");
      body.style.maxHeight = body.scrollHeight + 'px';
    }
  }

  /**
   * 分离影像检查和常规检查
   * @param {Array} exams - 所有检查项目数组
   * @param {Object} detailsByExam - 检查详情数据字典
   * @returns {Object} { imagingExams: [], regularExams: [] }
   */
  separateImagingExams(exams, detailsByExam) {
    const imagingExams = [];
    const regularExams = [];

    exams.forEach(exam => {
      const examDetails = detailsByExam[exam.ID] || [];
      if (this.isImagingType(examDetails)) {
        imagingExams.push(exam);
      } else {
        regularExams.push(exam);
      }
    });

    return { imagingExams, regularExams };
  }

  /**
   * 渲染导航区域（包含快捷按钮和快速跳转）
   * @param {String} examId - 体检记录ID
   * @returns {String} HTML字符串
   */
  renderNavigation(examId) {
    return `
      <div class="column-navigation">
        <div class="nav-menu">
          <!-- 阳性指标 -->
          <div class="quick-jump-container">
            <a class="nav-item nav-item-dropdown"
              onclick="customerMedicalRecords.toggleQuickJump('${examId}', 'positive', event)">
              阳性指标 <i class="fas fa-caret-down ms-1"></i>
            </a>
            <div class="quick-jump-menu" id="quick-jump-menu-${examId}-positive" style="display: none;">
              <div class="quick-jump-header">阳性指标</div>
              <div class="quick-jump-items" id="quick-jump-items-${examId}-positive"></div>
            </div>
          </div>

          <!-- 异常项目（新标签） -->
          <div class="quick-jump-container">
            <a class="nav-item nav-item-dropdown"
              onclick="customerMedicalRecords.toggleQuickJump('${examId}', 'abnormal', event)">
              异常项目 <i class="fas fa-caret-down ms-1"></i>
            </a>
            <div class="quick-jump-menu" id="quick-jump-menu-${examId}-abnormal" style="display: none;">
              <div class="quick-jump-header">异常项目</div>
              <div class="quick-jump-items" id="quick-jump-items-${examId}-abnormal"></div>
            </div>
          </div>

          <!-- 分科检查：只列分类 -->
          <div class="quick-jump-container">
            <a class="nav-item nav-item-dropdown"
              onclick="customerMedicalRecords.toggleQuickJump('${examId}', 'category', event)">
              分科检查 <i class="fas fa-caret-down ms-1"></i>
            </a>
            <div class="quick-jump-menu" id="quick-jump-menu-${examId}-category" style="display: none;">
              <div class="quick-jump-header">分科检查</div>
              <div class="quick-jump-items" id="quick-jump-items-${examId}-category"></div>
            </div>
          </div>

          <!-- 影像检查 -->
          <div class="quick-jump-container">
            <a class="nav-item nav-item-dropdown"
              onclick="customerMedicalRecords.toggleQuickJump('${examId}', 'imaging', event)">
              影像检查 <i class="fas fa-caret-down ms-1"></i>
            </a>
            <div class="quick-jump-menu" id="quick-jump-menu-${examId}-imaging" style="display: none;">
              <div class="quick-jump-header">影像检查</div>
              <div class="quick-jump-items" id="quick-jump-items-${examId}-imaging"></div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * 切换快速跳转菜单显示/隐藏
   * @param {String} examId - 体检记录ID
   */
  toggleQuickJump(examId, sectionType, event) {
    if (event) {
      event.stopPropagation();
    }

    const menuId = `quick-jump-menu-${examId}-${sectionType}`;
    const itemsId = `quick-jump-items-${examId}-${sectionType}`;
    const menu = document.getElementById(menuId);
    const itemsContainer = document.getElementById(itemsId);

    if (!menu || !itemsContainer) return;

    const isVisible = menu.style.display !== 'none';

    // 隐藏所有其他快速跳转菜单
    document.querySelectorAll('.quick-jump-menu').forEach(m => {
      if (m !== menu) m.style.display = 'none';
    });

    if (isVisible) {
      menu.style.display = 'none';
    } else {
      this.loadQuickJumpItems(examId, sectionType);
      menu.style.display = 'block';
    }
  }

  /**
   * 加载快速跳转菜单项
   * @param {String} examId - 体检记录ID
   * @param {String} sectionType - 分组类型: positive | abnormal | imaging | category
   */
  loadQuickJumpItems(examId, sectionType) {
    const itemsContainer = document.getElementById(
      `quick-jump-items-${examId}-${sectionType}`
    );
    if (!itemsContainer) return;

    const examContainer = document.getElementById(`exam-items-${examId}`);
    if (!examContainer) return;

    const items = [];

    // 1. 收集阳性指标
    const positiveSection = examContainer.closest('.exam-details').querySelector('.detail-section');
    if (positiveSection) {
      const positiveIndicators = positiveSection.querySelectorAll('.positive-indicator .indicator-name');
      positiveIndicators.forEach(indicator => {
        items.push({
          type: 'positive',
          name: indicator.textContent.trim(),
          element: indicator.closest('.positive-indicator'),
          icon: 'fas fa-exclamation-triangle',
          color: '#dc3545'
        });
      });
    }

    // 2. 收集异常项目
    const abnormalItems = examContainer.querySelectorAll('.exam-item.abnormal-row .exam-item-name');
    abnormalItems.forEach(item => {
      const itemName = item.textContent.trim();
      if (itemName) {
        items.push({
          type: 'abnormal',
          name: itemName,
          element: item.closest('.exam-item'),
          icon: 'fas fa-exclamation-circle',
          color: '#dc3545'
        });
      }
    });

    // 3. 收集影像检查项目
    const imagingSection = document.getElementById(`imaging-${examId}`);
    if (imagingSection) {
      const imagingCategories = imagingSection.querySelectorAll('.exam-category-title');
      imagingCategories.forEach(category => {
        // 只提取项目名称，不包括按钮文本
        const categoryText = category.childNodes[0]?.textContent?.trim() || '';
        if (categoryText) {
          items.push({
            type: 'imaging',
            name: categoryText,
            element: category.closest('.exam-category'),
            icon: 'fas fa-x-ray',
            color: '#17a2b8'
          });
        }
      });
    }

    // 4. 收集检查分类（不含影像类）
    const regularSection = document.getElementById(`regular-${examId}`);
    if (regularSection) {
      const examCategories = regularSection.querySelectorAll('.exam-category-title');
      examCategories.forEach(category => {
        // 只提取项目名称，不包括按钮文本
        const categoryText = category.childNodes[0]?.textContent?.trim() || '';
        if (categoryText) {
          items.push({
            type: 'category',
            name: categoryText,
            element: category.closest('.exam-category'),
            icon: 'fas fa-clipboard-list',
            color: '#007bff'
          });
        }
      });
    }

    // 按类型分组
    const groupedItems = {
      positive: items.filter(item => item.type === 'positive'),
      abnormal: items.filter(item => item.type === 'abnormal'),
      imaging: items.filter(item => item.type === 'imaging'),
      category: items.filter(item => item.type === 'category')
    };

    // 按 sectionType 渲染对应分组
    let html = '';

    const renderGroup = (groupKey, title, iconClass) => {
      const group = groupedItems[groupKey] || [];
      if (group.length === 0) return;

      html += `<div class="quick-jump-group">
        <div class="quick-jump-group-title">
          <i class="${iconClass}"></i>${title}
        </div>`;
      group.forEach(item => {
        html += `<div class="quick-jump-item" data-item-name="${this.escapeHtml(
          item.name
        )}" data-item-type="${item.type}" onclick="customerMedicalRecords.jumpToExamItem(event, '${examId}')">
          <i class="${item.icon}" style="color: ${item.color}"></i>
          <span>${item.name}</span>
        </div>`;
      });
      html += `</div>`;
    };

    if (sectionType === 'positive') {
      renderGroup('positive', '阳性指标', 'fas fa-exclamation-triangle');
    } else if (sectionType === 'abnormal') {
      renderGroup('abnormal', '异常项目', 'fas fa-exclamation-circle');
    } else if (sectionType === 'imaging') {
      renderGroup('imaging', '影像检查', 'fas fa-x-ray');
    } else if (sectionType === 'category') {
      renderGroup('category', '检查分类', 'fas fa-clipboard-list');
    }

    if (html === '') {
      html = '<div class="quick-jump-empty">暂无可跳转的项目</div>';
    }

    itemsContainer.innerHTML = html;

    // 缓存当前体检记录的所有项目，供跳转使用
    this.quickJumpCache[examId] = items;
  }

  /**
   * 跳转到指定检查项目
   * @param {Event} event - 点击事件
   * @param {String} examId - 体检记录ID
   */
  jumpToExamItem(event, examId) {
    event.stopPropagation();

    const clickedItem = event.currentTarget;
    const itemName =
      clickedItem.getAttribute('data-item-name') ||
      clickedItem.querySelector('span').textContent.trim();
    const itemType = clickedItem.getAttribute('data-item-type');

    const items = this.quickJumpCache[examId] || [];

    const targetItem = items.find(
      item => item.name === itemName && (!itemType || item.type === itemType)
    );
    if (!targetItem) return;

    // 重新查找元素(因为JSON序列化后丢失了DOM引用)
    const examContainer = document.getElementById(`exam-items-${examId}`);
    if (!examContainer) return;

    let targetElement = null;

    if (targetItem.type === 'positive') {
      // 查找阳性指标
      const positiveSection = examContainer.closest('.exam-details').querySelector('.detail-section');
      if (positiveSection) {
        const indicators = positiveSection.querySelectorAll('.positive-indicator .indicator-name');
        for (const indicator of indicators) {
          if (indicator.textContent.trim() === itemName) {
            targetElement = indicator.closest('.positive-indicator');
            break;
          }
        }
      }
    } else if (targetItem.type === 'abnormal') {
      // 查找异常项目
      const abnormalItems = examContainer.querySelectorAll('.exam-item.abnormal-row .exam-item-name');
      for (const item of abnormalItems) {
        if (item.textContent.trim() === itemName) {
          targetElement = item.closest('.exam-item');
          break;
        }
      }
    } else if (targetItem.type === 'imaging') {
      // 查找影像检查项目
      const imagingSection = document.getElementById(`imaging-${examId}`);
      if (imagingSection) {
        const categories = imagingSection.querySelectorAll('.exam-category-title');
        for (const category of categories) {
          // 只提取项目名称，不包括按钮文本（与loadQuickJumpItems保持一致）
          const categoryText = category.childNodes[0]?.textContent?.trim() || '';
          if (categoryText === itemName) {
            targetElement = category.closest('.exam-category');
            break;
          }
        }
      }
    } else if (targetItem.type === 'category') {
      // 查找检查分类
      const regularSection = document.getElementById(`regular-${examId}`);
      if (regularSection) {
        const categories = regularSection.querySelectorAll('.exam-category-title');
        for (const category of categories) {
          // 只提取项目名称，不包括按钮文本（与loadQuickJumpItems保持一致）
          const categoryText = category.childNodes[0]?.textContent?.trim() || '';
          if (categoryText === itemName) {
            targetElement = category.closest('.exam-category');
            break;
          }
        }
      }
    }

    if (targetElement) {
      // 隐藏包含当前项的快速跳转菜单
      const menu = clickedItem.closest('.quick-jump-menu');
      if (menu) menu.style.display = 'none';

      // 高亮目标元素
      targetElement.classList.add('quick-jump-highlight');
      setTimeout(() => {
        targetElement.classList.remove('quick-jump-highlight');
      }, 2000);

      // 滚动到目标元素
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /**
   * HTML转义,避免注入
   * @param {String} text - 需要转义的文本
   * @returns {String} 转义后的文本
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * 创建返回顶部按钮
   */
  createBackToTopButton() {
    // 检查是否已存在按钮
    if (document.getElementById('back-to-top-btn')) {
      return;
    }

    const button = document.createElement('button');
    button.id = 'back-to-top-btn';
    button.className = 'back-to-top-btn';
    button.innerHTML = '<i class="fas fa-arrow-up"></i>';
    button.title = '返回顶部';
    button.onclick = () => this.scrollToTop();

    document.body.appendChild(button);

    // 动态计算按钮位置
    this.updateButtonPosition();

    // 监听窗口大小变化
    window.addEventListener('resize', () => this.updateButtonPosition());
  }

  /**
   * 更新返回顶部按钮的位置
   */
  updateButtonPosition() {
    const button = document.getElementById('back-to-top-btn');
    if (!button) return;

    const leftColumn = document.querySelector('.health-column.left-column');
    if (leftColumn) {
      const rect = leftColumn.getBoundingClientRect();
      // 定位在左侧栏的右下角
      button.style.left = `${rect.right - 80}px`;
      button.style.bottom = '30px';
    } else {
      // 默认位置
      button.style.right = '30px';
      button.style.bottom = '30px';
      button.style.left = 'auto';
    }
  }

  /**
   * 获取滚动容器
   */
  getScrollContainer() {
    // 体检记录选项卡
    const examTab = document.getElementById('exam-records-tab');
    if (examTab) {
      // 查找具有滚动的父容器
      let parent = examTab.parentElement;
      while (parent && parent !== document.body) {
        const overflow = window.getComputedStyle(parent).overflowY;
        if (overflow === 'auto' || overflow === 'scroll') {
          return parent;
        }
        parent = parent.parentElement;
      }
    }
    // 默认返回window
    return window;
  }

  /**
   * 设置滚动监听
   */
  setupScrollListener() {
    const scrollContainer = this.getScrollContainer();
    let scrollTimeout;

    const handleScrollEvent = () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        this.handleScroll();
      }, 50); // 节流，每50ms检查一次
    };

    if (scrollContainer === window) {
      window.addEventListener('scroll', handleScrollEvent);
    } else {
      scrollContainer.addEventListener('scroll', handleScrollEvent);
    }
  }

  /**
   * 处理滚动事件
   */
  handleScroll() {
    const button = document.getElementById('back-to-top-btn');
    if (!button) return;

    const scrollContainer = this.getScrollContainer();
    let scrollTop = 0;

    if (scrollContainer === window) {
      scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    } else {
      scrollTop = scrollContainer.scrollTop;
    }

    // 滚动超过300px时显示按钮
    if (scrollTop > 300) {
      button.classList.add('show');
    } else {
      button.classList.remove('show');
    }
  }

  /**
   * 滚动到顶部
   */
  scrollToTop() {
    const duration = 200; // 滚动持续时间（毫秒）- 加快一倍速度
    const scrollContainer = this.getScrollContainer();
    const start = scrollContainer === window ? window.pageYOffset : scrollContainer.scrollTop;
    const startTime = performance.now();

    const easeInOutQuad = (t) => {
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    };

    const animateScroll = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = easeInOutQuad(progress);

      if (scrollContainer === window) {
        window.scrollTo(0, start * (1 - easeProgress));
      } else {
        scrollContainer.scrollTop = start * (1 - easeProgress);
      }

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  }

  /**
   * 阳性指标解读功能
   */
  toggleInterpretation(buttonElement) {
    const interpretationContent = buttonElement
      .closest(".positive-indicator")
      .querySelector(".interpretation-content");
    if (
      interpretationContent.style.display === "none" ||
      !interpretationContent.style.display
    ) {
      interpretationContent.style.display = "block";
      buttonElement.textContent = "收起解读";
    } else {
      interpretationContent.style.display = "none";
      buttonElement.textContent = "查看解读";
    }
  }

  /**
   * 阳性指标解读功能 - 调用外部API获取解读
   */
  async toggleInterpretation(buttonElement) {
    const interpretationContent = buttonElement.closest('.positive-indicator').querySelector('.interpretation-content');
    const indicatorElement = buttonElement.closest('.positive-indicator');
    const indicatorName = indicatorElement.querySelector('.indicator-name').textContent.trim();

    // 如果已经展开，则收起
    if (interpretationContent.style.display === 'block') {
      interpretationContent.style.display = 'none';
      buttonElement.textContent = '查看解读';
      return;
    }

    // 显示加载状态
    buttonElement.textContent = '加载中...';
    buttonElement.disabled = true;

    try {
      // 获取当前客户ID
      const urlParams = new URLSearchParams(window.location.search);
      const customerId = urlParams.get('customerId');

      // 获取summaryId
      const summaryId = indicatorElement.getAttribute('data-summary-id');
      console.log(`获取解读: 客户ID=${customerId}, 指标=${indicatorName}, summaryId=${summaryId}`);

      // 构建API URL，如果有summaryId则传递
      let apiUrl = `/api/customer-health-info/interpretation/${customerId}?key=${encodeURIComponent(indicatorName)}`;
      if (summaryId && summaryId.trim()) {
        apiUrl += `&summaryId=${summaryId}`;
      }

      // 调用后端API获取解读
      const response = await fetch(apiUrl);
      const result = await response.json();

      if (result.success && result.data) {
        // 更新解读内容
        this.updateInterpretationContent(interpretationContent, result.data, indicatorName);
        interpretationContent.style.display = 'block';
        buttonElement.textContent = '收起解读';
      } else {
        // 显示错误信息或使用默认内容
        this.updateInterpretationContent(interpretationContent, result.data || {}, indicatorName);
        interpretationContent.style.display = 'block';
        buttonElement.textContent = '收起解读';
      }
    } catch (error) {
      console.error('获取解读失败:', error);
      // 显示错误提示
      interpretationContent.innerHTML = `
        <div class="interpretation-section">
          <div class="interpretation-title">获取解读失败</div>
          <div class="interpretation-text">暂时无法获取详细解读信息，请稍后重试。</div>
        </div>
      `;
      interpretationContent.style.display = 'block';
      buttonElement.textContent = '收起解读';
    } finally {
      buttonElement.disabled = false;
    }
  }

  /**
   * 更新解读内容显示 - 支持多个复查建议和AI标记
   */
  updateInterpretationContent(container, apiData, indicatorName) {
    const message = apiData.message || {};
    const medicalAdvice = apiData.medicalAdvice || [];
    const lifeAdvice = apiData.lifeAdvice || {};

    // 处理医疗建议（平铺布局）
    let medicalAdviceHtml = '';
    if (Array.isArray(medicalAdvice) && medicalAdvice.length > 0) {
      medicalAdviceHtml = `
        <div class="recheck-advice-container">
          ${medicalAdvice.map((advice) => {
        const aiIcon = advice.isAiGenerated ? '<i class="ai-icon fas fa-robot" title="AI生成建议"></i>' : '';
        return `
              <div class="recheck-advice-item">
                <div class="advice-header">
                  <span class="advice-label">复查建议</span>
                  ${aiIcon}
                </div>
                <div class="advice-details">
                  <div class="advice-row">
                    <span class="advice-field">复查时间：</span>
                    <span class="advice-value">${advice.interval}</span>
                  </div>
                  <div class="advice-row">
                    <span class="advice-field">复查项目：</span>
                    <span class="advice-value">${advice.checkItem}</span>
                  </div>
                  <div class="advice-row">
                    <span class="advice-field">推荐科室：</span>
                    <span class="advice-value">${advice.department}</span>
                  </div>
                </div>
              </div>
            `;
      }).join('')}
        </div>
      `;
    }

    container.innerHTML = `
      <div class="interpretation-section">
        <div class="interpretation-title">详细解读</div>
        <div class="interpretation-text">${message.content || '暂无详细解释'}</div>
      </div>
      <div class="interpretation-section">
        <div class="interpretation-title">饮食建议</div>
        <div class="interpretation-text">${lifeAdvice.food || '请遵医嘱，保持均衡饮食'}</div>
      </div>
      <div class="interpretation-section">
        <div class="interpretation-title">运动建议</div>
        <div class="interpretation-text">${lifeAdvice.exercise || '建议适量运动'}</div>
      </div>
      <div class="interpretation-section">
        <div class="interpretation-title">复查建议</div>
        <div class="medical-advice-container">
          ${medicalAdviceHtml}
        </div>
      </div>
    `;
  }

  /**
   * 查看体检详情
   */
  viewExamDetail(examId) {
    alert("查看体检详情: " + examId);
  }

  /**
   * 下载报告
   */
  downloadReport(reportUrl) {
    if (reportUrl && reportUrl !== "#") {
      window.open(reportUrl, "_blank");
    } else {
      alert("报告文件暂不可用");
    }
  }

  /**
   * 打开电子报告
   */
  openElectronicReport(examId, category) {
    alert("打开电子报告: " + examId + " - " + category);
  }

  /**
   * 创建电子报告下拉框组件
   */
  createReportDropdown(reportUrl, isSmall = false, examId = null, category = null) {
    if (!reportUrl || reportUrl === "#") {
      return '<span class="text-muted">暂无报告</span>';
    }

    const sizeClass = isSmall ? 'small' : '';
    const dropdownId = `report-dropdown-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    return `
      <div class="report-dropdown" id="${dropdownId}">
        <button class="report-dropdown-button ${sizeClass}" onclick="customerMedicalRecords.toggleReportDropdown('${dropdownId}', event)">
          <i class="fas fa-file-pdf"></i>
          电子报告
          <i class="fas fa-chevron-down" style="font-size: 10px;"></i>
        </button>
        <div class="report-dropdown-content">
          <button class="report-dropdown-item" onclick="customerMedicalRecords.downloadReport('${reportUrl}', event)">
            <i class="fas fa-download"></i>
            下载报告
          </button>
          <button class="report-dropdown-item" onclick="customerMedicalRecords.copyReportUrl('${reportUrl}', event)">
            <i class="fas fa-copy"></i>
            复制链接
          </button>
        </div>
      </div>
    `;
  }

  /**
   * 创建多个电子报告下拉框组件（支持一个订单多个报告）
   * @param {string[]} reportUrls - 报告URL数组
   * @param {boolean} isSmall - 是否为小尺寸样式
   * @returns {string} HTML字符串
   */
  createReportDropdowns(reportUrls, isSmall = false) {
    if (!reportUrls || !Array.isArray(reportUrls) || reportUrls.length === 0) {
      return '<span class="text-muted">暂无报告</span>';
    }

    // 过滤有效URL
    const validUrls = reportUrls.filter(url => url && url !== "#");

    if (validUrls.length === 0) {
      return '<span class="text-muted">暂无报告</span>';
    }

    // 只有一个报告时使用原有样式
    if (validUrls.length === 1) {
      return this.createReportDropdown(validUrls[0], isSmall);
    }

    // 多个报告时使用更美观的样式
    const sizeClass = isSmall ? 'small' : '';
    const containerId = `report-multi-dropdown-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // 构建报告选项
    let itemsHtml = '';
    console.log('validUrls:', validUrls); // 调试日志
    validUrls.forEach((url, index) => {
      const reportName = `报告${index + 1}`;
      itemsHtml += `
        <button class="report-dropdown-item" onclick="customerMedicalRecords.downloadReport('${url}', event)">
          <i class="fas fa-file-pdf"></i>
          ${reportName}
        </button>
        <button class="report-dropdown-item" onclick="customerMedicalRecords.copyReportUrl('${url}', event)">
          <i class="fas fa-copy"></i>
          复制链接
        </button>
        ${index < validUrls.length - 1 ? '<div class="report-dropdown-divider"></div>' : ''}
      `;
    });

    return `
      <div class="report-multi-dropdown" id="${containerId}">
        <button class="report-dropdown-button ${sizeClass} multiple" onclick="customerMedicalRecords.toggleReportDropdown('${containerId}', event)">
          <i class="fas fa-files-o"></i>
          电子报告 (${validUrls.length})
          <i class="fas fa-chevron-down" style="font-size: 10px;"></i>
        </button>
        <div class="report-dropdown-content">
          ${itemsHtml}
        </div>
      </div>
    `;
  }

  /**
   * 切换下拉框显示状态
   */
  toggleReportDropdown(dropdownId, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    // 关闭其他所有下拉框
    document.querySelectorAll('.report-dropdown-content.show').forEach(dropdown => {
      if (dropdown.parentElement.id !== dropdownId) {
        dropdown.classList.remove('show');
        dropdown.classList.remove('dropdown-down');
        // 如果之前移到了 body，恢复到原位置
        if (dropdown._originalParent && dropdown._originalParent !== dropdown.parentElement) {
          dropdown._originalParent.appendChild(dropdown);
        }
        dropdown.style.position = '';
        dropdown.style.left = '';
        dropdown.style.top = '';
        dropdown.style.width = '';
      }
    });

    // 切换当前下拉框
    const dropdown = document.getElementById(dropdownId);
    if (dropdown) {
      const content = dropdown.querySelector('.report-dropdown-content');
      const isShowing = content.classList.contains('show');

      if (!isShowing) {
        // 获取按钮位置
        const button = dropdown.querySelector('.report-dropdown-button');
        const buttonRect = button.getBoundingClientRect();

        // 将内容移动到 body 下面（避免被父容器裁切）
        if (!content._originalParent) {
          content._originalParent = content.parentElement;
        }
        document.body.appendChild(content);

        // 设置 fixed 定位
        content.style.position = 'fixed';
        content.style.left = `${buttonRect.left}px`;
        content.style.top = `${buttonRect.bottom + 5}px`;
        content.style.width = '200px';

        // 检查是否超出视窗底部
        const contentRect = content.getBoundingClientRect();
        if (contentRect.bottom > window.innerHeight) {
          content.style.top = `${buttonRect.top - contentRect.height - 5}px`;
          content.classList.add('dropdown-down');
        } else {
          content.classList.remove('dropdown-down');
        }

        content.classList.add('show');
      } else {
        content.classList.remove('show');
        content.classList.remove('dropdown-down');
        // 恢复到原位置
        if (content._originalParent) {
          content._originalParent.appendChild(content);
        }
        content.style.position = '';
        content.style.left = '';
        content.style.top = '';
        content.style.width = '';
      }
    }
  }

  /**
   * 智能调整下拉框位置
   */
  adjustDropdownPosition(dropdown, content) {
    // 获取按钮的位置信息
    const buttonRect = dropdown.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const dropdownHeight = 80; // 估算下拉框高度

    // 计算按钮距离屏幕顶部和底部的距离
    const spaceAbove = buttonRect.top;
    const spaceBelow = viewportHeight - buttonRect.bottom;

    // 如果上方空间不足且下方空间充足，则向下展开
    if (spaceAbove < dropdownHeight && spaceBelow >= dropdownHeight) {
      content.classList.add('dropdown-down');
    } else {
      // 默认向上展开
      content.classList.remove('dropdown-down');
    }

    console.log(`下拉框位置调整: 上方空间=${spaceAbove.toFixed(0)}px, 下方空间=${spaceBelow.toFixed(0)}px, 方向=${content.classList.contains('dropdown-down') ? '向下' : '向上'}`);
  }

  /**
   * 处理全局点击事件，关闭下拉框
   */
  handleGlobalClick(event) {
    // 如果点击的不是下拉框相关元素，关闭所有下拉框
    if (!event.target.closest('.report-dropdown')) {
      document.querySelectorAll('.report-dropdown-content.show').forEach(dropdown => {
        dropdown.classList.remove('show');
        dropdown.classList.remove('dropdown-down');
        // 恢复到原位置
        if (dropdown._originalParent) {
          dropdown._originalParent.appendChild(dropdown);
        }
        dropdown.style.position = '';
        dropdown.style.left = '';
        dropdown.style.top = '';
        dropdown.style.width = '';
      });
    }
  }

  /**
   * 下载报告（保持原有功能）
   */
  downloadReport(reportUrl, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (reportUrl && reportUrl !== "#") {
      window.open(reportUrl, "_blank");
    } else {
      alert("报告文件暂不可用");
    }

    // 关闭下拉框
    document.querySelectorAll('.report-dropdown-content.show').forEach(dropdown => {
      dropdown.classList.remove('show');
      dropdown.classList.remove('dropdown-down');
      // 恢复到原位置
      if (dropdown._originalParent) {
        dropdown._originalParent.appendChild(dropdown);
      }
      dropdown.style.position = '';
      dropdown.style.left = '';
      dropdown.style.top = '';
      dropdown.style.width = '';
    });
  }

  /**
   * 复制报告URL到剪贴板
   */
  async copyReportUrl(reportUrl, event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    try {
      // 确保URL是完整的
      let fullUrl = reportUrl;
      if (reportUrl && !reportUrl.startsWith('http')) {
        // 如果是相对路径，转换为绝对路径
        fullUrl = window.location.origin + (reportUrl.startsWith('/') ? reportUrl : '/' + reportUrl);
      }

      if (navigator.clipboard && window.isSecureContext) {
        // 使用现代API
        await navigator.clipboard.writeText(fullUrl);
      } else {
        // 降级方案
        const textArea = document.createElement('textarea');
        textArea.value = fullUrl;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }

      // 显示成功提示
      this.showCopySuccess();
    } catch (error) {
      console.error('复制失败:', error);
      alert('复制失败，请手动复制链接');
    }

    // 关闭下拉框
    document.querySelectorAll('.report-dropdown-content.show').forEach(dropdown => {
      dropdown.classList.remove('show');
      dropdown.classList.remove('dropdown-down');
      // 恢复到原位置
      if (dropdown._originalParent) {
        dropdown._originalParent.appendChild(dropdown);
      }
      dropdown.style.position = '';
      dropdown.style.left = '';
      dropdown.style.top = '';
      dropdown.style.width = '';
    });
  }

  /**
   * 显示复制成功提示
   */
  showCopySuccess() {
    // 创建临时提示元素
    const toast = document.createElement('div');
    toast.textContent = '报告链接已复制到剪贴板';
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #28a745;
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      z-index: 10000;
      font-size: 14px;
      box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    `;

    document.body.appendChild(toast);

    // 3秒后移除提示
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 3000);
  }
}

// 创建全局实例
window.customerMedicalRecords = new CustomerMedicalRecords();

// 页面加载完成后初始化
document.addEventListener("DOMContentLoaded", function () {
  // 等待数据管理器初始化完成
  if (typeof dataManager !== "undefined") {
    dataManager.init();
  }

  // 初始化体检记录模块
  window.customerMedicalRecords.init();
});

// 兼容性函数 - 保持与现有代码的兼容性
window.loadExamRecordsData = function () {
  return window.customerMedicalRecords.loadExamRecordsData();
};

window.toggleCollapseCard = function (headerElement) {
  return window.customerMedicalRecords.toggleCollapseCard(headerElement);
};

window.toggleInterpretation = async function (buttonElement) {
  return await window.customerMedicalRecords.toggleInterpretation(buttonElement);
};

window.viewExamDetail = function (examId) {
  return window.customerMedicalRecords.viewExamDetail(examId);
};

window.downloadReport = function (reportUrl, event) {
  return window.customerMedicalRecords.downloadReport(reportUrl, event);
};

window.openElectronicReport = function (examId, category) {
  return window.customerMedicalRecords.openElectronicReport(examId, category);
};

// 新增的下拉框相关全局函数
window.toggleReportDropdown = function (dropdownId, event) {
  return window.customerMedicalRecords.toggleReportDropdown(dropdownId, event);
};

window.copyReportUrl = function (reportUrl, event) {
  return window.customerMedicalRecords.copyReportUrl(reportUrl, event);
};

// 打开体检记录对比页面
window.openExamComparison = function () {
  // 获取当前客户ID
  const urlParams = new URLSearchParams(window.location.search);
  const customerId = urlParams.get('customerId') || window.currentCustomerId;

  if (!customerId) {
    if (typeof showMessage === 'function') {
      showMessage('无法获取客户ID，请刷新页面重试', 'error');
    } else {
      alert('无法获取客户ID，请刷新页面重试');
    }
    return;
  }

  // 在新标签页中打开体检对比页面
  const comparisonUrl = `/exam-comparison?customerId=${customerId}`;
  window.open(comparisonUrl, '_blank');
};
