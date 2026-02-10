/**
 * 公共座席选择模块
 * 处理所有页面的座席选择逻辑，包括自动检查和弹窗显示
 */

class CommonSeatSelection {
  constructor() {
    this.isInitialized = false;
    this.checkInterval = null;
    this.checkIntervalMs = 10000; // 10秒检查一次
    this.modalInstance = null;
    this.selectedSeatId = null;

    // 初始化
    this.initialize();
  }

  /**
   * 初始化座席选择模块
   */
  async initialize() {
    if (this.isInitialized) return;

    try {
      // 等待DOM加载完成
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => this.start());
      } else {
        this.start();
      }

      this.isInitialized = true;
      console.log("公共座席选择模块初始化完成");
    } catch (error) {
      console.error("座席选择模块初始化失败:", error);
    }
  }

  /**
   * 开始座席选择检查
   */
  async start() {
    // 检查当前用户是否为健管师
    if (!this.isHealthManager()) {
      console.log("当前用户不是健管师（positionId不为3），无需检查座席选择");
      return;
    }

    console.log("当前用户是健管师，开始座席选择检查");

    // 立即执行一次检查
    await this.checkSeatSelectionStatus();

    // 启动定时检查
    this.startPeriodicCheck();
  }

  /**
   * 检查当前用户是否为健管师
   */
  isHealthManager() {
    try {
      const sessionData = document.getElementById("session-data");
      if (!sessionData) return false;

      const positionId = sessionData.getAttribute("data-position-id");
      return positionId === "3"; // 健管师的positionId是3
    } catch (error) {
      console.error("检查用户角色失败:", error);
      return false;
    }
  }

  /**
   * 检查座席选择状态
   * 始终通过后端API验证，因为座席选择状态基于session，每次登录都是新状态
   */
  async checkSeatSelectionStatus() {
    try {
      console.log("检查座席选择状态...");

      // 始终通过API验证座席选择状态（session级别）
      // 不再依赖cookie，因为session可能已过期或重新登录
      const apiResult = await this.verifySeatSelectionWithAPI();
      
      if (apiResult.hasSelectedSeat) {
        console.log("用户已选择座席:", apiResult.currentSeat?.seatId || "未知座席");
        // 用户已选择座席，隐藏模态框（如果正在显示）
        this.hideSeatSelectionModal();

        // 更新session-data
        const sessionData = document.getElementById("session-data");
        if (sessionData && apiResult.currentSeat) {
          sessionData.setAttribute("data-has-seat-selected", "true");
          sessionData.setAttribute(
            "data-selected-seat-id",
            apiResult.currentSeat.seatId || "",
          );
        }
      } else {
        console.log("用户未选择座席，显示选择界面");
        await this.showSeatSelectionModal();
      }
    } catch (error) {
      console.error("检查座席选择状态失败:", error);
    }
  }

  /**
   * 通过API验证座席选择状态
   * 座席选择状态基于session，每次登录都是新状态
   */
  async verifySeatSelectionWithAPI() {
    try {
      console.log("通过API验证座席选择状态...");
      const response = await fetch("/api/tccc/seat-pool/status/selection");
      const result = await response.json();

      console.log("API验证结果:", result);

      if (result.success) {
        if (result.hasSelectedSeat) {
          console.log("API验证通过，用户已选择座席:", result.currentSeat?.seatId);
        } else {
          console.log("API验证通过，用户未选择座席");
        }
        return { 
          hasSelectedSeat: result.hasSelectedSeat,
          currentSeat: result.currentSeat || null,
        };
      } else {
        console.error("API验证失败:", result.message);
        return { hasSelectedSeat: false, currentSeat: null };
      }
    } catch (error) {
      console.error("API验证失败:", error);
      // API调用失败时，保守处理，认为未选择座席
      return { hasSelectedSeat: false, currentSeat: null };
    }
  }

  /**
   * 启动定时检查
   */
  startPeriodicCheck() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    this.checkInterval = setInterval(() => {
      this.checkSeatSelectionStatus();
    }, this.checkIntervalMs);

    console.log(`启动座席选择定时检查，间隔: ${this.checkIntervalMs / 1000}秒`);
  }

  /**
   * 停止定时检查
   */
  stopPeriodicCheck() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
      console.log("停止座席选择定时检查");
    }
  }

  /**
   * 显示座席选择模态框
   */
  async showSeatSelectionModal() {
    try {
      // 如果模态框已经显示，不重复显示
      if (
        this.modalInstance &&
        document.querySelector("#common-seat-selection-modal.show")
      ) {
        console.log("座席选择模态框已经显示");
        return;
      }

      // 创建模态框HTML
      if (!document.getElementById("common-seat-selection-modal")) {
        this.createSeatSelectionModal();
      }

      // 获取模态框实例
      const modalElement = document.getElementById(
        "common-seat-selection-modal",
      );
      this.modalInstance =
        bootstrap.Modal.getInstance(modalElement) ||
        new bootstrap.Modal(modalElement, {
          backdrop: "static",
          keyboard: false,
        });

      // 显示模态框
      this.modalInstance.show();

      // 加载座席列表
      await this.loadSeatList();
    } catch (error) {
      console.error("显示座席选择模态框失败:", error);
    }
  }

  /**
   * 隐藏座席选择模态框
   */
  hideSeatSelectionModal() {
    try {
      if (this.modalInstance) {
        this.modalInstance.hide();
        console.log("隐藏座席选择模态框");
      }
    } catch (error) {
      console.error("隐藏座席选择模态框失败:", error);
    }
  }

  /**
   * 创建座席选择模态框
   */
  createSeatSelectionModal() {
    const modalHtml = `
        <div class="modal fade" id="common-seat-selection-modal" tabindex="-1" data-bs-backdrop="static" data-bs-keyboard="false">
            <div class="modal-dialog modal-lg" style="max-width: 800px;">
                <div class="modal-content" style="border-radius: 8px;">
                    <div class="modal-header" style="border-bottom: 1px solid #dee2e6;">
                        <h5 class="modal-title">
                            <i class="fas fa-headset me-2 text-primary"></i>选择座席
                        </h5>
                        <small class="text-muted ms-3">请选择一个座席来继续使用系统</small>
                    </div>
                    <div class="modal-body" style="padding: 1.5rem; max-height: 500px; overflow-y: auto;">
                        <div class="text-center mb-4">
                            <i class="fas fa-headset text-primary" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
                            <h6 class="text-muted">请选择一个座席来继续使用系统</h6>
                            <small class="text-muted">选择后将绑定到您的账户，用于呼叫中心功能</small>
                        </div>
                        
                        <div id="common-seat-spinner" class="text-center py-5">
                            <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;">
                                <span class="visually-hidden">加载中...</span>
                            </div>
                            <p class="mt-3 text-muted">正在加载座席列表...</p>
                        </div>
                        
                        <div id="common-seat-list" class="d-none">
                            <div class="table-responsive">
                                <table class="table table-hover">
                                    <thead>
                                        <tr>
                                            <th width="50"></th>
                                            <th>座席ID</th>
                                            <th>座席名称</th>
                                            <th>服务来源</th>
                                            <th>最后使用用户</th>
                                            <th>最后使用时间</th>
                                        </tr>
                                    </thead>
                                    <tbody id="common-seat-table-body">
                                        <!-- 座席行将在这里动态生成 -->
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        
                        <div id="common-seat-error" class="alert alert-danger d-none">
                            <div class="d-flex align-items-center">
                                <i class="fas fa-exclamation-triangle me-2"></i>
                                <span id="common-seat-error-message">加载座席列表失败</span>
                            </div>
                            <button class="btn btn-outline-danger btn-sm mt-2" onclick="window.commonSeatSelection.loadSeatList()">
                                <i class="fas fa-refresh me-1"></i>重新加载
                            </button>
                        </div>
                    </div>
                    <div class="modal-footer" style="border-top: 1px solid #dee2e6;">
                        <button type="button" class="btn btn-primary" id="common-confirm-seat-selection" disabled>
                            <i class="fas fa-check me-1"></i>确认选择
                        </button>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- 二次确认模态框 -->
        <div class="modal fade" id="common-seat-confirm-modal" tabindex="-1" data-bs-backdrop="static" data-bs-keyboard="false">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content" style="border-radius: 12px; overflow: hidden;">
                    <div class="modal-header border-0 pb-0" style="background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);">
                        <h5 class="modal-title">
                            <i class="fas fa-exclamation-circle text-warning me-2"></i>确认选择座席
                        </h5>
                    </div>
                    <div class="modal-body pt-3">
                        <div class="text-center mb-3">
                            <div class="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                                <i class="fas fa-headset text-primary" style="font-size: 1.5rem;"></i>
                            </div>
                        </div>
                        <div class="text-center mb-3">
                            <p class="mb-1"><strong>您即将选择座席：</strong></p>
                            <p class="text-primary fw-bold mb-0" id="confirm-seat-info"></p>
                        </div>
                        <div class="alert alert-warning mb-3" style="border-radius: 8px;">
                            <div class="d-flex">
                                <i class="fas fa-exclamation-triangle text-warning me-2 mt-1"></i>
                                <div>
                                    <strong>重要提示：</strong>
                                    <p class="mb-0 small">如果该座席正被其他人使用中，选择后可能会<strong class="text-danger">中断对方正在进行的通话</strong>。请确认该座席当前空闲或与相关同事协调后再进行选择。</p>
                                </div>
                            </div>
                        </div>
                        <div id="ai-seat-warning" class="alert alert-danger d-none" style="border-radius: 8px;">
                            <div class="d-flex">
                                <i class="fas fa-ban me-2 mt-1"></i>
                                <div>
                                    <strong>AI座席使用限制：</strong>
                                    <p class="mb-0 small">该座席属于<strong>AI服务来源</strong>，在存在<span class="text-danger">自动外呼任务</span>的时间段<strong>禁止使用</strong>，请确认自动外呼任务全部结束后再进行占用。</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer border-0 pt-0">
                        <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">
                            <i class="fas fa-times me-1"></i>取消
                        </button>
                        <button type="button" class="btn btn-primary" id="common-seat-confirm-btn">
                            <i class="fas fa-check me-1"></i>确认选择
                        </button>
                    </div>
                </div>
            </div>
        </div>
        `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    // 绑定事件
    this.bindModalEvents();
  }

  /**
   * 绑定模态框事件
   */
  bindModalEvents() {
    // 确认选择按钮 - 显示二次确认弹窗
    document
      .getElementById("common-confirm-seat-selection")
      .addEventListener("click", () => {
        this.showConfirmModal();
      });

    // 二次确认弹窗的确认按钮
    document
      .getElementById("common-seat-confirm-btn")
      .addEventListener("click", () => {
        this.executeConfirmSelection();
      });

    // 全局选择函数
    window.selectCommonSeat = (seatId) => {
      this.selectSeat(seatId);
    };
  }

  /**
   * 选择座席
   */
  selectSeat(seatId) {
    this.selectedSeatId = seatId;
    document.getElementById("common-confirm-seat-selection").disabled = false;

    // 更新按钮文字显示当前选择
    const seatRow = document
      .querySelector(`input[value="${seatId}"]`)
      .closest("tr");
    const seatName = seatRow.querySelector("strong").textContent;
    const confirmBtn = document.getElementById("common-confirm-seat-selection");
    confirmBtn.innerHTML = `<i class="fas fa-check me-1"></i>确认选择 (${seatName})`;
    confirmBtn.classList.remove("btn-success");
    confirmBtn.classList.add("btn-primary");
  }

  /**
   * 显示二次确认弹窗
   */
  showConfirmModal() {
    if (!this.selectedSeatId) {
      alert("请选择一个座席");
      return;
    }

    try {
      // 获取座席信息
      const seatRow = document
        .querySelector(`input[value="${this.selectedSeatId}"]`)
        .closest("tr");
      const seatName = seatRow.querySelector("strong").textContent;
      const serviceSource = seatRow.dataset.serviceSource || "normal";

      // 更新确认弹窗中的座席信息
      document.getElementById("confirm-seat-info").textContent = 
        `${seatName} (${this.selectedSeatId})`;

      // 获取或创建二次确认弹窗实例
      const confirmModalEl = document.getElementById("common-seat-confirm-modal");
      this.confirmModalInstance = bootstrap.Modal.getInstance(confirmModalEl) || 
        new bootstrap.Modal(confirmModalEl, {
          backdrop: 'static',
          keyboard: false
        });
      
      // 显示二次确认弹窗（z-index由模态框层级管理器统一处理）
      this.confirmModalInstance.show();

      // 根据服务来源显示AI警告
      const aiWarning = document.getElementById("ai-seat-warning");
      if (aiWarning) {
        if (serviceSource === "ai") {
          aiWarning.classList.remove("d-none");
        } else {
          aiWarning.classList.add("d-none");
        }
      }
    } catch (error) {
      console.error("显示确认弹窗失败:", error);
    }
  }

  /**
   * 执行座席选择（二次确认后）
   */
  async executeConfirmSelection() {
    if (!this.selectedSeatId) {
      return;
    }

    try {
      // 获取座席信息
      const seatRow = document
        .querySelector(`input[value="${this.selectedSeatId}"]`)
        .closest("tr");
      const seatName = seatRow.querySelector("strong").textContent;

      console.log("准备选择座席:", { seatId: this.selectedSeatId, seatName });

      // 禁用按钮，显示加载状态
      const button = document.getElementById("common-confirm-seat-selection");
      button.disabled = true;
      button.innerHTML =
        '<span class="spinner-border spinner-border-sm me-2"></span>选择中...';

      console.log("发送座席选择请求...");

      // 提交座席选择
      const response = await fetch("/api/tccc/seat-pool/action/select", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          seatId: this.selectedSeatId,
        }),
      });

      const result = await response.json();
      console.log("座席选择响应:", result);

      if (result.success) {
        console.log("座席选择成功");

        // 更新session-data
        const sessionData = document.getElementById("session-data");
        if (sessionData) {
          sessionData.setAttribute("data-has-seat-selected", "true");
          sessionData.setAttribute(
            "data-selected-seat-id",
            this.selectedSeatId,
          );
          console.log("已更新session-data:", {
            hasSeatSelected: "true",
            selectedSeatId: this.selectedSeatId,
          });
        }

        // 先强制关闭二次确认模态框
        const confirmModalEl = document.getElementById("common-seat-confirm-modal");
        if (confirmModalEl) {
          const confirmModal = bootstrap.Modal.getInstance(confirmModalEl);
          if (confirmModal) {
            confirmModal.dispose(); // 销毁实例而不是隐藏
          }
          // 立即强制移除模态框
          confirmModalEl.classList.remove('show', 'fade');
          confirmModalEl.style.display = 'none';
          confirmModalEl.setAttribute('aria-hidden', 'true');
          confirmModalEl.removeAttribute('aria-modal');
          confirmModalEl.removeAttribute('role');
        }

        // 再隐藏座席选择模态框
        this.hideSeatSelectionModal();

        // 立即清理所有残留的backdrop和body状态
        setTimeout(() => {
          const backdrops = document.querySelectorAll('.modal-backdrop');
          backdrops.forEach(backdrop => backdrop.remove());
          document.body.classList.remove('modal-open');
          document.body.style.removeProperty('overflow');
          document.body.style.removeProperty('padding-right');
        }, 100);

        // 显示成功消息
        if (typeof showMessage === "function") {
          showMessage("座席选择成功", "success");
        } else {
          alert("座席选择成功");
        }
      } else {
        console.error("座席选择失败:", result.message);
        // 恢复按钮状态
        button.disabled = false;
        button.innerHTML = `<i class="fas fa-check me-1"></i>确认选择 (${seatName})`;
        alert("座席选择失败: " + result.message);
      }
    } catch (error) {
      console.error("座席选择失败:", error);
      // 恢复按钮状态
      const button = document.getElementById("common-confirm-seat-selection");
      button.disabled = false;
      button.innerHTML = '<i class="fas fa-check me-1"></i>确认选择';
      alert("座席选择失败，请稍后重试");
    }
  }

  /**
   * 加载座席列表
   */
  async loadSeatList() {
    try {
      console.log("加载座席列表");

      const response = await fetch("/api/tccc/seat-pool/list/selectable");
      const result = await response.json();

      if (result.success) {
        this.renderSeatList(result.data);
      } else {
        this.showSeatError("获取座席列表失败: " + result.message);
      }
    } catch (error) {
      console.error("加载座席列表失败:", error);
      this.showSeatError("加载座席列表失败，请稍后重试");
    }
  }

  /**
   * 渲染座席列表
   */
  renderSeatList(seats) {
    const spinner = document.getElementById("common-seat-spinner");
    const seatList = document.getElementById("common-seat-list");
    const seatTableBody = document.getElementById("common-seat-table-body");

    // 隐藏加载动画，显示列表
    spinner.classList.add("d-none");
    seatList.classList.remove("d-none");

    // 清空表格
    seatTableBody.innerHTML = "";

    if (seats.length === 0) {
      seatTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">
                        <i class="fas fa-info-circle me-2"></i>
                        暂无可用座席，请联系管理员添加座席
                    </td>
                </tr>
            `;
      return;
    }

    // 渲染座席行
    seats.forEach((seat) => {
      const lastUsedUser = seat.lastUsedByUserName || "暂无";
      const lastUsedTime = seat.lastUsedAt
        ? this.formatDateTime(seat.lastUsedAt)
        : "暂无";
      const seatName = seat.seatName || seat.seatId;
      const serviceSource = seat.serviceSource === "ai" ? "AI服务" : "普通服务";

      const row = document.createElement("tr");
      row.className = "seat-row";
      row.dataset.serviceSource = seat.serviceSource;
      row.style.cursor = "pointer";
      row.innerHTML = `
                <td class="text-center">
                    <input type="radio" name="commonSeatSelection" value="${seat.seatId}" class="form-check-input" 
                           onchange="selectCommonSeat('${seat.seatId}')" style="transform: scale(1.2);">
                </td>
                <td>
                    <code class="text-primary">${seat.seatId}</code>
                </td>
                <td>
                    <strong>${seatName}</strong>
                </td>
                <td>
                    <span class="badge ${seat.serviceSource === "ai" ? "bg-info" : "bg-secondary"}">${serviceSource}</span>
                </td>
                <td>
                    <span class="text-muted">${lastUsedUser}</span>
                </td>
                <td>
                    <small class="text-muted">${lastUsedTime}</small>
                </td>
            `;

      // 添加点击行选择功能
      row.addEventListener("click", (e) => {
        if (e.target.type !== "radio") {
          const radio = row.querySelector('input[type="radio"]');
          radio.checked = true;
          this.selectSeat(seat.seatId);
        }
      });

      seatTableBody.appendChild(row);
    });
  }

  /**
   * 显示座席错误信息
   */
  showSeatError(message) {
    const spinner = document.getElementById("common-seat-spinner");
    const seatList = document.getElementById("common-seat-list");
    const seatError = document.getElementById("common-seat-error");
    const errorMessage = document.getElementById("common-seat-error-message");

    spinner.classList.add("d-none");
    seatList.classList.add("d-none");
    seatError.classList.remove("d-none");
    errorMessage.textContent = message;
  }

  /**
   * 获取cookie值
   */
  getCookie(name) {
    try {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) {
        return parts.pop().split(";").shift();
      }
      return null;
    } catch (error) {
      console.error("获取cookie失败:", error);
      return null;
    }
  }

  /**
   * 格式化日期时间
   */
  formatDateTime(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /**
   * 销毁实例
   */
  destroy() {
    this.stopPeriodicCheck();
    this.hideSeatSelectionModal();

    // 移除模态框DOM
    const modalElement = document.getElementById("common-seat-selection-modal");
    if (modalElement) {
      modalElement.remove();
    }

    this.isInitialized = false;
    console.log("公共座席选择模块已销毁");
  }
}

// 导出到全局作用域
if (typeof window !== "undefined") {
  window.CommonSeatSelection = CommonSeatSelection;

  // 添加静态方法，供session-check.js调用
  window.CommonSeatSelection.checkSeatSelectionForUser = function () {
    console.log("静态方法：检查座席选择状态");
    const instance = new CommonSeatSelection();
    instance.start();
  };
}

// 全局实例变量（延迟创建）
window.commonSeatSelection = null;

// 页面卸载时清理
window.addEventListener("beforeunload", () => {
  if (window.commonSeatSelection) {
    window.commonSeatSelection.destroy();
  }
});
