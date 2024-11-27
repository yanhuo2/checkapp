<template>
  <div class="register">
    <h2>用户注册</h2>
    <form @submit.prevent="register">
      <div>
        <label for="username">用户名:</label>
        <input type="text" id="username" v-model="username" required />
      </div>
      <div>
        <label for="password">密码:</label>
        <input type="password" id="password" v-model="password" required />
      </div>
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
      <button type="submit">注册</button>
    </form>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      username: '',
      password: '',
      name: '',
      gender: '',
      birthdate: '',
      contact: ''
    };
  },
  methods: {
    register() {
      const userData = {
        username: this.username,
        password: this.password,
        name: this.name,
        gender: this.gender,
        birthdate: this.birthdate,
        contact: this.contact
      };

      axios.post('http://localhost:3000/api/register', userData)
        .then(response => {
          console.log('用户注册成功:', response.data);
          alert('用户注册成功！');
          // 注册成功后重定向到登录页面
          this.$router.push({ name: 'Login' });
        })
        .catch(error => {
          console.error('用户注册失败:', error);
          alert('用户注册失败，请重试。');
        });
    }
  }
};
</script>

<style scoped>
.register {
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 5px;
}
.register h2 {
  text-align: center;
}
.register form div {
  margin-bottom: 15px;
}
.register label {
  display: block;
  margin-bottom: 5px;
}
.register input, .register select {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}
.register button {
  width: 100%;
  padding: 10px;
  background-color: #42b983;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.register button:hover {
  background-color: #3ca97a;
}
</style>
