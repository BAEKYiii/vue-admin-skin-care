<template>
  <div class="login-form">
    <!-- 表单头部 -->
    <div class="form-header">
      <h2 class="form-title">欢迎登录</h2>
    </div>

    <!-- 登录表单 -->
    <div class="form-body">
      <el-form :model="loginForm" status-icon :rules="rules" ref="loginForm">
        <!-- 账号输入 -->
        <el-form-item prop="userAccount">
          <div class="input-wrapper">
            <i class="fas fa-user input-icon"></i>
            <el-input
              v-model="loginForm.userAccount"
              autocomplete="on"
              placeholder="请输入邮箱或账号名称"
              @keyup.enter.native="submitForm('loginForm')"
              class="custom-input">
            </el-input>
          </div>
        </el-form-item>

        <!-- 密码输入 -->
        <el-form-item prop="passWord">
          <div class="input-wrapper">
            <i class="fas fa-lock input-icon"></i>
            <el-input
              type="password"
              show-password
              v-model="loginForm.passWord"
              autocomplete="off"
              placeholder="请输入密码"
              @keyup.enter.native="submitForm('loginForm')"
              class="custom-input">
            </el-input>
          </div>
        </el-form-item>

        <!-- 记住我 & 找回密码 -->
        <div class="form-options">
          <label class="remember-me">
            <input type="checkbox" v-model="rememberMe">
            <span class="checkmark"></span>
            <span class="label-text">记住我</span>
          </label>
          <router-link to="/forgotPassword" class="forgot-link">忘记密码？</router-link>
        </div>

        <!-- 登录按钮 -->
        <el-form-item class="submit-item">
          <button type="button" class="submit-btn" v-preventReClick @click="submitForm('loginForm')">
            <span>登 录</span>
            <i class="fas fa-arrow-right"></i>
          </button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 注册引导 -->
    <div class="form-footer">
      <span class="footer-text">还没有账号？</span>
      <router-link class="register-link" to="/registerForm">立即加入</router-link>
    </div>
  </div>
</template>

<script>
import store from "../../store";

export default {
  name: "Login-Form",
  data() {
    return {
      //checkCodeKey
      checkCodeKey: null,
      //验证码图片URL
      checkCodeUrl: null,
      //记住我
      rememberMe: true,
      //登录表单
      loginForm: {
        userAccount: '',
        passWord: '',
      },
      //表单的验证规则
      rules: {
        userAccount: [
          {required: true, message: '请输入帐号', trigger: 'blur'}
        ],
        passWord: [
          {required: true, message: '请输入密码', trigger: 'blur'}
        ],
      }
    }
  },
  methods: {
    //提交登录信息
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          let loading = this.$loading({lock: true, text: "登录中", background: "rgba(255,255,255,0.1)"});
          this.$http.post("/login?username=" + this.loginForm.userAccount + "&password=" + this.loginForm.passWord).then((res) => {
            loading.close();
            if (res.data.code === 200) {
              let role = res.data.data.role;
              localStorage.setItem("satoken",res.data.data.sessionId);
              this.$store.commit('setToken', res.data.data.sessionId);
              this.$store.commit('setRole', res.data.data.role);
              this.$store.commit('setUser', res.data.data.user);
              this.$store.commit('setRoleInfo', res.data.data.roleInfo);
              this.$http.post('/vip/existsVip?accountNumber=' + this.loginForm.userAccount).then((rep) => {
                if (rep.data.code === 200) {
                  let user = this.$store.state.user;
                  user['isVip'] = rep.data.data;
                  this.$store.commit('setUser', user);
                  localStorage.setItem("store", JSON.stringify(this.$store.state))
                  let hours = new Date().getHours();
                  let str;
                  if (hours > 7 && hours < 12) {
                    str = '上午好!'
                  } else if (hours >= 12 && hours <= 13) {
                    str = '中午好!'
                  } else if (hours > 13 && hours <= 18) {
                    str = '下午好!'
                  } else if (hours > 18 && hours < 22) {
                    str = '晚上好!'
                  } else {
                    str = '晚上好!'
                  }
                  let message = '欢迎登录商城';
                  if (user.status === 'ADMIN') {
                    message += '后台系统';
                  }
                  this.$notify({title: str, message: message, type: 'success', offset: 50});
                  if (user.status === 'ADMIN') {  // 管理员身份，进入前端页面
                    this.$router.push('/HomePage');
                  } else {
                    this.$router.push('/RecommendHome');
                  }
                } else {
                  this.$msg.error({message: res.data.message, showClose: true, duration: 1500});
                }
              }).catch((err) => {
                console.error(err)
                this.$msg.error(err)
              })
            } else {
              this.$msg.error({message: res.data.message, showClose: true, duration: 1500});
            }
          }).catch((err) => {
            loading.close();
            this.$msg.error({message: '登录失败，' + err, showClose: true, duration: 1500});
          })
        } else {
          return false;
        }
      });
    }
  },
  created() {

  }
}
</script>

<style scoped>
/* 登录表单容器 */
.login-form {
  width: 100%;
  max-width: 380px;
  margin: 0 auto;
}

/* 表单头部 */
.form-header {
  margin-bottom: 24px;
  text-align: center;
}

.form-title {
  font-size: 22px;
  font-weight: 600;
  color: #5D4037;
  margin: 0 0 6px 0;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

.form-subtitle {
  font-size: 13px;
  color: #A1887F;
  margin: 0;
}

/* 表单主体 */
.form-body {
  margin-bottom: 20px;
}

/* 输入框包装器 */
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 14px;
  z-index: 10;
  color: #BCAAA4;
  font-size: 16px;
}

/* 自定义输入框样式 */
.login-form .custom-input >>> .el-input__inner {
  width: 100%;
  height: 46px;
  padding: 0 16px 0 44px;
  border: 1px solid #E8E8E8;
  border-radius: 0;
  font-size: 14px;
  color: #333;
  background: #FAFAFA;
  box-sizing: border-box;
  outline: none;
}

.login-form .custom-input >>> .el-input__inner:focus {
  border-color: #D4A574;
  background: #FFFFFF;
  box-shadow: 0 0 0 2px rgba(212, 165, 116, 0.2);
}

.login-form .custom-input >>> .el-input__inner::placeholder {
  color: #C4A6AA;
}

/* 表单选项行 */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 18px 0 24px;
}

/* 记住我复选框 */
.remember-me {
  display: flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
}

.remember-me input[type="checkbox"] {
  display: none;
}

.remember-me .checkmark {
  width: 18px;
  height: 18px;
  border: 1px solid #E3C4C8;
  border-radius: 6px;
  margin-right: 8px;
  position: relative;
  background: #FFFDF9;
}

.remember-me input:checked + .checkmark {
  background: #FFB6C1;
  border-color: #FFB6C1;
}

.remember-me input:checked + .checkmark::after {
  content: '';
  position: absolute;
  left: 6px;
  top: 2px;
  width: 4px;
  height: 9px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.remember-me .label-text {
  font-size: 13px;
  color: #8A6B70;
}

/* 忘记密码链接 */
.forgot-link {
  font-size: 13px;
  color: #FF8FA3;
  text-decoration: none;
}

.forgot-link:hover {
  color: #FF6F92;
}

/* 提交按钮 */
.submit-item {
  margin-bottom: 0;
}

.submit-btn {
  width: 100%;
  height: 46px;
  background: pink;
  border: none;
  border-radius: 0;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  letter-spacing: 1px;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

.submit-btn:hover {
  background: #f4a3b2 ;
}

.submit-btn i {
  font-size: 14px;
}

/* 表单底部 */
.form-footer {
  text-align: center;
  padding-top: 18px;
}

.footer-text {
  font-size: 13px;
  color: #A08B7A;
}

.register-link {
  font-size: 13px;
  color: #FF8FA3;
  text-decoration: none;
  font-weight: 500;
  margin-left: 4px;
}

.register-link:hover {
  color: #FF6F92;
}

/* Element UI 表单项间距调整 */
.login-form >>> .el-form-item {
  margin-bottom: 18px;
}

.login-form >>> .el-form-item__error {
  padding-top: 4px;
  font-size: 12px;
}
</style>
