function showToast(message) {
    const toastElement = document.getElementById('liveToast');
    const toastBody = toastElement.querySelector('.toast-body');
    toastBody.textContent = message;
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    setTimeout(() => {
        toast.hide();
    }, 2000);
}

document.addEventListener('DOMContentLoaded', () => {
    const url = new URL(window.location.href);
    const orderId = url.pathname.split('/').pop();

    if (!orderId) {
        alert('无效的 OrderID');
        window.location.href = '/AdviceList.html';
        return;
    }

    document.getElementById('order-id').value = orderId;

    // 获取建议内容并填充到表单中
fetch(`/api/advice/byOrderID/${orderId}`)
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(data => {
        const container = document.getElementById('advice-inputs-container');
        container.innerHTML = ''; // 清空容器

        data.forEach(advice => {
            const div = document.createElement('div');
            div.className = 'mb-3';

            const label = document.createElement('label');
            label.className = 'form-label';
            label.textContent = advice.adviceTypeName;
            label.setAttribute('for', `advice-text-${advice.id}`);

            const textarea = document.createElement('textarea');
            textarea.className = 'form-control';
            textarea.id = `advice-text-${advice.adviceTypeId}`;
            textarea.name = `advice-text-${advice.adviceTypeId}`;
            textarea.rows = 5;
            textarea.required = true;
            textarea.value = advice.adviceText;

            div.appendChild(label);
            div.appendChild(textarea);
            container.appendChild(div);
        });
    })
    .catch(error => {
        console.error('Error fetching advice:', error);
        alert('无法获取建议内容');
    });

    // 处理表单提交事件
    document.getElementById('edit-advice-form').addEventListener('submit', (event) => {
        event.preventDefault();

        const adviceInputs = document.querySelectorAll('[name^="advice-text-"]');
const adviceData = {};

adviceInputs.forEach(input => {
    const adviceId = input.id.split('-').pop();
    adviceData[adviceId] = input.value;
});

console.log("正在发送更新请求，OrderID:", orderId);
console.log("更新数据:", Object.entries(adviceData).map(([adviceId, adviceText]) => ({ adviceId, adviceText })));

fetch(`/api/advice/UpdatebyOrderID/${orderId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(Object.entries(adviceData).map(([adviceId, adviceText]) => ({ adviceId, adviceText })))
    })
.then(response => {
    if (response.status == 200) {
        showToast("提交成功");
        setTimeout(() => {
            window.history.back();
        }, 3000);
    } else {
        console.log("响应状态:", response.status);
        return response.json();
    }
})

    });
});
