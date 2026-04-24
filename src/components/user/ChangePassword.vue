<template>
  <div class="plush-change-password">
    <!-- 页面头部 -->
    <header class="page-header">
      <div class="header-inner">
        <router-link to="/RecommendHome" class="brand-link">
          <i class="fas fa-heart"></i>
          <span class="brand-name">护肤品商城</span>
        </router-link>
        <div class="header-title">
          <h1>修改密码</h1>
          <p class="header-tip">保护您的账户安全，守护每一份温暖</p>
        </div>
        <router-link to="/PersonalCenter" class="back-link">
          <i class="fas fa-arrow-left"></i>
          <span>返回个人中心</span>
        </router-link>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="page-main">
      <div class="password-card">
        <!-- 步骤指示器 -->
        <div class="steps-container">
          <div class="step-item" :class="{ active: active >= 0, completed: active > 0 }">
            <div class="step-icon">
              <i v-if="active > 0" class="fas fa-check"></i>
              <span v-else>1</span>
            </div>
            <div class="step-info">
              <span class="step-title">验证身份</span>
              <span class="step-desc">邮箱验证码确认</span>
            </div>
          </div>
          <div class="step-line" :class="{ active: active > 0 }"></div>
          <div class="step-item" :class="{ active: active >= 1, completed: active > 1 }">
            <div class="step-icon">
              <i v-if="active > 1" class="fas fa-check"></i>
              <span v-else>2</span>
            </div>
            <div class="step-info">
              <span class="step-title">设置密码</span>
              <span class="step-desc">输入新密码</span>
            </div>
          </div>
          <div class="step-line" :class="{ active: active > 1 }"></div>
          <div class="step-item" :class="{ active: active >= 2, completed: active >= 2 }">
            <div class="step-icon">
              <i v-if="active >= 2" class="fas fa-check"></i>
              <span v-else>3</span>
            </div>
            <div class="step-info">
              <span class="step-title">修改成功</span>
              <span class="step-desc">密码已更新</span>
            </div>
          </div>
        </div>

        <!-- 表单区域 -->
        <div class="form-container">
          <!-- 步骤1：验证身份 -->
          <div class="form-step" v-show="active === 0">
            <div class="step-header">
              <div class="step-header-icon">
                <i class="fas fa-shield-alt"></i>
              </div>
              <h2 class="step-header-title">验证您的身份</h2>
              <p class="step-header-desc">我们将向您的邮箱发送验证码，请注意查收</p>
            </div>
            <el-form :model="form_0" :rules="rule_0" ref="form_0" class="-form">
              <div class="form-group">
                <label class="form-label">账号邮箱</label>
                <div class="form-value readonly">
                  <i class="fas fa-envelope"></i>
                  <span>{{ form_0.account }}</span>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">验证码</label>
                <div class="code-input-group">
                  <el-form-item prop="code" class="code-input-item">
                    <el-input v-model="form_0.code" placeholder="请输入6位验证码" class="-input" maxlength="6">
                      <i slot="prefix" class="fas fa-key"></i>
                    </el-input>
                  </el-form-item>
                  <button type="button" class="send-code-btn" :disabled="!show" @click="sendEmailCode">
                    <span v-show="show">获取验证码</span>
                    <span v-show="!show">{{ count }}s后重发</span>
                  </button>
                </div>
              </div>
            </el-form>
          </div>

          <!-- 步骤2：设置密码 -->
          <div class="form-step" v-show="active === 1">
            <div class="step-header">
              <div class="step-header-icon">
                <i class="fas fa-lock"></i>
              </div>
              <h2 class="step-header-title">设置新密码</h2>
              <p class="step-header-desc">请设置一个安全的新密码，密码需包含字母和数字</p>
            </div>
            <el-form :model="form_1" :rules="rule_1" ref="form_1" class="-form">
              <div class="form-group">
                <label class="form-label">新密码</label>
                <el-form-item prop="pass">
                  <el-input type="password" v-model="form_1.pass" placeholder="字母开头，6~20位字符" class="-input" show-password>
                    <i slot="prefix" class="fas fa-lock"></i>
                  </el-input>
                </el-form-item>
              </div>
              <div class="form-group">
                <label class="form-label">确认密码</label>
                <el-form-item prop="checkPass">
                  <el-input type="password" v-model="form_1.checkPass" placeholder="请再次输入新密码" class="-input" show-password>
                    <i slot="prefix" class="fas fa-lock"></i>
                  </el-input>
                </el-form-item>
              </div>
              <div class="password-tips">
                <h4><i class="fas fa-info-circle"></i> 密码要求</h4>
                <ul>
                  <li :class="{ valid: form_1.pass.length >= 6 }">
                    <i :class="form_1.pass.length >= 6 ? 'fas fa-check-circle' : 'fas fa-circle'"></i>
                    长度至少6位字符
                  </li>
                  <li :class="{ valid: /^[a-zA-Z]/.test(form_1.pass) }">
                    <i :class="/^[a-zA-Z]/.test(form_1.pass) ? 'fas fa-check-circle' : 'fas fa-circle'"></i>
                    以字母开头
                  </li>
                  <li :class="{ valid: /[0-9]/.test(form_1.pass) }">
                    <i :class="/[0-9]/.test(form_1.pass) ? 'fas fa-check-circle' : 'fas fa-circle'"></i>
                    包含数字
                  </li>
                </ul>
              </div>
            </el-form>
          </div>

          <!-- 步骤3：修改成功 -->
          <div class="form-step success-step" v-show="active >= 2">
            <div class="success-icon">
              <i class="fas fa-check-circle"></i>
            </div>
            <h2 class="success-title">密码修改成功</h2>
            <p class="success-desc">您的密码已成功更新，请使用新密码重新登录</p>
          </div>

          <!-- 操作按钮 -->
          <div class="form-actions" v-if="active < 2">
            <button class="submit-btn" @click="submitForm()">
              <span>下一步</span>
              <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import router from "../../router";

export default {
  name: "ChangePassword",
  data() {
    let checkCode = (rule, value, callback) => {
      if (!value) {
        return callback(new Error('请输入验证码！'));
      } else {
        // 从本地存储验证码信息
        const savedCodeData = JSON.parse(localStorage.getItem('latestCaptcha') || '{}');
        const userEmail = this.form_0.account;
        const userInputCode = this.form_0.code;

        // 校验验证码
        if (!savedCodeData.code) {
          return callback(new Error('请先获取验证码'));
        }
        if (savedCodeData.email !== userEmail) {
          return callback(new Error('验证码与当前邮箱不匹配'));
        }
        // 检查验证码是否过期（有效期5分钟）
        if (new Date().getTime() > savedCodeData.expiresAt) {
          return callback(new Error('验证码已过期，请重新获取'));
        }
        if (savedCodeData.code !== userInputCode) {
          return callback(new Error('验证码错误'));
        }

        callback();
      }
    };

    let validatePass = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入密码'));
      } else {
        let reg = new RegExp("^[a-zA-Z][a-zA-Z0-9_-]{5,18}$");
        if (!reg.test(value)) {
          return callback(new Error("密码必须由数字和字母组合成  长度为6~20位"));
        } else {
          callback();
        }
      }
    };

    let validatePass2 = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入密码'));
      } else if (value !== this.form_1.pass) {
        callback(new Error('两次输入密码不一致!'));
      } else {
        callback();
      }
    };

    return {
      active: 0,
      show: true,  // 初始启用按钮
      count: '',   // 初始化次数
      timer: null,

      // EmailJS 配置（从第一个代码复用）
      emailJsConfig: {
        serviceId: 'service_xz2p1oi',     // Service ID
        templateId: 'template_2dczxqa',   // Template ID
        publicKey: 'e0smIhwQ2pf2ywA90',   // Public Key
      },

      form_0: {
        account: this.$store.state.user['accountNumber'],
        code: ''
      },

      form_1:{
        pass: '',
        checkPass: '',
      },

      rule_0: {
        code: [
          {validator: checkCode, trigger: 'blur'}
        ],
      },

      rule_1: {
        pass: [
          { validator: validatePass, trigger: 'blur' }
        ],
        checkPass: [
          { validator: validatePass2, trigger: 'blur' }
        ]
      }
    };
  },

  methods: {
    next() {
      if (this.active++ > 2) this.active = 0;
      if(this.active === 2){
        this.active = 3;
        this.$confirm('密码修改成功，身份已过期，请重新登录', '提示', {
          confirmButtonText: '确定',
          closeOnClickModal: false,
          showCancelButton: false,
          type: 'warning'
        }).then(() => {
          this.exit();
        })
      }
    },

    // 发送验证码倒计时
    startCountDown() {
      const TIME_COUNT = 60; // 倒计时时间
      if (!this.timer) {
        this.count = TIME_COUNT;
        this.show = false;
        this.timer = setInterval(() => {
          if (this.count > 0 && this.count <= TIME_COUNT) {
            this.count--;
          } else {
            this.show = true;
            clearInterval(this.timer);  // 清除定时器
            this.timer = null;
          }
        }, 1000)
      }
    },

    // 发送邮件验证码（从第一个代码复用）
    async sendEmailCode() {
      // 显示加载动画
      let loading = this.$loading({lock: true, text: "验证码发送中", background: "rgba(255,255,255,0.1)"});

      // 1. 生成6位数字验证码
      const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();
      const userEmail = this.form_0.account;

      // 2. 将验证码信息存入 localStorage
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
          // 尝试以文本形式读取响应
          const resultText = await response.text();
          console.log('EmailJS 服务器响应文本:', resultText);

          // 发送成功
          loading.close();
          this.startCountDown(); // 启动倒计时
          this.$message.success("验证码发送成功！请查收您的邮箱。");

        } else {
          // 如果HTTP状态码表示失败（如4xx, 5xx）
          const errorResult = await response.json();
          console.error('EmailJS 服务器返回错误:', errorResult);
          throw new Error(`发送失败，状态码：${response.status}`);
        }

      } catch (error) {
        // 发送失败处理
        loading.close();
        console.error('发送失败:', error);
        this.$message.error('验证码发送失败：' + error.message);
      }
    },

    submitForm() {
      let formName = 'form_'+this.active
      this.$refs[formName].validate((valid) => {
        if (valid) {
          if(this.active === 0){
            this.checkCodeInfo();
          } else if(this.active === 1){
            this.updatePwd();
          }
        } else {
          return false;
        }
      });
    },

    checkCodeInfo() {
      // 从第一个代码复用的验证逻辑
      const savedCodeData = JSON.parse(localStorage.getItem('latestCaptcha') || '{}');
      const userEmail = this.form_0.account;
      const userInputCode = this.form_0.code;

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

      // 验证通过，清除本地验证码并进入下一步
      localStorage.removeItem('latestCaptcha');
      this.next();
    },

    updatePwd() {
      let loading = this.$loading({lock: true, text: "数据提交中", background: "rgba(255,255,255,0.1)"});
      this.$http.post("/allow/resetpwd?account=" + this.form_0.account + "&password=" + this.form_1.pass).then((res) => {
        loading.close();
        if (res.data.code === 200) {
          // 清除按钮倒计时
          if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
          }

          // 发送密码修改通知邮件（可选）
          this.$http.post("/allow/sendHtmlResetPwd?email=" + this.form_0.account + "&password=" + this.form_1.pass);

          this.next();
        } else {
          this.$msg.warning(res.data.message);
        }
      }).catch((err) => {
        loading.close();
        console.log('修改密码时，数据库保存密码，发送失败' + err);
        this.$msg.error("网络异常或其它原因，请联系工作人员");
      })
    },

    clearInfo() {
      this.$message({showClose: true, message: '退出成功', duration:1000, type: 'success',});
      // 调转到login界面
      router.replace({path:'/loginForm'})
      this.$store.commit('setToken',null)
      this.$store.commit('setRole',null)
      this.$store.commit('setUser',null)
      this.$store.commit('setRoleInfo',null)
      localStorage.clear()
    },

    exit() {
      let that =this;
      let loading = this.$loading({lock: true, text: "正在退出", background:"rgba(255,255,255,0.5)"});
      that.$http.post("/logout?key=" + that.$store.state.user["accountNumber"] + "&session=" + that.$store.state.token).then((res) => {
        loading.close();
        if(res.status === 200) {
          if (res.data.code === 200) {
            that.clearInfo();
          } else {
            setTimeout(function() {
              that.$http.post("/logout?key=" + that.$store.state.user["accountNumber"] + "&session=" + that.$store.state.token).then((res) => {
                loading.close();
                if(res.status === 200) {
                  if (res.data.code === 200) {
                    that.clearInfo();
                  } else {
                    that.$message({showClose: true, message: "退出失败,请重试", duration:1500, type: 'error',});
                  }
                }
              }).catch((err) => {
                loading.close();
                console.log(err);
                that.$message.error('退出失败，' + err);
              })
            }, 1500);
          }
        }
      }).catch((err) => {
        setTimeout(function() {
          that.$http.post("/logout?key=" + that.$store.state.user["accountNumber"] + "&session=" + that.$store.state.token).then((res) => {
            loading.close();
            if(res.status === 200) {
              if (res.data.code === 200) {
                that.clearInfo();
              } else {
                that.$message({showClose: true, message: "退出失败,请重试", duration:1500, type: 'error',});
              }
            }
          }).catch((err) => {
            loading.close();
            console.log(err);
            that.$message.error('退出失败，' + err);
          })
        }, 1500);
      })
    }
  }
}
</script>

<style scoped>
/* ========================================
   美妆商城修改密码页 - 软萌治愈风格
   配色：樱花粉 #FFB6C1 / 奶油白 #FFFAF5 / 薄荷绿 #98D8C8 / 暖杏橙 #FFCC80
   ======================================== */

@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

/* 页面容器 */
.plush-change-password {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* ========== 页面头部 ========== */
.page-header {
  background: #fff;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.12);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  gap: 32px;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  transition: opacity 0.3s ease;
}

.brand-link:hover {
  opacity: 0.85;
}

.brand-link i {
  font-size: 26px;
  color: #FF8FA3;
}

.brand-name {
  font-size: 22px;
  font-weight: 700;
  color: #FF8FA3;
  letter-spacing: 2px;
}

.header-title {
  flex: 1;
}

.header-title h1 {
  font-size: 22px;
  font-weight: 700;
  color: #5D4037;
  margin: 0 0 4px 0;
  letter-spacing: 2px;
}

.header-tip {
  font-size: 13px;
  color: #A1887F;
  margin: 0;
}

.back-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #FFF5F7;
  border: 2px solid #FFE4E9;
  border-radius: 25px;
  text-decoration: none;
  color: #FF8FA3;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.back-link:hover {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-color: transparent;
  color: #fff;
}

/* ========== 主内容区 ========== */
.page-main {
  max-width: 800px;
  margin: 0 auto;
  padding: 48px 24px;
}

/* ========== 密码卡片 ========== */
.password-card {
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.12);
  overflow: hidden;
}

/* ========== 步骤指示器 ========== */
.steps-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 48px;
  background: linear-gradient(135deg, #FFF9FA, #FFF5F7);
  border-bottom: 1px solid #FFE4E9;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.step-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #FFE4E9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  color: #BCAAA4;
  transition: all 0.3s ease;
}

.step-item.active .step-icon {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  color: #fff;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.4);
}

.step-item.completed .step-icon {
  background: linear-gradient(135deg, #98D8C8, #7FC8B8);
  color: #fff;
  box-shadow: 0 4px 16px rgba(152, 216, 200, 0.4);
}

.step-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.step-title {
  font-size: 14px;
  font-weight: 600;
  color: #BCAAA4;
  transition: color 0.3s ease;
}

.step-item.active .step-title {
  color: #5D4037;
}

.step-desc {
  font-size: 12px;
  color: #D7CCC8;
}

.step-line {
  width: 60px;
  height: 3px;
  background: #FFE4E9;
  margin: 0 16px;
  border-radius: 2px;
  transition: background 0.3s ease;
}

.step-line.active {
  background: linear-gradient(90deg, #98D8C8, #FFB6C1);
}

/* ========== 表单区域 ========== */
.form-container {
  padding: 48px;
}

.form-step {
  max-width: 480px;
  margin: 0 auto;
}

.step-header {
  text-align: center;
  margin-bottom: 40px;
}

.step-header-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, #FFF5F7, #FFE4E9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.step-header-icon i {
  font-size: 36px;
  color: #FF8FA3;
}

.step-header-title {
  font-size: 26px;
  font-weight: 700;
  color: #5D4037;
  margin: 0 0 10px 0;
}

.step-header-desc {
  font-size: 14px;
  color: #A1887F;
  margin: 0;
}

/* 表单样式 */
.-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
}

.form-value {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  border-radius: 14px;
  font-size: 14px;
  color: #5D4037;
}

.form-value.readonly {
  color: #A1887F;
}

.form-value i {
  color: #FF8FA3;
}

.code-input-group {
  display: flex;
  gap: 12px;
}

.code-input-item {
  flex: 1;
  margin-bottom: 0;
}

.code-input-item >>> .el-form-item__error {
  position: absolute;
}

.send-code-btn {
  padding: 0 24px;
  height: 44px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  border-radius: 14px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.send-code-btn:hover:not(:disabled) {
  box-shadow: 0 6px 20px rgba(255, 143, 163, 0.4);
}

.send-code-btn:disabled {
  background: #D7CCC8;
  cursor: not-allowed;
}

/* 密码提示 */
.password-tips {
  margin-top: 8px;
  padding: 18px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  border-radius: 14px;
}

.password-tips h4 {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
  margin: 0 0 14px 0;
}

.password-tips h4 i {
  color: #FF8FA3;
}

.password-tips ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.password-tips li {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: #BCAAA4;
  transition: color 0.3s ease;
}

.password-tips li i {
  font-size: 14px;
  color: #D7CCC8;
  transition: color 0.3s ease;
}

.password-tips li.valid {
  color: #98D8C8;
}

.password-tips li.valid i {
  color: #98D8C8;
}

/* 成功步骤 */
.success-step {
  text-align: center;
  padding: 48px 0;
}

.success-icon {
  width: 110px;
  height: 110px;
  margin: 0 auto 28px;
  background: linear-gradient(135deg, #E8F5E9, #C8E6C9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.success-icon i {
  font-size: 52px;
  color: #98D8C8;
}

.success-title {
  font-size: 28px;
  font-weight: 700;
  color: #5D4037;
  margin: 0 0 12px 0;
}

.success-desc {
  font-size: 15px;
  color: #A1887F;
  margin: 0;
}

/* 操作按钮 */
.form-actions {
  margin-top: 40px;
  text-align: center;
}

.submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 16px 56px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  border-radius: 28px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.submit-btn:hover {
  box-shadow: 0 8px 28px rgba(255, 143, 163, 0.45);
}

.submit-btn i {
  font-size: 14px;
}

/* 输入框样式 */
.-input >>> .el-input__inner {
  height: 48px;
  border-radius: 14px;
  border: 2px solid #FFE4E9;
  padding-left: 44px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.-input >>> .el-input__inner:focus {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 4px rgba(255, 182, 193, 0.15);
}

.-input >>> .el-input__prefix {
  left: 14px;
  color: #FF8FA3;
}

.-input >>> .el-input__suffix {
  right: 14px;
}

/* ========== 响应式适配 ========== */
@media (max-width: 768px) {
  .header-inner {
    flex-wrap: wrap;
    gap: 16px;
  }

  .back-link {
    order: 3;
    width: 100%;
    justify-content: center;
  }

  .steps-container {
    flex-direction: column;
    gap: 16px;
    padding: 24px;
  }

  .step-line {
    width: 3px;
    height: 24px;
    margin: 0;
  }

  .step-item {
    flex-direction: column;
    text-align: center;
  }

  .step-info {
    align-items: center;
  }

  .form-container {
    padding: 32px 24px;
  }

  .code-input-group {
    flex-direction: column;
  }

  .send-code-btn {
    width: 100%;
    height: 48px;
  }
}
</style>
