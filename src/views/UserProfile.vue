<template>
  <div class="user-profile">
    <h2>用户信息完善</h2>
    <form @submit.prevent="updateProfile">
      <div>
        <label for="name">姓名:</label>
        <input type="text" id="name" v-model="name" required />
      </div>
      <div>
        <label for="gender">性别:</label>
        <select id="gender" v-model="gender" required>
          <option value="male">男</option>
          <option value="female">女</option>
          <option value="other">其他</option>
        </select>
      </div>
      <div>
        <label for="birthdate">出生日期:</label>
        <input type="date" id="birthdate" v-model="birthdate" required />
      </div>
      <div>
        <label for="contact">联系方式:</label>
        <input type="text" id="contact" v-model="contact" required />
      </div>
      <button type="submit">保存</button>
    </form>
    <p><a href="/data-upload">上传数据</a></p>
    <div class="data-upload-icon" @click="navigateTo('DataUpload')">
      <img src="@/pic/data_upload.svg" alt="数据上传" />
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      name: '',
      gender: '',
      birthdate: '',
      contact: ''
    };
  },
  created() {
    // 这里可以添加获取用户信息的逻辑
    this.name = '示例姓名';
    this.gender = 'male';
    this.birthdate = '2000-01-01';
    this.contact = '示例联系方式';
  },
  methods: {
    updateProfile() {
      const userInfo = {
        userId: 1, // 假设用户ID为1
        name: this.name,
        gender: this.gender,
        birthdate: this.birthdate,
        contact: this.contact
      };

      axios.post('http://localhost:3000/api/save-profile', userInfo)
        .then(response => {
          console.log('用户信息已保存:', response.data);
          alert('用户信息已保存成功！');
        })
        .catch(error => {
          console.error('保存用户信息失败:', error);
          alert('保存用户信息失败，请重试。');
        });
    },
    navigateTo(routeName) {
      this.$router.push({ name: routeName });
    }
  }
};
</script>

<style scoped src="./UserProfile.css"></style>
