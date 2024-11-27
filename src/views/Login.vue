<template>
  <div class="login">
    <h2>用户登录</h2>
    <form @submit.prevent="login">
      <div>
        <label for="username">用户名:</label>
        <input type="text" id="username" v-model="username" required />
      </div>
      <div>
        <label for="password">密码:</label>
        <input type="password" id="password" v-model="password" required />
      </div>
      <button type="submit">登录</button>
    </form>
    <p>还没有账号？<a href="/register">前往注册</a></p>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      username: '',
      password: ''
    };
  },
  methods: {
    login() {
      const userData = {
        username: this.username,
        password: this.password
      };

      axios.post('http://localhost:3000/api/login', userData)
        .then(response => {
          console.log('登录成功:', response.data);
          alert('登录成功！');
          // 将用户信息存储到 localStorage
          localStorage.setItem('user', JSON.stringify(response.data));
          // 登录成功后重定向到数据上传页面
          this.$router.push({ name: 'DataUpload' });
        })
        .catch(error => {
          console.error('登录失败:', error);
          alert('用户名或密码错误，请重试。');
        });
    }
  }
};
</script>

<style scoped>
.login {
  max-width: 400px;
  margin: 0 auto;
  padding: 20px;
  border: 1px solid #ccc;
  border-radius: 5px;
}
.login h2 {
  text-align: center;
}
.login form div {
  margin-bottom: 15px;
}
.login label {
  display: block;
  margin-bottom: 5px;
}
.login input {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}
.login button {
  width: 100%;
  padding: 10px;
  background-color: #42b983;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.login button:hover {
  background-color: #3ca97a;
}
</style>
