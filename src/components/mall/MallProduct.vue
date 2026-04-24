<template>
  <div class="plush-search-page">
    <!-- 回到顶部 -->
    <el-backtop target=".plush-search-page" class="back-top-btn">
      <i class="fas fa-chevron-up"></i>
    </el-backtop>

    <!-- 页面头部 -->
    <header class="search-header">
      <div class="header-inner">
        <router-link to="/RecommendHome" class="brand-link">
          <i class="fas fa-heart"></i>
          <span class="brand-name">护肤品商城</span>
        </router-link>

        <!-- 搜索框 -->
        <div class="search-box">
          <select v-model="searchType" class="search-select">
            <option value="name">护肤品名称</option>
            <option value="type">护肤品分类</option>
            <option value="brand">护肤品品牌</option>
            <option value="effect">功效关键词</option>
            <option value="ingredient">成分关键词</option>
          </select>
          <input
            type="text"
            v-model="searchKeyword"
            @keyup.enter="doSearch"
            placeholder="搜索您心仪的护肤品商品..."
            class="search-input"
          >
          <button class="search-btn" @click="doSearch">
            <i class="fas fa-search"></i>
          </button>
        </div>

        <!-- 用户操作 -->
        <div class="header-actions">
          <router-link to="/MyOrder" class="action-link" v-if="$store.state.user">
            <i class="fas fa-clipboard-list"></i>
            <span>我的订单</span>
          </router-link>
          <router-link to="/ShoppingCart" class="action-link cart-link" v-if="$store.state.user">
            <i class="fas fa-shopping-cart"></i>
            <span>购物车</span>
          </router-link>
        </div>
      </div>
    </header>

    <!-- 搜索结果区 -->
    <main class="search-main">
      <!-- 搜索信息栏 -->
      <div class="search-info-bar">
        <div class="search-breadcrumb">
          <router-link to="/RecommendHome" class="breadcrumb-link">
            <i class="fas fa-home"></i>
            <span>首页</span>
          </router-link>
          <i class="fas fa-chevron-right"></i>
          <span class="breadcrumb-current">搜索结果</span>
        </div>
        <div class="search-summary">
          <span class="search-label">{{ byC }}</span>
          <span class="search-keyword">"{{ keyword }}"</span>
          <span class="search-count" v-if="productInfo">共找到 <em>{{ productInfo.length }}</em> 件护肤品</span>
        </div>
      </div>

      <!-- 商品列表 -->
      <div class="products-container" v-if="productInfo">
        <!-- 有商品时 -->
        <div class="products-grid" v-if="productInfo.length !== 0">
          <div
            class="product-card"
            v-for="(product, index) in productInfo"
            :key="index"
            @click="buy(product.productId)"
          >
            <div class="product-image">
              <el-image :src="product.productUrl" fit="cover" lazy></el-image>
              <div class="product-overlay">
                <button class="quick-buy-btn">
                  <i class="fas fa-shopping-bag"></i>
                  <span v-if="$store.state.user">立即抢购</span>
                  <span v-else>登录抢购</span>
                </button>
              </div>
            </div>
            <div class="product-info">
              <h3 class="product-name" :title="product.productName">{{ product.productName }}</h3>
              <p class="product-desc">{{ product.productDescribe }}</p>
              <div class="product-bottom">
                <div class="product-price">
                  <span class="price-symbol">¥</span>
                  <span class="price-value">
                    {{ displayMinPrice(product) !== null ? displayMinPrice(product) : '待询' }}
                  </span>
                </div>
                <div class="product-action">
                  <i class="fas fa-heart"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 无商品时 -->
        <div class="empty-result" v-else>
          <div class="empty-icon">
            <i class="fas fa-search"></i>
          </div>
          <h2 class="empty-title">未找到相关护肤品</h2>
          <p class="empty-desc">换个关键词试试，或者去首页逛逛吧</p>
          <router-link to="/RecommendHome" class="back-home-btn">
            <i class="fas fa-home"></i>
            <span>返回首页</span>
          </router-link>
        </div>
      </div>

      <!-- 加载中 -->
      <div class="loading-state" v-else>
        <div class="loading-spinner">
          <i class="fas fa-heart"></i>
        </div>
        <p>正在搜索适合您的护肤品...</p>
      </div>
    </main>

    <!-- 底部 -->
    <MallFooter></MallFooter>
  </div>
</template>

<script>
import MallFooter from "./MallFooter";
export default {
  name: "MallProduct",
  components: {
    MallFooter
  },
  data() {
    return {
      keyword: null,
      by: null,
      byC: null,
      productInfo: null,
      searchKeyword: '',
      searchType: 'name'
    }
  },
  methods: {
    parsePriceRange(priceRange) {
      if (!priceRange) return { min: null, max: null };
      const cleaned = String(priceRange)
        .replace(/\s/g, "")
        .replace(/起/g, "")
        .replace(/￥/g, "¥")
        .replace(/~/g, "-")
        .replace(/—/g, "-");

      const nums = cleaned.match(/\d+(\.\d+)?/g);
      if (!nums || nums.length === 0) return { min: null, max: null };
      const n1 = parseFloat(nums[0]);
      const n2 = nums.length > 1 ? parseFloat(nums[1]) : null;
      return {
        min: isNaN(n1) ? null : n1,
        max: n2 !== null && !isNaN(n2) ? n2 : null
      };
    },

    displayMinPrice(item) {
      const { min } = this.parsePriceRange(item.priceRange);
      if (min !== null) return min;
      if (item.outPrice !== null && item.outPrice !== undefined && Number(item.outPrice) > 0) {
        return Number(item.outPrice);
      }
      if (item.price !== null && item.price !== undefined && Number(item.price) > 0) {
        return Number(item.price);
      }

      return null;
    },
    buy(productId) {
      if (this.$store.state.user === null) {
        this.$notify({
          title: '温馨提示',
          message: '请先登录后再抢购符合您的护肤品哦~',
          type: 'warning'
        });
        this.$router.push({ path: '/loginForm' });
      } else {
        this.$router.push({ path: '/MallPurchase', query: { id: productId } })
      }
    },
    doSearch() {
      if (this.searchKeyword.trim()) {
        this.$router.push({
          path: '/MallProduct',
          query: {
            keyword: this.searchKeyword,
            by: this.searchType
          }
        });
        // 重新加载数据
        this.keyword = this.searchKeyword;
        this.by = this.searchType;
        this.fetchProducts();
      }
    },
    fetchProducts() {
      this.productInfo = null;
      if (this.keyword !== null && this.by != null) {
        if (this.by === 'name') {
          this.byC = '护肤品名称';
          this.$http.post('/product/findAllLikeName?keyWord=' + this.keyword).then((res => {
            if (res.data.code === 200) {
              this.productInfo = res.data.data;
            }
          })).catch((err) => { console.log(err) })
        } else if (this.by === 'type') {
          this.byC = '护肤品分类';
          this.$http.post('/product/findAllLikeType?keyWord=' + this.keyword).then((res => {
            if (res.data.code === 200) {
              this.productInfo = res.data.data;
            }
          })).catch((err) => { console.log(err) })
        } else if (this.by === 'brand') {
          this.byC = '护肤品品牌';
          this.$http.post('/product/findAllLikeBrand?keyWord=' + this.keyword).then((res => {
            if (res.data.code === 200) {
              this.productInfo = res.data.data;
            }
          })).catch((err) => { console.log(err) })
        } else if (this.by === 'effect') {
          this.byC = '功效关键词';
          this.$http.post('/product/findAllLikeEffect?keyWord=' + this.keyword).then((res => {
            if (res.data.code === 200) {
              this.productInfo = res.data.data || [];
            } else {
              this.productInfo = [];
            }
          })).catch((err) => {
            console.log(err);
            this.productInfo = [];
          })
        } else if (this.by === 'ingredient') {
          this.byC = '成分关键词';
          this.$http.post('/product/findAllLikeIngredient?keyWord=' + this.keyword).then((res => {
            if (res.data.code === 200) {
              this.productInfo = res.data.data || [];
            } else {
              this.productInfo = [];
            }
          })).catch((err) => {
            console.log(err);
            this.productInfo = [];
          })
        }
      }
    }
  },
  created() {
    if (this.$route.query.keyword != null) {
      this.keyword = this.$route.query.keyword;
      this.searchKeyword = this.keyword;
    }
    if (this.$route.query.by != null) {
      this.by = this.$route.query.by;
      this.searchType = this.by;
    }
    this.fetchProducts();
  },
  watch: {
    '$route.query': {
      handler(newQuery) {
        if (newQuery.keyword) {
          this.keyword = newQuery.keyword;
          this.searchKeyword = newQuery.keyword;
        }
        if (newQuery.by) {
          this.by = newQuery.by;
          this.searchType = newQuery.by;
        }
        this.fetchProducts();
      },
      deep: true
    }
  }
}
</script>

<style scoped>
/* ========================================
   美妆商城搜索结果页 - 软萌治愈风格
   ======================================== */
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

.plush-search-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* ========== 回到顶部 ========== */
.back-top-btn {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3) !important;
  color: #fff !important;
  border-radius: 50% !important;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.4) !important;
  width: 48px !important;
  height: 48px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

/* ========== 页面头部 ========== */
.search-header {
  background: #fff;
  padding: 16px 0;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.12);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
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
  font-size: 28px;
  color: #FF8FA3;
}

.brand-name {
  font-size: 22px;
  font-weight: 700;
  color: #FF8FA3;
  letter-spacing: 2px;
}

/* 搜索框 */
.search-box {
  flex: 1;
  max-width: 560px;
  display: flex;
  align-items: center;
  background: #FFF9FA;
  border-radius: 28px;
  overflow: hidden;
  border: 2px solid #FFE4E9;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.search-box:focus-within {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 4px rgba(255, 182, 193, 0.2);
}

.search-select {
  padding: 14px 16px;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #5D4037;
  outline: none;
  cursor: pointer;
  border-right: 1px solid #FFE4E9;
}

.search-input {
  flex: 1;
  padding: 14px 20px;
  border: none;
  background: transparent;
  font-size: 15px;
  color: #5D4037;
  outline: none;
}

.search-input::placeholder {
  color: #BCAAA4;
}

.search-btn {
  padding: 14px 28px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 16px;
}

.search-btn:hover {
  background: linear-gradient(135deg, #FF8FA3, #FF6F92);
}

/* 头部操作 */
.header-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.action-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  border-radius: 20px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
  transition: all 0.3s ease;
}

.action-link:hover {
  background: #FFF5F7;
  color: #FF8FA3;
}

.action-link i {
  font-size: 16px;
  color: #FF8FA3;
}

.cart-link {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  color: #fff;
}

.cart-link i {
  color: #fff;
}

.cart-link:hover {
  background: linear-gradient(135deg, #FF8FA3, #FF6F92);
  color: #fff;
}

/* ========== 搜索主内容区 ========== */
.search-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 48px;
  min-height: calc(100vh - 200px);
}

/* 搜索信息栏 */
.search-info-bar {
  background: #fff;
  border-radius: 20px;
  padding: 20px 28px;
  margin-bottom: 28px;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.08);
}

.search-breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 13px;
}

.breadcrumb-link {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #A1887F;
  text-decoration: none;
  transition: color 0.3s ease;
}

.breadcrumb-link:hover {
  color: #FF8FA3;
}

.breadcrumb-link i {
  font-size: 12px;
}

.search-breadcrumb > i {
  font-size: 10px;
  color: #D7CCC8;
}

.breadcrumb-current {
  color: #5D4037;
  font-weight: 600;
}

.search-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.search-label {
  font-size: 14px;
  color: #A1887F;
}

.search-keyword {
  font-size: 18px;
  font-weight: 700;
  color: #FF8FA3;
}

.search-count {
  font-size: 14px;
  color: #A1887F;
  margin-left: 12px;
}

.search-count em {
  font-style: normal;
  font-weight: 700;
  color: #FF8FA3;
}

/* ========== 商品网格 ========== */
.products-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.product-card {
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 16px rgba(255, 182, 193, 0.08);
}

.product-card:hover {
  box-shadow: 0 12px 40px rgba(255, 143, 163, 0.18);
}

.product-image {
  position: relative;
  height: 220px;
  background: #FFF9FA;
  overflow: hidden;
}

.product-image .el-image {
  width: 100%;
  height: 100%;
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.product-card:hover .product-image .el-image {
  transform: scale(1.05);
}

.product-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.4));
  opacity: 0;
  transition: opacity 0.3s ease;
}

.product-card:hover .product-overlay {
  opacity: 1;
}

.quick-buy-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  border-radius: 25px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.quick-buy-btn:hover {
  background: linear-gradient(135deg, #FF8FA3, #FF6F92);
}

.product-info {
  padding: 18px;
}

.product-name {
  font-size: 15px;
  font-weight: 600;
  color: #5D4037;
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-desc {
  font-size: 13px;
  color: #A1887F;
  margin: 0 0 14px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.5;
  height: 39px;
}

.product-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.product-price {
  color: #FF8FA3;
  font-weight: 700;
}

.price-symbol {
  font-size: 14px;
}

.price-value {
  font-size: 22px;
  font-family: "Nunito Sans", sans-serif;
}

.product-action {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFF5F7;
  border-radius: 50%;
  color: #FFB6C1;
  transition: all 0.3s ease;
}

.product-action:hover {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  color: #fff;
}

/* ========== 空结果状态 ========== */
.empty-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 40px;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.08);
}

.empty-icon {
  width: 120px;
  height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FFF5F7, #FFE4E9);
  border-radius: 50%;
  margin-bottom: 24px;
}

.empty-icon i {
  font-size: 48px;
  color: #FFB6C1;
}

.empty-title {
  font-size: 22px;
  font-weight: 700;
  color: #5D4037;
  margin: 0 0 12px 0;
}

.empty-desc {
  font-size: 15px;
  color: #A1887F;
  margin: 0 0 28px 0;
}

.back-home-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-radius: 28px;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
}

.back-home-btn:hover {
  box-shadow: 0 8px 24px rgba(255, 143, 163, 0.4);
}

/* ========== 加载状态 ========== */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 40px;
}

.loading-spinner {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FFF5F7, #FFE4E9);
  border-radius: 50%;
  margin-bottom: 20px;
  animation: pulse 1.5s ease-in-out infinite;
}

.loading-spinner i {
  font-size: 36px;
  color: #FF8FA3;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
}

.loading-state p {
  font-size: 15px;
  color: #A1887F;
  margin: 0;
}

/* ========== 响应式适配 ========== */
@media (max-width: 1200px) {
  .products-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 900px) {
  .products-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .header-inner {
    flex-wrap: wrap;
    gap: 16px;
  }

  .search-box {
    order: 3;
    max-width: 100%;
    width: 100%;
  }

  .header-actions {
    margin-left: auto;
  }
}

@media (max-width: 600px) {
  .products-grid {
    grid-template-columns: 1fr;
  }

  .search-main {
    padding: 20px 16px 40px;
  }

  .search-info-bar {
    padding: 16px 20px;
  }

  .header-actions .action-link span {
    display: none;
  }
}
</style>
