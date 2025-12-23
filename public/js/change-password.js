let passwordPolicy = null;
let userId = null;

function showToast(message, type = 'success') {
  const toastContainer = document.getElementById('toast-container');
  const toastId = `toast-${Date.now()}`;
  
  const bgClass = type === 'success' ? 'bg-success' : type === 'danger' ? 'bg-danger' : 'bg-warning';
  
  const toastHtml = `
    <div id="${toastId}" class="toast align-items-center text-white ${bgClass} border-0" role="alert">
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>
  `;
  
  toastContainer.insertAdjacentHTML('beforeend', toastHtml);
  
  const toastElement = document.getElementById(toastId);
  const toast = new bootstrap.Toast(toastElement, { delay: 3000 });
  toast.show();
  
  setTimeout(() => toastElement.remove(), 3500);
}

async function fetchPasswordPolicy() {
  try {
    const response = await fetch('/api/password/policy');
    if (!response.ok) throw new Error('获取密码策略失败');
    
    passwordPolicy = await response.json();
    
    document.getElementById('policy-description').textContent = 
      passwordPolicy.description || '请设置一个安全的密码';
  } catch (error) {
    console.error('Error fetching password policy:', error);
    document.getElementById('policy-description').textContent = '请设置一个安全的密码';
  }
}

async function validatePasswordPolicy(password) {
  try {
    const response = await fetch('/api/password/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    
    if (!response.ok) throw new Error('密码验证失败');
    
    return await response.json();
  } catch (error) {
    console.error('Error validating password:', error);
    return { isValid: false, errors: ['密码验证失败'] };
  }
}

async function getCurrentUserId() {
  try {
    const response = await fetch('/api/users/current');
    if (!response.ok) throw new Error('获取用户信息失败');
    
    const user = await response.json();
    return user.ID;
  } catch (error) {
    console.error('Error getting current user:', error);
    showToast('获取用户信息失败，请刷新页面重试', 'danger');
    return null;
  }
}

async function changePassword(newPassword) {
  try {
    if (!userId) throw new Error('用户信息未加载');

    const response = await fetch('/api/auth/force-change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: userId,
        newPassword: newPassword
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || '修改密码失败');
    }

    const result = await response.json();
    showToast(result.message || '密码修改成功，即将跳转到登录页面', 'success');
    
    setTimeout(() => window.location.href = '/login', 3000);
  } catch (error) {
    console.error('Error changing password:', error);
    showToast(error.message || '修改密码失败', 'danger');
  }
}

document.addEventListener('DOMContentLoaded', async function() {
  userId = await getCurrentUserId();
  if (!userId) {
    showToast('无法获取用户信息，请重新登录', 'danger');
    setTimeout(() => window.location.href = '/login', 2000);
    return;
  }

  await fetchPasswordPolicy();

  document.querySelectorAll('.password-toggle').forEach(toggle => {
    toggle.addEventListener('click', function() {
      const targetId = this.dataset.target;
      const input = document.getElementById(targetId);
      
      if (input.type === 'password') {
        input.type = 'text';
        this.classList.remove('bi-eye');
        this.classList.add('bi-eye-slash');
      } else {
        input.type = 'password';
        this.classList.remove('bi-eye-slash');
        this.classList.add('bi-eye');
      }
    });
  });

  document.getElementById('change-password-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (newPassword !== confirmPassword) {
      document.getElementById('confirm-password').classList.add('is-invalid');
      showToast('两次输入的密码不一致', 'danger');
      return;
    }

    document.getElementById('confirm-password').classList.remove('is-invalid');

    const policyValidation = await validatePasswordPolicy(newPassword);
    if (!policyValidation.isValid) {
      showToast(policyValidation.errors.join('；'), 'danger');
      return;
    }

    await changePassword(newPassword);
  });

  document.getElementById('confirm-password').addEventListener('input', function() {
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = this.value;

    if (newPassword && confirmPassword) {
      if (newPassword !== confirmPassword) {
        this.classList.add('is-invalid');
      } else {
        this.classList.remove('is-invalid');
      }
    }
  });
});
