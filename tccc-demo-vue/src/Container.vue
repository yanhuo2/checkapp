<script setup>
import { ref, onMounted } from 'vue'
import Tabs from './components/Tabs.vue'
const arrowImg = 'https://tccc.qcloud.com/assets/arrow.png';
const activeId = ref(0)
const items =[{label: '电话客服'}, {label: '在线客服'}, {label: '音频视频客服'}]
const seat = ref('')
const status = ref('')
const number = ref('')
const loading = ref(false)
const isError = ref(false)
const errorField = ref('')

const statusMap = {
  offline: '已下线',
  disconnect: '网络断开，重连中',
  free: '空闲中',
  busy: '忙碌中',
  rest: '小休中',
  countdown: '话后倒计时',
  arrange: '话后整理中',
  notReady: '示忙中',
}

const errorFieldMap = {
  'InvalidParameterValue.InstanceNotExist': 'sdkAppId',
  'InvalidParameterValue.AccountNotExist': 'userId',
  'AuthFailure.SignatureFailure': 'secretKey或secretId',
  'AuthFailure.SecretIdNotFound': 'secretId',
};

const injectTCCC = ({ token, sdkAppId, userId, sdkUrl }) => {
  const scriptDom = document.createElement('script')
  scriptDom.setAttribute('crossorigin', 'anonymous')
  scriptDom.dataset.token = token
  scriptDom.dataset.sdkAppId = sdkAppId
  scriptDom.dataset.userid = userId
  scriptDom.src = sdkUrl
  document.body.appendChild(scriptDom)
  scriptDom.addEventListener('load', () => {
    // ready事件必须监听，否则容易发生tccc不存在的错误，所有呼入呼出的逻辑必须在ready事件触发后才可以调用
    window.tccc.on('ready', () => {
      // 以下为Demo逻辑，非业务必须。业务代码主要实现都在这个部分
      const statusVal = window.tccc.Agent.getStatus()
      status.value = statusVal;
      seat.value = userId;
    })
    // 以下为Demo逻辑，非接入必须
    setInterval(() => {
      const statusVal = window.tccc.Agent.getStatus()
      status.value = statusVal;
    }, 200)
  })
}

onMounted(() => {
  // 获取Token的方法必须在页面初始化时第一优先级调用
  fetch('/loginTCCC')
    .then((res) => res.json())
    .then((res) => {
      // 以下为Demo逻辑，需要替换为业务逻辑
      if (res.code) {
        if (res.type) {
          isError.value = true;
          errorField.value = errorFieldMap[res.code]
        } else {
          isError.value = true;
          if (errorFieldMap[res.code]) {
            errorField.value = errorFieldMap[res.code]
          } else {
            alert(res.errMsg);
          }
          return;
        }
      }
      // 调用成功后才可以开始执行TCCC的注入
      injectTCCC({
        token: res.token,
        userId: res.userId,
        sdkUrl: res.sdkUrl,
        sdkAppId: res.sdkAppId,
      })
    })
    .catch((error) => {
      console.error(`获取Token失败：${error.message}`)
    })
})

const handleCallout = async () => {
  if (loading.value) {
    return
  }
  loading.value = true
  // 调用呼出方法的核心代码
  try {
    await window.tccc.Call.startOutboundCall({ phoneNumber: number.value })
  } catch (error) {
    console.error(`呼出失败：${error.message}`)
  } finally {
    loading.value = false
  }
}

</script>

<template>
  <div class="container">
  <div class="globalErrorContainer">
      <div class="title">腾讯云呼叫中心座席端SDK</div>
    <div v-if="isError">
      <div class="subTitle1">{{ errorField }}参数配置错误，请在server/dev.js文件中配置正确的参数</div>
      <div class="listItem">sdkAppId：您创建的应用ID，登录<a class="link" target="_blank"
            href='https://console.cloud.tencent.com/ccc' rel="noreferrer">云呼叫中心控制台</a>即可查看</div>
        <div class="listItem">userId: 座席账号，通常为邮箱格式，可以在<a class="link" target="_blank"
            href="https://cloud.tencent.com/document/product/679/73528" rel="noreferrer">管理端-客服管理</a>进行查看（可参考<a
            class="link" target="_blank" href='https://cloud.tencent.com/document/product/679/84662'
            rel="noreferrer">《登录管理端指引》</a> 进行登录)
        </div>
        <div class="listItem">secretId和secretKey：开发者调用云 ApI 所需凭证，通过<a class="link" target="_blank"
            href='https://cloud.tencent.com/document/product/679/73528' rel="noreferrer">腾讯云控制台</a>创建。</div>
        <div class="listBottom">详细说明可以参考文档<a class="link" target="_blank"
            href='https://cloud.tencent.com/document/product/679/84676' rel="noreferrer">《初始化SDK》</a></div>
      </div>
      <div v-else>
        <Tabs :items="items" :activeId="activeId" @active="id => activeId = id"/>
        <div v-if="activeId === 0">
          <section class="section">
            <div class="subTitle">拨打电话</div>
            <div class="text">
              参考
              <a class="link" target="_blank"
                href="https://cloud.tencent.com/document/product/679/84670">《配置电话呼出》</a>配置后，可在此拨打电话：
            </div>
            <div>
              <input class="input" v-model="number" placeholder="请输入电话号码" />
              <button class="button" @click="handleCallout">拨打</button>
            </div>
          </section>
          <section class="section">
            <div class="subTitle">接听电话</div>
            <div class="text">
              参考
              <a class="link" target="_blank"
                href="https://cloud.tencent.com/document/product/679/84671">《配置电话呼入》</a>配置后，拨打您的号码，在该Demo页可以进行接听
            </div>
          </section>
          <section class="section">
            <div class="subTitle">座席状态</div>
            <div class="list">账号：{{ seat || '加载中...' }}</div>
            <div class="list">状态：{{ statusMap[status] || '加载中...' }}</div>
          </section>
        </div>
        <div v-if="activeId === 1">
          <section class="section">
            <div class="subTitle">打开用户端</div>
            <div class="list">参考 <a href="https://cloud.tencent.com/document/product/679/84672" target="_blank" rel="noopener noreferrer">《配置在线客服》</a>配置后，在管理端打开用户端链接</div>
            <img src="https://iot.gtimg.com/cdn/ad/shuaisguo/1698143881052.png" alt="" />
          </section>
          <section class="section">
            <div class="subTitle">将工作台嵌入页面</div>
            <div class="list">除了用右下角浮层方式打开工作台，还可以将工作台嵌入任意DOM元素中</div>
          </section>
        </div>
        <div v-if="activeId === 2">
          <section class="section">
            <div class="subTitle">配置并使用</div>
            <div class="list">参考文档 <a href="https://cloud.tencent.com/document/product/679/84673" target="_blank" rel="noopener noreferrer">《配置音频客服》</a>、<a href="https://cloud.tencent.com/document/product/679/84674" target="_blank" rel="noopener noreferrer">《配置视频客服》</a>进行配置</div>
            <div class="list">打开用户端和坐席进行通话</div>
          </section>
        </div>
        <section class="section">
          <div style="margin-top: 1em">坐席端 SDK 文档：<a style="color: #10a37f" href="https://cloud.tencent.com/document/product/679/72044" target="_blank" rel="noreferrer">https://cloud.tencent.com/document/product/679/72044</a>
          </div>
          <div class="group">
            有问题可进入<a style="color: #10a37f;" href="https://zhiliao.qq.com/s/cHBOFIIM62C6" target="_blank">TCCC 社群</a>咨询。
          </div>

        </section>
        <section class="bottomSection">
          <div class="clickHint">点击此处打开工作台</div>
          <img width="235" height="235" :src="arrowImg" />
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.section{
  font-size: 14px;
  color: #333;
}
.container a{
  color: #10a37f;
}
.title {
  width: 100%;
  font-size: 36px;
  font-weight: 400;
  text-align: center;
  padding: 20px 0;
  color: #333;
}

.subTitle {
  font-size: 20px;
  font-weight: 400;
  width: 100%;
  text-align: left;
  color: #333;
}

.subTitle1 {
  font-size: 20px;
  font-weight: 400;
  width: 100%;
  text-align: left;
  color: #333;
  padding: 30px 0;
}

.link {
  font-size: 14px;
  color: #3FCFB8;
  text-decoration: none;
}

.text {
  font-size: 14px;
  width: 100%;
  text-align: left;
  padding: 10px 0;
  color: #333;
}

.button {
  background-color: #10a37f;
  color: #fff;
  width: 142px;
  height: 50px;
  border-radius: 5px;
  border: none;
  cursor: pointer;
}

.input {
  width: 306px;
  height: 50px;
  border: 1px solid #10a37f;
  border-radius: 5px;
  margin-right: 20px;
  padding-left: 10px;
}

.section {
  width: 500px;
  margin: 15px 0;
  align-items: flex-start;
}

.group {
  font-size: 14px;
  color: #333;
  margin-top: 10px;
}

.list {
  font-size: 14px;
  margin: 10px 0;
  color: #333;
}

.bottomSection {
  position: absolute;
  right: 68px;
  bottom: 24px;
  text-align: start;
  box-sizing: border-box;
  pointer-events: none;
  user-select: none;
}

.clickHint {
  font-size: 14;
  color: #bcbcbc;
  width: 100%;
  margin-bottom: -10;
}

.globalErrorContainer {
  flex-direction: column;
  justify-content: flex-start;
}

.listItem {
  line-height: 50px;
  color: #666;
  width: 800px;
  font-size: 14px;
}

.listBottom {
  padding: 20px 0;
  line-height: 40px;
  color: #666;
  width: 500px;
  font-size: 14px;
}
</style>