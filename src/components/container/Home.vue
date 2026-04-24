<!--中间主界面组件 - 美妆商城后台管理-->
<template>
  <div class="plush-admin-layout" :class="{ 'has-sidebar': isAdmin }">
    <!-- 侧边栏 -->
    <aside class="admin-sidebar" v-if="isAdmin">
      <Aside></Aside>
    </aside>

    <!-- 主内容区 -->
    <div class="admin-content">
      <!-- 顶部导航 -->
      <header class="admin-header">
        <Header></Header>
      </header>

      <!-- 主面板 -->
      <main class="admin-main">
        <router-view></router-view>
      </main>

      <!-- 底部 -->
      <footer class="admin-footer" v-if="isAdmin">
        <div class="footer-content">
          <i class="fas fa-heart"></i>
          <span>Copyright © 2026 护肤品商城</span>
        </div>
      </footer>
    </div>
  </div>
</template>

<script>
  import Aside from "./Aside";
  import Header from "./Header";
  import ProductList from "../product/ProductList";
  import ProductAdd from "../product/ProductAdd";

  export default {
    name: "Home",
    components: { Aside, Header, ProductList, ProductAdd },
    computed: {
      isAdmin() {
        return this.$store.state.user !== null &&
               this.$store.state.role !== null &&
               this.$store.state.role.indexOf(this.$VAR.ordinaryRole) === -1;
      }
    }
  }
</script>

<style scoped>
/* ========================================
   美妆商城后台布局 - 软萌治愈风格
   配色：樱花粉 #FFB6C1 / 奶油白 #FFFAF5 / 薄荷绿 #98D8C8 / 暖杏橙 #FFCC80 / 浅紫丁香 #D4A5FF
   ======================================== */

/* 字体引入 - 圆润可爱字体 */
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

/* 整体布局 */
.plush-admin-layout {
  height: 100vh;
  display: flex;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 侧边栏 */
.admin-sidebar {
  width: 220px;
  flex-shrink: 0;
  height: 100%;
  z-index: 100;
}

/* 主内容区 */
.admin-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

/* 顶部导航 */
.admin-header {
  flex-shrink: 0;
  z-index: 99;
}

/* 主面板 */
.admin-main {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
}

/* 自定义滚动条 - 软萌风格 */
.admin-main::-webkit-scrollbar {
  width: 8px;
}

.admin-main::-webkit-scrollbar-track {
  background: #FFF5F7;
  border-radius: 4px;
}

.admin-main::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #FFB6C1, #FF8FA3);
  border-radius: 4px;
}

.admin-main::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #FF8FA3, #FF6F92);
}

/* 底部 */
.admin-footer {
  flex-shrink: 0;
  height: 48px;
  background: #fff;
  border-top: 1px solid #FFE4E9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.footer-content {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #A1887F;
  user-select: none;
}

.footer-content i {
  color: #FF8FA3;
  font-size: 14px;
}
</style>
