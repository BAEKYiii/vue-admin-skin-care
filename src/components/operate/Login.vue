<template>
  <div class="auth-page">
    <!-- 主容器：左右布局 -->
    <div class="auth-container">
      <!-- 左侧品牌区 -->
      <div class="brand-panel">
        <img src="../../assets/img/2.png" alt="玩具熊" class="bear-logo">
        <h1 class="app-name">肤语智研</h1>
        <p class="app-slogan">肤语轻诉，智研呵护</p>
      </div>

      <!-- 右侧表单区 -->
      <div class="form-panel">
        <router-view/>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "Login",
  data() {
    return {}
  },
  methods: {},
  created() {}
}
</script>

<style scoped>
/* 页面基础 */
.auth-page {
  width: 100%;
  min-height: 100vh;
  background: url('../../assets/img/bg.jpeg') center center / cover no-repeat fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 主容器：左右布局 */
.auth-container {
  display: flex;
  width: 100%;
  max-width: 880px;
  min-height: 540px;
  background: #fff;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

/* 左侧品牌区 */
.brand-panel {
  width: 373px;
  flex-shrink: 0;
  background: pink;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 30px;
  text-align: center;
}

.bear-logo {
  width: 230px;
  height: auto;
  margin-bottom: 24px;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.1));
}

.app-name {
  font-size: 28px;
  font-weight: 700;
  color: #5D4037;
  margin: 0 0 10px 0;
  letter-spacing: 3px;
}

.app-slogan {
  font-size: 13px;
  color: #8D6E63;
  margin: 0;
  letter-spacing: 2px;
}

/* 右侧表单区 */
.form-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 50px 40px;
  background: #fff;
}

/* 移动端适配 */
@media (max-width: 768px) {
  .auth-container {
    flex-direction: column;
    max-width: 400px;
    min-height: auto;
  }

  .brand-panel {
    width: 100%;
    padding: 30px 20px;
  }

  .bear-logo {
    width: 120px;
    margin-bottom: 16px;
  }

  .app-name {
    font-size: 24px;
  }

  .form-panel {
    padding: 30px 24px;
  }
}
</style>
