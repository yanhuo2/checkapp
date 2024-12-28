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
    document.getElementById('order-id-display').textContent = orderId;

    // 获取订单详情并填充到页面中
    fetch(`/api/orders/${orderId}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.json();
        })
        .then(data => {
            console.log(data)
            // 填充客户信息
            document.getElementById('customer-name').textContent = data.customer_name;
            document.getElementById('customer-phone').textContent = data.customer_phone;
            // 假设性别字段对应年龄（如果需要年龄，可能需要从数据库中获取更详细的信息）
            document.getElementById('customer-age').textContent = data.customer_gender;
            document.getElementById('customer-orderid').textContent = data.Order_Code;

            // 填充订单信息
            document.getElementById('order-time').textContent = data.Order_Time;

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
        })
        .catch(error => {
            console.error('Error fetching order details:', error);
            alert('无法获取订单详情');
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
        .catch(error => {
            console.error('Error updating advice:', error);
            alert('无法更新建议内容');
        });
    });
});
