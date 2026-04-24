<template>
  <div class="forgot-form">
    <!-- 表单头部 -->
    <div class="form-header">
      <h2 class="form-title">找回密码</h2>

    </div>

    <!-- 找回密码表单 -->
    <div class="form-body">
      <el-form :model="userForm" status-icon :rules="rules" ref="userForm">
        <!-- 邮箱输入 -->
        <el-form-item prop="userAccount">
          <div class="input-wrapper">
            <i class="fas fa-envelope input-icon"></i>
            <el-input
              v-model="userForm.userAccount"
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
              v-model="userForm.checkCode"
              :disabled="codeRight"
              autocomplete="off"
              placeholder="邮箱验证码"
              class="custom-input code-input">
            </el-input>
            <button type="button" class="code-btn" v-preventReClick @click="sendEmailCode('userForm',$event)">
              发送验证码
            </button>
          </div>
        </el-form-item>

        <!-- 新密码输入 -->
        <el-form-item prop="passWord">
          <div class="input-wrapper">
            <i class="fas fa-lock input-icon"></i>
            <el-input
              type="password"
              auto-complete="new-password"
              show-password
              v-model="userForm.passWord"
              autocomplete="off"
              placeholder="请输入新密码"
              class="custom-input">
            </el-input>
          </div>
        </el-form-item>

        <!-- 确认密码输入 -->
        <el-form-item prop="checkPassWord">
          <div class="input-wrapper">
            <i class="fas fa-lock input-icon"></i>
            <el-input
              type="password"
              auto-complete="new-password"
              show-password
              v-model="userForm.checkPassWord"
              autocomplete="off"
              placeholder="请再次输入新密码"
              class="custom-input">
            </el-input>
          </div>
        </el-form-item>

        <!-- 提交按钮 -->
        <el-form-item class="submit-item">
          <button type="button" class="submit-btn" v-preventReClick @click="submitForm('userForm')">
            <span>重置密码</span>
            <i class="fas fa-arrow-right"></i>
          </button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 返回登录 -->
    <div class="form-footer">
      <span class="footer-text">想起护肤品商城密码了？</span>
      <router-link class="login-link" to="/loginForm">返回登录</router-link>
    </div>
  </div>
</template>

<script>

export default {
  name: "Register_Form",
  data() {
    let CheckEmail = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入邮箱'));
      } else {
        if (this.$tools.checkEmail(value)) {
          callback();
        }
        return callback(new Error("请输入正确的邮箱"));
      }
    };
    let CheckCode = async (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入验证码'));
      }
      if (this.checkCodeErrorMessage !== null) {
        callback(new Error(this.checkCodeErrorMessage));
      } else {
        callback()
      }
    };
    let CheckPass = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入密码'));
      } else {
        if (this.$tools.checkPass(value)) {
          callback();
        }
        return callback();
      }
    };
    let CheckPass2 = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入密码'));
      } else if (value !== this.userForm.passWord) {
        callback(new Error('两次输入密码不一致!'));
      } else {
        callback();
      }
    };
    return {
      // EmailJS 配置
      emailJsConfig: {
        serviceId: 'service_xz2p1oi',     // Service ID
        templateId: 'template_2dczxqa',   // Template ID
        publicKey: 'e0smIhwQ2pf2ywA90',   // Public Key
      },
      // 验证码错误信息
      checkCodeErrorMessage: null,
      //临时存放发送验证码按钮，方便后面清除按钮上倒计时的定时器
      codeButtonTemp: null,
      //验证码图片URL
      checkCodeUrl: null,
      //记住我
      rememberMe: false,
      //验证码是否正确
      codeRight: true,
      //登录表单
      userForm: {
        userAccount: '',
        passWord: '',
        checkCode: '',
        checkPassWord: '',
      },
      //表单的验证规则
      rules: {
        userAccount: [
          {validator: CheckEmail, trigger: 'blur'}
        ],
        checkCode: [
          {required: true, message: '请输入邮箱验证码', trigger: 'blur'}
        ],
        passWord: [
          {validator: CheckPass, trigger: 'blur'}
        ],
        checkPassWord: [
          {validator: CheckPass2, trigger: 'blur'}
        ],
      }
    }
  },
  methods: {
    //提交注册信息
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          // 1. 从本地存储 (localStorage) 中取出之前保存的验证码信息
          const savedCodeData = JSON.parse(localStorage.getItem('latestCaptcha') || '{}');
          const userEmail = this.userForm.userAccount;
          const userInputCode = this.userForm.checkCode;

          // 2. 进行详细的验证码校验
          if (!savedCodeData.code) {
            this.$msg.warning({message: '请先获取验证码', duration: 1500});
            return;
          }
          if (savedCodeData.email !== userEmail) {
            this.$msg.warning({message: '验证码与当前邮箱不匹配', duration: 1500});
            return;
          }
          // 检查验证码是否过期（有效期5分钟）
          if (new Date().getTime() > savedCodeData.expiresAt) {
            this.$msg.warning({message: '验证码已过期，请重新获取', duration: 1500});
            return;
          }
          if (savedCodeData.code !== userInputCode) {
            this.$msg.warning({message: '验证码错误', duration: 1500});
            return;
          }

          // 3. 所有校验通过，执行密码重置成功后的操作
          this.$countDown.removeItem(this.codeButtonTemp); // 清除按钮上的倒计时

          // 1. 调用原有的重置密码接口（关键步骤）
          this.$http.post("/allow/resetpwd?account=" + userEmail + "&password=" + this.userForm.passWord).then((res) => {
            if (res.data.code === 200) {
              // 清除本地验证码和按钮倒计时
              localStorage.removeItem('latestCaptcha');
              this.$countDown.removeItem(this.codeButtonTemp);

              // 2. （可选）调用发送通知邮件的接口
              this.$http.post("/allow/sendHtmlResetPwd?email=" + userEmail + "&password=" + this.userForm.passWord);

              // 3. 提示成功并跳转
              this.$msg.success({message: res.data.message || '密码重置成功！', showClose: true, duration: 1500});
              setTimeout(() => {
                this.$router.push('/loginForm');
              }, 1500);

            } else {
              // 接口返回了错误（如验证码不对、用户不存在等）
              this.$msg.warning({message: res.data.message || '重置失败，请重试', showClose: true, duration: 1500});
            }
          }).catch((err) => {
            // 网络等原因，导致请求失败
            console.error('重置密码请求失败:', err);
            this.$msg.error({message: '密码重置失败，请检查网络', showClose: true, duration: 1500});
          });

          // 5. 清除本地存储的验证码，并跳转到登录页
          localStorage.removeItem('latestCaptcha');
          setTimeout(() => {
            this.$router.push('/loginForm');
          }, 1500); // 等待1.5秒让用户看到成功提示

        } else {
          // 表单基础校验（如格式、必填）失败
          console.log('表单验证失败，请检查输入');
          return false;
        }
      });
    },


    //发送邮件验证码
    async sendEmailCode(formName, event) {
      this.codeButtonTemp = event.currentTarget;
      let isEmailValid = false;

      // 单独校验邮箱字段
      this.$refs[formName].validateField('userAccount', (validMessage) => {
        isEmailValid = validMessage === ""; // 如果 validMessage 为空字符串，则邮箱有效
      })

      // 如果邮箱无效，直接返回
      if (!isEmailValid) {
        this.$message.warning('请输入正确的邮箱地址');
        return;
      }

      // 显示加载动画
      let loading = this.$loading({lock: true, text: "验证码发送中", background: "rgba(255,255,255,0.1)"});

      // 1. 生成6位数字验证码
      const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
      const userEmail = this.userForm.userAccount;

      // 2. 将验证码信息存入 localStorage (模拟数据库存储，关键步骤！)
      const codeData = {
        email: userEmail,
        code: generatedCode,
        expiresAt: new Date().getTime() + 5 * 60 * 1000 // 过期时间：当前时间 + 5分钟
      };
      localStorage.setItem('latestCaptcha', JSON.stringify(codeData));
      // 方便调试，在控制台输出
      console.log(`验证码 ${generatedCode} 已为 ${userEmail} 生成`);

      // 3. 调用 EmailJS API 发送邮件
      try {
        // 使用原生 fetch API 发送请求
        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            service_id: this.emailJsConfig.serviceId,   // service_xz2p1oi
            template_id: this.emailJsConfig.templateId, // template_2dczxqa
            user_id: this.emailJsConfig.publicKey,      // e0smIhwQ2pf2ywA90
            template_params: {
              code: generatedCode,      // 替换模板中的 {{code}}
              to_email: userEmail,      // 替换模板中的 {{to_email}}
              _random: Date.now().toString() // 用时间戳制造一个每次都不同的参数
            }
          })
        });

        // 先检查HTTP响应状态是否成功（200-299）
        if (response.ok) {
          // 尝试以文本形式读取响应，因为成功时可能返回 "OK"
          const resultText = await response.text();
          console.log('EmailJS 服务器响应文本:', resultText); // 通常会打印出 "OK"

          // 发送成功
          loading.close();
          this.codeRight = false;
          this.$countDown.setItem(this.codeButtonTemp);
          this.$message.success("验证码发送成功！请查收您的邮箱。");

        } else {
          // 如果HTTP状态码表示失败（如4xx, 5xx），则按JSON尝试读取错误信息
          const errorResult = await response.json();
          console.error('EmailJS 服务器返回错误:', errorResult);
          throw new Error(`发送失败，状态码：${response.status}`);
        }

      } catch (error) {
        // 发送失败处理 (网络错误、解析错误等)
        loading.close();
        console.error('发送失败:', error);
        this.$message.error('验证码发送失败：' + error.message);
      }
    }
  },
  created() {
  }
}
</script>


<style scoped>
/* 找回密码表单容器 */
.forgot-form {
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
.forgot-form .custom-input >>> .el-input__inner {
  height: 46px;
  padding-left: 44px;
  border: 1px solid #F0D6D9;
  border-radius: 12px;
  font-size: 14px;
  background: #FFFDF9;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.forgot-form .custom-input >>> .el-input__inner:focus {
  border-color: #FFB6C1;
  background: #FFFFFF;
  box-shadow: 0 0 0 2px rgba(255, 182, 193, 0.35);
}

.forgot-form .custom-input >>> .el-input__inner::placeholder {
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
.forgot-form >>> .el-form-item {
  margin-bottom: 18px;
}

.forgot-form >>> .el-form-item__error {
  padding-top: 4px;
  font-size: 12px;
}
</style>
