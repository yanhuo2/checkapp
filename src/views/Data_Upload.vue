<template>
  <div class="data-upload">
    <h2>数据上传</h2>
    <div class="settings-icon" @click="navigateTo('UserProfile')">
      <img src="@/pic/settings.svg" alt="设置" />
    </div>
    <div class="icons">
      <div @click="navigateTo('HealthMetrics')">
        <img src="@/pic/history_record.svg" alt="指标记录" />
        <p>指标记录</p>
      </div>
      <div @click="navigateTo('ExerciseLogs')">
        <img src="@/pic/exercise.svg" alt="运动打卡" />
        <p>运动打卡</p>
      </div>
      <div @click="navigateTo('DietLogs')">
        <img src="@/pic/food.svg" alt="饮食记录" />
        <p>饮食记录</p>
      </div>
      <div @click="navigateTo('WeightLogs')">
        <img src="@/pic/weight.svg" alt="体重记录" />
        <p>体重记录</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DataUpload',
  methods: {
    navigateTo(routeName) {
      this.$router.push({ name: routeName });
    }
  }
};
</script>

<style scoped>
.data-upload {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
  text-align: center;
}

.settings-icon {
  position: absolute;
  top: 10px;
  right: 10px;
  cursor: pointer;
}

.settings-icon img {
  width: 30px;
  height: 30px;
}

.icons {
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
}

.icons div {
  cursor: pointer;
  margin: 15px;
}

.icons img {
  width: 80px;
  height: 80px;
}

.icons p {
  margin-top: 10px;
}
</style>
