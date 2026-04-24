<template>
  <div class="register-form">
    <!-- 表单头部 -->
    <div class="form-header">
      <h2 class="form-title">创建账号</h2>
    </div>

    <!-- 注册表单 -->
    <div class="form-body">
      <el-form :model="registerForm" status-icon :rules="rules" ref="registerForm">
        <!-- 昵称输入 -->
        <el-form-item prop="userName">
          <div class="input-wrapper">
            <i class="fas fa-user input-icon"></i>
            <el-input
              v-model="registerForm.userName"
              autocomplete="on"
              placeholder="请输入昵称"
              class="custom-input">
            </el-input>
          </div>
        </el-form-item>

        <!-- 邮箱输入 -->
        <el-form-item prop="userAccount">
          <div class="input-wrapper">
            <i class="fas fa-envelope input-icon"></i>
            <el-input
              v-model="registerForm.userAccount"
              autocomplete="off"
              placeholder="请输入邮箱"
              class="custom-input">
            </el-input>
          </div>
        </el-form-item>

        <!-- 验证码输入 -->
        <el-form-item prop="checkCode">
          <div class="input-wrapper code-wrapper">
            <i class="fas fa-shield-alt input-icon"></i>
            <el-input
              v-model="registerForm.checkCode"
              :disabled="codeRight"
              autocomplete="off"
              placeholder="邮箱验证码"
              class="custom-input code-input">
            </el-input>
            <button type="button" class="code-btn" v-preventReClick @click="sendEmailCode('registerForm',$event)">
              发送验证码
            </button>
          </div>
        </el-form-item>

        <!-- 密码输入 -->
        <el-form-item prop="passWord">
          <div class="input-wrapper">
            <i class="fas fa-lock input-icon"></i>
            <el-input
              type="password"
              auto-complete="new-password"
              show-password
              v-model="registerForm.passWord"
              autocomplete="off"
              placeholder="请输入密码"
              class="custom-input">
            </el-input>
          </div>
        </el-form-item>

        <!-- 注册按钮 -->
        <el-form-item class="submit-item">
          <button type="button" class="submit-btn" v-preventReClick @click="submitForm('registerForm')">
            <span>立即注册</span>
            <i class="fas fa-arrow-right"></i>
          </button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 登录引导 -->
    <div class="form-footer">
      <span class="footer-text">已经有护肤品商城账号？</span>
      <router-link class="login-link" to="/loginForm">去登录</router-link>
    </div>
  </div>
</template>

<script>
import APP_MODE from '../../config/app-mode';
import { validateCaptcha } from '../util/captcha-helper';
import { sendEmailCodeByMode } from '../util/email-code-service';

export default {
  name: "Register_Form",
  data() {
    let CheckEmail = (rule, value, callback) => {
      if (APP_MODE.TEST_MODE) {
        callback();
        return;
      }

      if (value === '') {
        callback(new Error('请输入邮箱'));
        return;
      }

      if (this.$tools.checkEmail(value)) {
        callback();
        return;
      }

      callback(new Error("请输入正确的邮箱"));
    };

    let CheckPass = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入密码'));
        return;
      }
      callback();
    };

    let CheckCode = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入邮箱验证码'));
        return;
      }

      const checkRes = validateCaptcha({
        storageKey: 'registerCaptcha',
        email: this.registerForm.userAccount || 'test@test.com',
        inputCode: value,
        checkEmailMatch: !APP_MODE.TEST_MODE
      });

      if (!checkRes.ok) {
        callback(new Error(checkRes.message));
        return;
      }

      callback();
    };

    return {
      APP_MODE,

      emailJsConfig: {
        serviceId: 'service_xz2p1oi',
        templateId: 'template_2dczxqa',
        publicKey: 'e0smIhwQ2pf2ywA90',
      },

      checkCodeErrorMessage: null,
      codeButtonTemp: null,
      rememberMe: false,
      codeRight: true,

      registerForm: {
        userAccount: '',
        userName: '',
        passWord: '',
        checkCode: '',
      },

      rules: {
        userAccount: [
          { validator: CheckEmail, trigger: 'blur' }
        ],
        userName: [
          { required: true, message: '请输入昵称', trigger: 'blur' }
        ],
        checkCode: [
          { required: true, message: '请输入邮箱验证码', trigger: 'blur' },
          { validator: CheckCode, trigger: 'blur' }
        ],
        passWord: [
          { validator: CheckPass, trigger: 'blur' }
        ],
      }
    }
  },
  methods: {
    // 提交注册信息
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (!valid) return false;

        const checkRes = validateCaptcha({
          storageKey: 'registerCaptcha',
          email: this.registerForm.userAccount || 'test@test.com',
          inputCode: this.registerForm.checkCode,
          checkEmailMatch: !APP_MODE.TEST_MODE
        });

        if (!checkRes.ok) {
          this.$msg.warning({ message: checkRes.message, duration: 1500 });
          return;
        }

        let loading = this.$loading({
          lock: true,
          text: "数据提交中",
          background: "rgba(255,255,255,0.1)"
        });

        this.$http.post(
          "/allow/add?accountNumber=" + this.registerForm.userAccount +
          "&password=" + this.registerForm.passWord +
          "&userName=" + this.registerForm.userName
        ).then((res) => {
          loading.close();

          if (res.data.code === 200) {
            localStorage.removeItem('registerCaptcha');

            if (this.codeButtonTemp) {
              this.$countDown.removeItem(this.codeButtonTemp);
            }

            // 注册成功邮件可保留
            this.$http.post(
              "/allow/sendHtmlRegister?email=" +
              this.registerForm.userAccount +
              "&name=" + this.registerForm.userName +
              "&password=" + this.registerForm.passWord
            );

            this.$msg.success({ message: res.data.message, duration: 1500 });

            setTimeout(() => {
              this.$router.push('/loginForm');
            }, 1500);

          } else {
            this.$msg.error({ message: res.data.message, showClose: true, duration: 1500 });
          }
        }).catch(() => {
          loading.close();
          this.$msg.error({ message: '注册失败，请稍后再试~', showClose: true, duration: 1500 });
        });
      });
    },

    // 发送邮箱验证码
    async sendEmailCode(formName, event) {
      this.codeButtonTemp = event.currentTarget;

      let isNameValid = !!(this.registerForm.userName && this.registerForm.userName.trim());

      if (!APP_MODE.TEST_MODE) {
        let isEmailValid = false;

        this.$refs[formName].validateField('userAccount', (validMessage) => {
          isEmailValid = validMessage === "";
        });

        this.$refs[formName].validateField('userName', (validMessage) => {
          isNameValid = validMessage === "";
        });

        if (!isEmailValid || !isNameValid) {
          this.$message.warning('请正确填写邮箱和昵称');
          return;
        }
      } else {
        if (!isNameValid) {
          this.$message.warning('请先填写昵称');
          return;
        }
      }

      let loading = this.$loading({
        lock: true,
        text: APP_MODE.TEST_MODE ? "验证码生成中" : "验证码发送中",
        background: "rgba(255,255,255,0.1)"
      });

      try {
        const result = await sendEmailCodeByMode({
          email: this.registerForm.userAccount || 'test@test.com',
          storageKey: 'registerCaptcha',
          emailJsConfig: this.emailJsConfig
        });

        loading.close();
        this.codeRight = false;
        this.$countDown.setItem(this.codeButtonTemp);
        this.$message.success(result.message);

        if (APP_MODE.TEST_MODE && !this.registerForm.userAccount) {
          this.registerForm.userAccount = 'test@test.com';
        }
      } catch (error) {
        loading.close();
        console.error('发送失败:', error);
        this.$msg.error("验证码发送失败，请稍后重试！");
      }
    }
  },
  created() {
  }
}
</script>


<style scoped>
/* 注册表单容器 */
.register-form {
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
  color: #FF8FA3;
  font-size: 16px;
}

/* 自定义输入框样式 */
.register-form .custom-input >>> .el-input__inner {
  height: 46px;
  padding-left: 44px;
  border: 1px solid #F0D6D9;
  border-radius: 12px;
  font-size: 14px;
  background: #FFFDF9;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.register-form .custom-input >>> .el-input__inner:focus {
  border-color: #FFB6C1;
  background: #FFFFFF;
  box-shadow: 0 0 0 2px rgba(255, 182, 193, 0.35);
}

.register-form .custom-input >>> .el-input__inner::placeholder {
  color: #C4A6AA;
}

/* 验证码输入框特殊样式 */
.code-wrapper {
  gap: 12px;
}

.code-input {
  flex: 1;
}

.code-btn {
  height: 46px;
  padding: 0 18px;
  background: #FFFFFF;
  border: 1px solid #D4A574;
  border-radius: 0;
  color: #D4A574;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

.code-btn:hover {
  background: #FDF8F3;
  border-color: #C49A6C;
}

.code-btn:disabled {
  background: #F8F0F1;
  border-color: #E3C4C8;
  color: #B89AA0;
  cursor: not-allowed;
}

/* 提交按钮 */
.submit-item {
  margin-bottom: 0;
  margin-top: 24px;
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
  background: #f4a3b2;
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

.login-link {
  font-size: 13px;
  color: #FF8FA3;
  text-decoration: none;
  font-weight: 500;
  margin-left: 4px;
}

.login-link:hover {
  color: #FF6F92;
}

/* Element UI 表单项间距调整 */
.register-form >>> .el-form-item {
  margin-bottom: 18px;
}

.register-form >>> .el-form-item__error {
  padding-top: 4px;
  font-size: 12px;
}
</style>
