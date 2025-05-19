document.addEventListener('DOMContentLoaded', function() {
    // 获取页面元素
    const heightSlider = document.getElementById('height-slider');
    const weightSlider = document.getElementById('weight-slider');
    const heightValue = document.getElementById('height-value');
    const weightValue = document.getElementById('weight-value');
    const bmiValue = document.getElementById('bmi-value');
    const bmiCategory = document.getElementById('bmi-category');
    const bmiIndicator = document.getElementById('bmi-indicator');
    const bmiMessage = document.getElementById('bmi-message');
    const resetBtn = document.getElementById('reset-btn');

    // 初始值
    let height = parseInt(heightSlider.value);
    let weight = 90; // 初始体重为90公斤
    
    // 设置滑块初始值
    weightSlider.value = weight;
    
    // 更新身高值显示
    function updateHeightValue() {
        heightValue.textContent = height;
        calculateBMI();
    }
    
    // 更新体重值显示
    function updateWeightValue() {
        weightValue.textContent = weight;
        calculateBMI();
    }
    
    // 计算BMI并更新界面
    function calculateBMI() {
        // BMI = 体重(kg) / 身高²(m²)
        const heightInMeters = height / 100;
        const bmi = weight / (heightInMeters * heightInMeters);
        const roundedBMI = Math.round(bmi); // 取整数
        
        bmiValue.textContent = roundedBMI;
        
        // 更新BMI指示器位置（基于0-100%的刻度）
        let indicatorPosition;
        let category;
        let message;
        
        // 移除所有可能的类
        bmiCategory.classList.remove('underweight', 'normal', 'overweight', 'obese');
        bmiIndicator.classList.remove('underweight', 'normal', 'overweight', 'obese');
        bmiMessage.classList.remove('underweight', 'normal', 'overweight', 'obese');
        
        if (roundedBMI < 18.5) {
            // 偏瘦
            indicatorPosition = (roundedBMI / 40) * 100;
            if (indicatorPosition < 0) indicatorPosition = 0;
            if (indicatorPosition > 25) indicatorPosition = 25;
            category = '偏瘦';
            message = '体重过轻，建议适当增加营养摄入，均衡饮食，提高身体质量。';
            bmiCategory.classList.add('underweight');
            bmiIndicator.classList.add('underweight');
            bmiMessage.classList.add('underweight');
        } else if (roundedBMI < 24) {
            // 理想
            indicatorPosition = 25 + ((roundedBMI - 18.5) / 5.5) * 25;
            if (indicatorPosition > 50) indicatorPosition = 50;
            category = '理想';
            message = '恭喜！你的BMI属于理想范围，继续保持健康的生活方式。';
            bmiCategory.classList.add('normal');
            bmiIndicator.classList.add('normal');
            bmiMessage.classList.add('normal');
        } else if (roundedBMI < 28) {
            // 偏胖
            indicatorPosition = 50 + ((roundedBMI - 24) / 4) * 25;
            if (indicatorPosition > 75) indicatorPosition = 75;
            category = '偏胖';
            message = '超重了，稍微努力一下就能拥有完美身材。加油！';
            bmiCategory.classList.add('overweight');
            bmiIndicator.classList.add('overweight');
            bmiMessage.classList.add('overweight');
        } else {
            // 肥胖
            indicatorPosition = 75 + ((roundedBMI - 28) / 12) * 25;
            if (indicatorPosition > 95) indicatorPosition = 95;
            category = '肥胖';
            message = '需要认真考虑减重计划，合理饮食和坚持运动是减重的关键。';
            bmiCategory.classList.add('obese');
            bmiIndicator.classList.add('obese');
            bmiMessage.classList.add('obese');
        }
        
        bmiIndicator.style.left = `${indicatorPosition}%`;
        bmiCategory.textContent = category;
        bmiMessage.textContent = message;
    }
    
    // 身高滑块事件
    heightSlider.addEventListener('input', function() {
        height = parseInt(this.value);
        updateHeightValue();
    });
    
    // 体重滑块事件
    weightSlider.addEventListener('input', function() {
        weight = parseInt(this.value);
        updateWeightValue();
    });
    
    // 初始化
    updateHeightValue();
    updateWeightValue();
}); 