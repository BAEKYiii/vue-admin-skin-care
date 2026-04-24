<!--侧边栏组件 - 美妆商城后台管理-->
<template>
  <div class="plush-sidebar">
    <!-- 品牌Logo区域 -->
    <div class="sidebar-brand">
      <div class="brand-icon">
        <i class="fas fa-heart"></i>
      </div>
      <div class="brand-info">
        <span class="brand-name">护肤品商城</span>
        <span class="brand-desc">后台管理系统</span>
      </div>
    </div>

    <!-- 导航菜单 -->
    <nav class="sidebar-nav">
      <!-- 首页 -->
      <router-link to="/HomePage" class="nav-item" :class="{ active: currentPath === '/HomePage' }">
        <div class="nav-icon">
          <i class="fas fa-home"></i>
        </div>
        <span class="nav-text">首页</span>
      </router-link>
      <!-- 推荐分析 -->
      <router-link to="/RecommendDashboard" class="nav-item" :class="{ active: currentPath === '/RecommendDashboard' }">
        <div class="nav-icon">
          <i class="fas fa-chart-pie"></i>
        </div>
        <span class="nav-text">推荐数据看板</span>
      </router-link>

      <!-- 美妆管理 -->
      <div class="nav-group" :class="{ expanded: expandedMenu === '2' }">
        <div class="nav-group-header" @click="toggleMenu('2')">
          <div class="nav-icon">
            <i class="fas fa-gift"></i>
          </div>
          <span class="nav-text">护肤品管理</span>
          <i class="fas fa-chevron-down nav-arrow"></i>
        </div>
        <div class="nav-group-items">
          <router-link to="/ProductList" class="nav-sub-item" :class="{ active: currentPath === '/ProductList' }">
            <i class="fas fa-list"></i>
            <span>护肤品列表</span>
          </router-link>
          <router-link to="/ProductAdd" class="nav-sub-item" :class="{ active: currentPath === '/ProductAdd' }">
            <i class="fas fa-plus-circle"></i>
            <span>添加护肤品</span>
          </router-link>
<!--          <router-link to="/ProductType" class="nav-sub-item" :class="{ active: currentPath === '/ProductType' }">-->
<!--            <i class="fas fa-th-large"></i>-->
<!--            <span>护肤品分类</span>-->
<!--          </router-link>-->
          <router-link to="/ProductBrand" class="nav-sub-item" :class="{ active: currentPath === '/ProductBrand' }">
            <i class="fas fa-tag"></i>
            <span>护肤品品牌</span>
          </router-link>
<!--          <router-link to="/ProductSpecs" class="nav-sub-item" :class="{ active: currentPath === '/ProductSpecs' }">-->
<!--            <i class="fas fa-ruler"></i>-->
<!--            <span>护肤品规格</span>-->
<!--          </router-link>-->
          <router-link to="/Purchase" class="nav-sub-item" :class="{ active: currentPath === '/Purchase' }">
            <i class="fas fa-truck"></i>
            <span>护肤品采购</span>
          </router-link>
          <router-link to="/Supplier" class="nav-sub-item" :class="{ active: currentPath === '/Supplier' }">
            <i class="fas fa-handshake"></i>
            <span>供应商管理</span>
          </router-link>
        </div>
      </div>

      <!-- 订单管理 -->
      <div class="nav-group" :class="{ expanded: expandedMenu === '3' }">
        <div class="nav-group-header" @click="toggleMenu('3')">
          <div class="nav-icon">
            <i class="fas fa-clipboard-list"></i>
          </div>
          <span class="nav-text">订单管理</span>
          <i class="fas fa-chevron-down nav-arrow"></i>
        </div>
        <div class="nav-group-items">
          <router-link to="/OrderList" class="nav-sub-item" :class="{ active: currentPath === '/OrderList' }">
            <i class="fas fa-receipt"></i>
            <span>订单列表</span>
          </router-link>
          <router-link to="/ReturnGoods" class="nav-sub-item" :class="{ active: currentPath === '/ReturnGoods' }">
            <i class="fas fa-undo-alt"></i>
            <span>退货申请处理</span>
          </router-link>
          <router-link to="/ReturnReason" class="nav-sub-item" :class="{ active: currentPath === '/ReturnReason' }">
            <i class="fas fa-edit"></i>
            <span>退货原因设置</span>
          </router-link>
        </div>
      </div>

      <!-- 营销管理 -->
      <div class="nav-group" :class="{ expanded: expandedMenu === '4' }">
        <div class="nav-group-header" @click="toggleMenu('4')">
          <div class="nav-icon">
            <i class="fas fa-bullhorn"></i>
          </div>
          <span class="nav-text">营销管理</span>
          <i class="fas fa-chevron-down nav-arrow"></i>
        </div>
        <div class="nav-group-items">
          <router-link to="/SlideShow" class="nav-sub-item" :class="{ active: currentPath === '/SlideShow' }">
            <i class="fas fa-images"></i>
            <span>首页轮播图</span>
          </router-link>
        </div>
      </div>

      <!-- 权限管理 -->
      <div class="nav-group" :class="{ expanded: expandedMenu === '5' }">
        <div class="nav-group-header" @click="toggleMenu('5')">
          <div class="nav-icon">
            <i class="fas fa-shield-alt"></i>
          </div>
          <span class="nav-text">权限管理</span>
          <i class="fas fa-chevron-down nav-arrow"></i>
        </div>
        <div class="nav-group-items">
          <router-link to="/AdminList" class="nav-sub-item" :class="{ active: currentPath === '/AdminList' }">
            <i class="fas fa-user-shield"></i>
            <span>管理员列表</span>
          </router-link>
          <router-link to="/UserList" class="nav-sub-item" :class="{ active: currentPath === '/UserList' }">
            <i class="fas fa-users"></i>
            <span>顾客列表</span>
          </router-link>
          <router-link to="/RoleList" class="nav-sub-item" :class="{ active: currentPath === '/RoleList' }">
            <i class="fas fa-user-tag"></i>
            <span>角色列表</span>
          </router-link>
        </div>
      </div>
    </nav>

    <!-- 底部装饰 -->
    <div class="sidebar-footer">
      <div class="plush-decoration">
        <i class="fas fa-star"></i>
        <span>轻诉肤语 智护美肌</span>
      </div>
    </div>
  </div>
</template>

<script>
  import store from "../../store";

  export default {
    name: "Aside",
    data() {
      return {
        expandedMenu: null // 当前展开的菜单
      }
    },
    computed: {
      currentPath() {
        return this.$route.path;
      }
    },
    watch: {
      // 监听路由变化，自动展开对应菜单
      $route: {
        handler(val) {
          this.autoExpandMenu(val.path);
        },
        immediate: true
      }
    },
    methods: {
      // 切换菜单展开/收起
      toggleMenu(key) {
        // 权限检查
        if (!this.checkPermission(key)) {
          return;
        }

        if (this.expandedMenu === key) {
          this.expandedMenu = null;
        } else {
          this.expandedMenu = key;
        }
        window.localStorage.setItem('menu-index', this.expandedMenu);
      },

      // 权限检查
      checkPermission(key) {
        if (store.state.token === null) {
          this.$notify({
            title: '警告',
            message: '请先登录！',
            type: 'warning'
          });
          this.$router.push('/loginForm');
          return false;
        }

        let role = this.$store.state.role;
        let hasPermission = true;

        switch (key) {
          case "2":
          case "4":
            if (role.indexOf(this.$VAR.productRole) === -1 && role.indexOf(this.$VAR.adminRole) === -1) {
              hasPermission = false;
            }
            break;
          case "3":
            if (role.indexOf(this.$VAR.orderRole) === -1 && role.indexOf(this.$VAR.adminRole) === -1) {
              hasPermission = false;
            }
            break;
          case "5":
            if (role.indexOf(this.$VAR.userRole) === -1 && role.indexOf(this.$VAR.adminRole) === -1) {
              hasPermission = false;
            }
            break;
        }

        if (!hasPermission) {
          if (this.$route.path !== '/NoAccess') {
            this.$router.push({ path: '/NoAccess' });
          }
          return false;
        }

        return true;
      },

      // 根据路由自动展开对应菜单
      autoExpandMenu(path) {
        const menuMap = {
          '/ProductList': '2',
          '/ProductAdd': '2',
          '/ProductType': '2',
          '/ProductBrand': '2',
          '/ProductSpecs': '2',
          '/Purchase': '2',
          '/Supplier': '2',
          '/OrderList': '3',
          '/ReturnGoods': '3',
          '/ReturnReason': '3',
          '/SlideShow': '4',
          '/AdminList': '5',
          '/UserList': '5',
          '/RoleList': '5'
        };

        if (menuMap[path]) {
          this.expandedMenu = menuMap[path];
        } else if (path === '/HomePage') {
          this.expandedMenu = null;
        }
      }
    },
    mounted() {
      // 恢复上次展开的菜单
      const savedMenu = window.localStorage.getItem('menu-index');
      if (savedMenu) {
        this.expandedMenu = savedMenu;
      }
    }
  }
</script>

<style scoped>
/* ========================================
   美妆商城后台侧边栏 - 软萌治愈风格
   配色：樱花粉 #FFB6C1 / 奶油白 #FFFAF5 / 薄荷绿 #98D8C8 / 暖杏橙 #FFCC80
   ======================================== */

@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

/* 侧边栏容器 */
.plush-sidebar {
  width: 240px;
  height: 100%;
  background: linear-gradient(180deg, #5D4037 0%, #4E342E 100%);
  display: flex;
  flex-direction: column;
  user-select: none;
  overflow-y: auto;
  overflow-x: hidden;
}

.plush-sidebar::-webkit-scrollbar {
  width: 6px;
}

.plush-sidebar::-webkit-scrollbar-track {
  background: transparent;
}

.plush-sidebar::-webkit-scrollbar-thumb {
  background: rgba(255, 182, 193, 0.3);
  border-radius: 3px;
}

.plush-sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 182, 193, 0.5);
}

/* ========== 品牌Logo区域 ========== */
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 28px 24px;
  border-bottom: 1px solid rgba(255, 182, 193, 0.15);
}

.brand-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(255, 143, 163, 0.4);
}

.brand-icon i {
  font-size: 22px;
  color: #fff;
}

.brand-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.brand-name {
  font-family: "Nunito Sans", sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 2px;
}

.brand-desc {
  font-size: 11px;
  color: rgba(255, 204, 128, 0.8);
  font-weight: 600;
}

/* ========== 导航菜单 ========== */
.sidebar-nav {
  flex: 1;
  padding: 20px 0;
}

/* 一级菜单项 */
.nav-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 24px;
  margin: 6px 14px;
  border-radius: 16px;
  text-decoration: none;
  color: rgba(255, 255, 255, 0.75);
  transition: all 0.3s ease;
}

.nav-item:hover {
  background: rgba(255, 182, 193, 0.15);
  color: #fff;
}

.nav-item.active {
  background: linear-gradient(135deg, rgba(255, 182, 193, 0.3), rgba(255, 143, 163, 0.2));
  color: #FFB6C1;
}

.nav-icon {
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.nav-item:hover .nav-icon {
  background: rgba(255, 182, 193, 0.2);
}

.nav-item.active .nav-icon {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  box-shadow: 0 4px 12px rgba(255, 143, 163, 0.4);
}

.nav-item.active .nav-icon i {
  color: #fff;
}

.nav-icon i {
  font-size: 15px;
}

.nav-text {
  font-size: 14px;
  font-weight: 600;
}

/* ========== 菜单分组 ========== */
.nav-group {
  margin: 6px 0;
}

.nav-group-header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 24px;
  margin: 0 14px;
  border-radius: 16px;
  color: rgba(255, 255, 255, 0.75);
  cursor: pointer;
  transition: all 0.3s ease;
}

.nav-group-header:hover {
  background: rgba(255, 182, 193, 0.15);
  color: #fff;
}

.nav-group.expanded .nav-group-header {
  color: #FFB6C1;
}

.nav-group.expanded .nav-group-header .nav-icon {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  box-shadow: 0 4px 12px rgba(255, 143, 163, 0.4);
}

.nav-group.expanded .nav-group-header .nav-icon i {
  color: #fff;
}

.nav-arrow {
  margin-left: auto;
  font-size: 12px;
  transition: transform 0.3s ease;
  color: rgba(255, 255, 255, 0.5);
}

.nav-group.expanded .nav-arrow {
  transform: rotate(180deg);
  color: #FFB6C1;
}

/* 子菜单项 */
.nav-group-items {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.3s ease;
}

.nav-group.expanded .nav-group-items {
  max-height: 500px;
}

.nav-sub-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px 12px 74px;
  text-decoration: none;
  color: rgba(255, 255, 255, 0.55);
  font-size: 13px;
  font-weight: 500;
  transition: all 0.3s ease;
  position: relative;
}

.nav-sub-item::before {
  content: '';
  position: absolute;
  left: 44px;
  top: 50%;
  transform: translateY(-50%);
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 182, 193, 0.25);
  transition: all 0.3s ease;
}

.nav-sub-item:hover {
  color: rgba(255, 255, 255, 0.95);
  background: rgba(255, 182, 193, 0.1);
}

.nav-sub-item:hover::before {
  background: rgba(255, 182, 193, 0.5);
}

.nav-sub-item.active {
  color: #FFB6C1;
  background: rgba(255, 182, 193, 0.15);
}

.nav-sub-item.active::before {
  background: #FFB6C1;
  box-shadow: 0 0 10px rgba(255, 182, 193, 0.6);
}

.nav-sub-item i {
  font-size: 12px;
  width: 18px;
  text-align: center;
}

/* ========== 底部装饰 ========== */
.sidebar-footer {
  padding: 20px;
  border-top: 1px solid rgba(255, 182, 193, 0.15);
}

.plush-decoration {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px;
  background: linear-gradient(135deg, rgba(255, 182, 193, 0.15), rgba(255, 204, 128, 0.1));
  border-radius: 16px;
}

.plush-decoration i {
  font-size: 18px;
  color: #FFCC80;
}

.plush-decoration span {
  font-size: 13px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  letter-spacing: 1px;
}
</style>
