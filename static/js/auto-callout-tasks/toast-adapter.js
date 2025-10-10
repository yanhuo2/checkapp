/**
 * Toast通知系统适配器
 * 基于 SweetAlert2 实现，保持原有API接口
 */

class ToastNotification {
    constructor() {
        this.checkSweetAlert();
    }

    /**
     * 检查 SweetAlert2 是否已加载
     */
    checkSweetAlert() {
        if (typeof Swal === 'undefined') {
            console.error('[Toast] SweetAlert2 未加载！请确保已引入 sweetalert2 库。');
        } else {
            console.log('[Toast] SweetAlert2 已加载，版本:', Swal.version);
        }
    }

    /**
     * 显示Toast消息
     */
    show(message, type = 'info', duration = 3000) {
        console.log(`[Toast] 显示${type}消息:`, message);
        
        if (typeof Swal === 'undefined') {
            console.error('[Toast] SweetAlert2 未加载，回退到 alert');
            alert(message);
            return;
        }

        const iconMap = {
            success: 'success',
            error: 'error',
            warning: 'warning',
            info: 'info'
        };

        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: iconMap[type] || 'info',
            title: message,
            showConfirmButton: false,
            timer: duration,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.addEventListener('mouseenter', Swal.stopTimer);
                toast.addEventListener('mouseleave', Swal.resumeTimer);
            },
            customClass: {
                popup: 'toast-popup',
                icon: 'toast-icon',
                title: 'toast-title'
            }
        });
    }

    /**
     * 成功提示
     */
    success(message, duration = 3000) {
        return this.show(message, 'success', duration);
    }

    /**
     * 错误提示
     */
    error(message, duration = 4000) {
        return this.show(message, 'error', duration);
    }

    /**
     * 警告提示
     */
    warning(message, duration = 3500) {
        return this.show(message, 'warning', duration);
    }

    /**
     * 信息提示
     */
    info(message, duration = 3000) {
        return this.show(message, 'info', duration);
    }

    /**
     * 确认对话框
     */
    async confirm(message, options = {}) {
        console.log('[Toast] 显示确认对话框:', message);
        
        if (typeof Swal === 'undefined') {
            console.error('[Toast] SweetAlert2 未加载，回退到 confirm');
            return confirm(message);
        }

        const result = await Swal.fire({
            title: options.title || '确认操作',
            html: message,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: options.confirmText || '确定',
            cancelButtonText: options.cancelText || '取消',
            confirmButtonColor: '#007bff',
            cancelButtonColor: '#6c757d',
            reverseButtons: false,
            focusConfirm: false,
            allowOutsideClick: options.allowOutsideClick !== undefined ? options.allowOutsideClick : true,
            allowEscapeKey: options.allowEscapeKey !== undefined ? options.allowEscapeKey : true,
            customClass: {
                popup: 'confirm-popup',
                title: 'confirm-title',
                htmlContainer: 'confirm-content',
                confirmButton: 'btn btn-primary',
                cancelButton: 'btn btn-secondary'
            },
            buttonsStyling: false
        });

        return result.isConfirmed;
    }

    /**
     * 输入对话框
     */
    async prompt(message, defaultValue = '', options = {}) {
        console.log('[Toast] 显示输入对话框:', message);
        
        if (typeof Swal === 'undefined') {
            console.error('[Toast] SweetAlert2 未加载，回退到 prompt');
            return prompt(message, defaultValue);
        }

        const result = await Swal.fire({
            title: options.title || '输入信息',
            html: message,
            input: 'text',
            inputValue: defaultValue,
            inputPlaceholder: options.placeholder || '',
            showCancelButton: true,
            confirmButtonText: options.confirmText || '确定',
            cancelButtonText: options.cancelText || '取消',
            confirmButtonColor: '#007bff',
            cancelButtonColor: '#6c757d',
            reverseButtons: false,
            allowOutsideClick: options.allowOutsideClick !== undefined ? options.allowOutsideClick : true,
            allowEscapeKey: options.allowEscapeKey !== undefined ? options.allowEscapeKey : true,
            inputValidator: (value) => {
                // 允许空值
                return null;
            },
            customClass: {
                popup: 'prompt-popup',
                title: 'prompt-title',
                htmlContainer: 'prompt-content',
                input: 'form-control',
                confirmButton: 'btn btn-primary',
                cancelButton: 'btn btn-secondary'
            },
            buttonsStyling: false
        });

        if (result.isDismissed) {
            return null;
        }

        return result.value || '';
    }
}

// 全局实例
window.toast = new ToastNotification();

// 在DOM加载完成后进行检查
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('[Toast] DOM已加载，Toast系统已准备就绪');
    });
} else {
    console.log('[Toast] Toast系统已准备就绪');
}

