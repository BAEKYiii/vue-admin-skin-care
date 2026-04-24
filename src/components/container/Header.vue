<template>
  <header class="site-header">
    <!-- 管理员面包屑导航 -->
    <el-breadcrumb separator-class="el-icon-arrow-right" v-if="isAdmin" class="admin-breadcrumb">
      <el-breadcrumb-item :to="{ path: '/RecommendHome' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item
        v-for="(item, index) in $route.meta.headerName"
        :key="index">
        <router-link v-if="item.url" :to="item.url">{{item.name}}</router-link>
        <span v-else>{{item.name}}</span>
      </el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 用户导航栏 - 美妆商城特色风格 -->
    <nav class="main-nav" v-if="isUser">
      <!-- Logo区域 -->
      <div class="nav-brand" @click="toHome">
        <div class="logo-wrapper">
          <img src="../../assets/img/456.png" alt="Logo" class="brand-logo">
        </div>
        <div class="brand-info">
          <span class="brand-name">肤语智研</span>
          <span class="brand-tag">Derm Sense</span>
        </div>
      </div>

      <!-- 中间弹性空间 -->
      <div class="nav-spacer"></div>

      <!-- 导航菜单 - 卡片式 -->
      <ul class="nav-menu">
        <li>
          <router-link to="/RecommendHome" class="nav-card">
            <div class="card-icon"><i class="fas fa-home"></i></div>
            <span class="card-text">首页</span>
          </router-link>
        </li>
        <li>
          <router-link to="/shoppingCart" class="nav-card" @click.native="checkLogin">
            <div class="card-icon"><i class="fas fa-shopping-bag"></i></div>
            <span class="card-text">购物车</span>
          </router-link>
        </li>
        <li>
          <router-link to="/myOrder" class="nav-card" @click.native="checkLogin">
            <div class="card-icon"><i class="fas fa-box"></i></div>
            <span class="card-text">订单</span>
          </router-link>
        </li>
        <li>
          <router-link to="/personalCenter" class="nav-card" @click.native="checkLogin">
            <div class="card-icon"><i class="fas fa-heart"></i></div>
            <span class="card-text">我的</span>
          </router-link>
        </li>
      </ul>
    </nav>

    <!-- 右侧用户区域 -->
    <div class="nav-right">
      <!-- 已登录状态 -->
      <div class="user-menu" v-if="tokenAvailable">
        <el-dropdown placement="bottom-end">
          <div class="user-info">
            <el-avatar :src="getAvatarUrl" @error="errorHandler" :size="38">
              <img src="http://cdn.code51.cn/code51.jpg" alt="头像"/>
            </el-avatar>
            <img
              v-if="getIsVip"
              class="vip-badge"
              src="http://img.alicdn.com/tfs/TB1felqRXXXXXa7XXXXXXXXXXXX-22-22.png"
              alt="VIP">
          </div>
          <el-dropdown-menu slot="dropdown" class="user-dropdown">
            <el-dropdown-item @click.native="toPersonal()">
              <i class="fas fa-user"></i> 个人中心
            </el-dropdown-item>
            <el-dropdown-item @click.native="toChangePwd()">
              <i class="fas fa-key"></i> 修改密码
            </el-dropdown-item>
            <el-dropdown-item divided @click.native="exit()">
              <i class="fas fa-sign-out-alt"></i> 退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </div>

      <!-- 未登录状态 -->
      <div class="auth-buttons" v-else>
        <button class="btn-login" @click="toLogin()">登录</button>
        <button class="btn-register" @click="toRegister()">注册</button>
      </div>
    </div>
  </header>
</template>

<script>
import router from "../../router";
import watcher from "../util/weather"
export default {
  name: "Header",
  components: { watcher },
  computed: {
    tokenAvailable() {
      return this.$store.state.token !== null
    },
    isAdmin() {
      return this.$store.state.role !== null &&
             this.$store.state.role.indexOf(this.$VAR.ordinaryRole) === -1
    },
    isUser() {
      return this.$store.state.role !== null &&
             this.$store.state.role.indexOf(this.$VAR.ordinaryRole) !== -1
    },
    getAvatarUrl() {
      if (this.$store.state.user !== null) {
        return this.$store.state.user['avatarUrl']
      } else {
        return "http://cdn.code51.cn/code51.jpg"
      }
    },
    getIsVip() {
      if (this.$store.state.user !== null) {
        return this.$store.state.user['isVip']
      } else {
        return false
      }
    }
  },
  methods: {
    checkLogin() {
      if (!this.$store.state.token) {
        this.$router.push('/loginForm');
      }
    },
    errorHandler() {
      return true
    },
    toHome() {
      if (this.$store.state.role !== null && this.$store.state.role.indexOf(this.$VAR.ordinaryRole) === -1) {
        if (this.$route.path !== '/HomePage') {
          this.$router.push({ path: '/HomePage' });
        }
      } else {
        if (this.$route.path !== '/RecommendHome') {
          this.$router.push({ path: '/RecommendHome' });
        }
      }
    },
    toLogin() {
      this.$router.push({ path: '/loginForm' });
    },
    toRegister() {
      this.$router.push({ path: '/registerForm' });
    },
    toPersonal() {
      this.$router.push({ path: '/personalCenter' })
    },
    toChangePwd() {
      this.$router.push({ path: '/changePassword' })
    },
    toMyOrder() {
      this.$router.push({ path: '/myOrder' })
    },
    toMyCart() {
      this.$router.push({ path: '/shoppingCart' })
    },
    clearInfo() {
      this.$message({ showClose: true, message: '退出成功', duration: 1000, type: 'success', });
      router.replace({ path: '/loginForm' })
      this.$store.commit('setToken', null)
      this.$store.commit('setRole', null)
      this.$store.commit('setUser', null)
      this.$store.commit('setRoleInfo', null)
      localStorage.clear()
    },
    exit() {
      let that = this;
      this.$confirm('您确定要退出吗？', '温馨提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        let loading = that.$loading({ lock: true, text: "正在退出", background: "rgba(255,255,255,0.5)" });
        that.$http.post("/logout?key=" + that.$store.state.user["accountNumber"] + "&session=" + that.$store.state.token).then((res) => {
          if (res.status === 200) {
            if (res.data.code === 200) {
              loading.close();
              that.clearInfo();
            } else {
              setTimeout(function () {
                that.$http.post("/logout?key=" + that.$store.state.user["accountNumber"] + "&session=" + that.$store.state.token).then((res) => {
                  loading.close();
                  if (res.status === 200) {
                    if (res.data.code === 200) {
                      loading.close();
                      that.clearInfo();
                    } else {
                      loading.close();
                      that.$message({ showClose: true, message: "退出失败,请重试", duration: 1500, type: 'error', });
                    }
                  }
                }).catch((err) => {
                  loading.close();
                  console.log(err);
                  that.$message.error('退出失败，' + err);
                })
              }, 1000);
            }
          }
        }).catch((err) => {
          setTimeout(function () {
            that.$http.post("/logout?key=" + that.$store.state.user["accountNumber"] + "&session=" + that.$store.state.token).then((res) => {
              loading.close();
              if (res.status === 200) {
                if (res.data.code === 200) {
                  that.clearInfo();
                } else {
                  that.$message({ showClose: true, message: "退出失败,请重试", duration: 1500, type: 'error', });
                }
              }
            }).catch((err) => {
              loading.close();
              console.log(err);
              that.$message.error('退出失败，' + err);
            })
          }, 1500);
        })
      }).catch(() => { });
    }
  }
}
</script>

<style scoped>
/* ========================================
   美妆商城导航栏 - 软萌治愈风格
   配色：樱花粉 #FFB6C1 / 奶油白 #FFFAF5 / 薄荷绿 #98D8C8 / 暖杏橙 #FFCC80
   ======================================== */

@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
  background: linear-gradient(135deg, #FFFAF5 0%, #FFF5F0 100%);
  padding: 0 32px;
  user-select: none;
  position: sticky;
  top: 0;
  z-index: 100;
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.12);
}

/* 管理员面包屑 */
.admin-breadcrumb {
  flex: 1;
  padding: 12px 24px;
  background: #fff;
  border-radius: 16px;
  border: 2px solid #FFE4E9;
}

.admin-breadcrumb >>> .el-breadcrumb__inner {
  color: #A1887F;
  font-weight: 600;
}

.admin-breadcrumb >>> .el-breadcrumb__inner a {
  color: #FF8FA3;
  font-weight: 600;
}

.admin-breadcrumb >>> .el-breadcrumb__inner a:hover {
  color: #FFB6C1;
}

.admin-breadcrumb >>> .el-breadcrumb__separator {
  color: #D7CCC8;
}

/* 主导航区域 */
.main-nav {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 32px;
}

/* ========== Logo品牌区 ========== */
.nav-brand {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 14px;
}

.logo-wrapper {
  width: 55px;
  height: 55px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px rgba(255, 143, 163, 0.35);
}

.brand-logo {
  width: 39px;
  height: 39px;
}

.brand-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.brand-name {
  font-size: 22px;
  font-weight: 700;
  color: #5D4037;
  letter-spacing: 2px;
  line-height: 1;
}

.brand-tag {
  font-size: 10px;
  font-weight: 600;
  color: #FF8FA3;
  letter-spacing: 3px;
}

/* ========== 弹性空间 ========== */
.nav-spacer {
  flex: 1;
}

/* ========== 导航菜单 - 卡片式 ========== */
.nav-menu {
  display: flex;
  align-items: center;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 10px;
}

.nav-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 14px;
  text-decoration: none;
  background: #fff;
  border: 2px solid #FFE4E9;
  border-radius: 14px;
  transition: all 0.3s ease;
}

.card-icon {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, #FFF5F7, #FFE4E9);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.card-icon i {
  font-size: 12px;
  color: #FF8FA3;
}

.card-text {
  font-size: 11px;
  font-weight: 600;
  color: #A1887F;
}

.nav-card:hover {
  border-color: #FFB6C1;
  background: #FFF9FA;
}

.nav-card:hover .card-icon {
  background: linear-gradient(135deg, #FFE4E9, #FFD6DC);
}

.nav-card:hover .card-icon i {
  color: #FF8FA3;
}

.nav-card.router-link-active {
  background: linear-gradient(135deg, #FFF5F7, #FFE4E9);
  border-color: #FFB6C1;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.2);
}

.nav-card.router-link-active .card-icon {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  box-shadow: 0 4px 12px rgba(255, 143, 163, 0.4);
}

.nav-card.router-link-active .card-icon i {
  color: #fff;
}

.nav-card.router-link-active .card-text {
  color: #5D4037;
}

/* ========== 右侧区域 ========== */
.nav-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* ========== 用户信息 ========== */
.user-menu {
  position: relative;
}

.user-info {
  position: relative;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 4px;
  background: #fff;
  border: 2px solid #FFE4E9;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.user-info .el-avatar {
  border: none;
}

.user-info:hover {
  border-color: #FFB6C1;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.25);
}

.vip-badge {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 16px;
  height: 16px;
  z-index: 1;
}

/* 用户下拉菜单 */
.user-dropdown {
  min-width: 160px;
  padding: 12px;
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(255, 143, 163, 0.15);
  border: 2px solid #FFE4E9;
  background: #fff;
}

.user-dropdown .el-dropdown-item {
  padding: 12px 18px;
  font-size: 14px;
  font-weight: 600;
  color: #A1887F;
  border-radius: 12px;
}

.user-dropdown .el-dropdown-item i {
  margin-right: 12px;
  color: #FF8FA3;
  width: 16px;
}

.user-dropdown .el-dropdown-item:hover {
  background: linear-gradient(135deg, #FFF5F7, #FFE4E9);
  color: #5D4037;
}

/* ========== 登录注册按钮 ========== */
.auth-buttons {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-login {
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  color: #FF8FA3;
  background: #fff;
  border: 2px solid #FFE4E9;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-login:hover {
  border-color: #FFB6C1;
  background: #FFF5F7;
}

.btn-register {
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  border-radius: 25px;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.4);
  transition: all 0.3s ease;
}

.btn-register:hover {
  box-shadow: 0 6px 24px rgba(255, 143, 163, 0.5);
}

/* ========== 响应式 ========== */
@media (max-width: 900px) {
  .card-text {
    display: none;
  }

  .nav-card {
    padding: 10px 12px;
  }

  .admin-breadcrumb {
    padding: 10px 16px;
  }
}

@media (max-width: 600px) {
  .site-header {
    padding: 0 16px;
    height: 64px;
  }

  .brand-info {
    display: none;
  }

  .logo-wrapper {
    width: 44px;
    height: 44px;
  }

  .brand-logo {
    width: 32px;
    height: 32px;
  }

  .admin-breadcrumb {
    padding: 8px 12px;
    font-size: 12px;
  }
}
</style>
