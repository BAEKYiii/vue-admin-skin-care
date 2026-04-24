<template>
  <div class="plush-search-page">
    <!-- 回到顶部 -->
    <el-backtop target=".plush-search-page" class="back-top-btn">
      <i class="fas fa-chevron-up"></i>
    </el-backtop>

    <!-- 页面头部（MallProduct 样式复用） -->
    <header class="search-header">
      <div class="header-inner">
        <router-link to="/RecommendHome" class="brand-link">
          <i class="fas fa-heart"></i>
          <span class="brand-name">护肤品商城</span>
        </router-link>

        <!-- 搜索框（保留 MallProduct 风格，但搜索类型做推荐用） -->
        <div class="search-box">
          <select v-model="searchType" class="search-select">
            <option value="brand">护肤品品牌</option>
            <option value="effect">功效关键词</option>
            <option value="name">产品名称</option>
            <option value="hot">热门榜单</option>
          </select>

          <input
            type="text"
            v-model="searchKeyword"
            @keyup.enter="doSearch"
            :placeholder="searchPlaceholder"
            class="search-input"
            :disabled="searchType === 'hot'"
          >

          <button class="search-btn" @click="doSearch">
            <i class="fas fa-search"></i>
          </button>
        </div>

        <!-- 右侧操作（复用） -->
        <div class="header-actions">
          <router-link to="/MyOrder" class="action-link" v-if="$store.state.user">
            <i class="fas fa-clipboard-list"></i>
            <span>我的订单</span>
          </router-link>
          <router-link to="/ShoppingCart" class="action-link cart-link" v-if="$store.state.user">
            <i class="fas fa-shopping-cart"></i>
            <span>购物车</span>
          </router-link>

          <button class="action-link" @click="$router.back()">
            <i class="fas fa-arrow-left"></i>
            <span>返回</span>
          </button>
        </div>
      </div>
    </header>

    <!-- 主体 -->
    <main class="search-main">
      <!-- 信息栏（MallProduct 复用） -->
      <div class="search-info-bar">
        <div class="search-breadcrumb">
          <router-link to="/RecommendHome" class="breadcrumb-link">
            <i class="fas fa-home"></i>
            <span>首页</span>
          </router-link>
          <i class="fas fa-chevron-right"></i>
          <span class="breadcrumb-current">{{ pageTitle }}</span>
        </div>

        <div class="search-summary">
          <span class="search-label">{{ byC }}</span>

          <template v-if="mode !== 'hot'">
            <span class="search-keyword">"{{ keyword }}"</span>
          </template>
          <template v-else>
            <span class="search-keyword">"按喜爱数降序"</span>
          </template>

          <span class="search-count" v-if="products !== null">
            共找到 <em>{{ products.length }}</em> 件美妆
          </span>
        </div>
      </div>

      <!-- 列表 -->
      <div class="products-container" v-if="products !== null">
        <!-- 有数据 -->
        <div class="products-grid" v-if="products.length !== 0" v-loading="loading">
          <div
            class="product-card"
            v-for="(product, index) in products"
            :key="product.productId || index"
            @click="buy(product.productId)"
          >
            <div class="product-image">
              <el-image :src="product.productUrl" fit="cover" lazy></el-image>

              <!-- 右上角喜爱数（热门榜单要展示） -->
              <div class="love-badge" v-if="mode === 'hot'">
                <i class="fas fa-heart"></i>
                <span>{{ getLoveCount(product) }}</span>
              </div>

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
              <p class="product-desc">{{ product.productDescribe || product.product_describe || "暂无描述" }}</p>

              <div class="product-bottom">
                <div class="product-price">
                  <span class="price-symbol">¥</span>
                  <span class="price-value">
                    {{ displayMinPrice(product) !== null ? displayMinPrice(product) : "待询" }}
                  </span>
                </div>

                <div class="product-action">
                  <i class="fas fa-heart"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- ✅ 分页（有数据才显示） -->
        <div class="pagination-wrap" v-if="products && total > 0">
          <el-pagination
            background
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            :page-size="size"
            :current-page="page + 1"
            :page-sizes="[10, 20, 40, 80]"
            @current-change="onPageChange"
            @size-change="onSizeChange"
          />
        </div>


        <!-- 无数据 -->
        <div class="empty-result" v-else>
          <div class="empty-icon">
            <i class="fas fa-search"></i>
          </div>
          <h2 class="empty-title">未找到相关美妆</h2>
          <p class="empty-desc">换个关键词试试，或者去首页逛逛吧</p>
          <router-link to="/RecommendHome" class="back-home-btn">
            <i class="fas fa-home"></i>
            <span>返回首页</span>
          </router-link>
        </div>
      </div>

      <!-- 加载中（首次） -->
      <div class="loading-state" v-else>
        <div class="loading-spinner">
          <i class="fas fa-heart"></i>
        </div>
        <p>正在加载可爱的美妆...</p>
      </div>
    </main>

    <MallFooter></MallFooter>
  </div>
</template>

<script>
import MallFooter from "../mall/MallFooter";

export default {
  name: "RecommendList",
  components: { MallFooter },
  data() {
    return {
      // 推荐列表核心状态
      loading: false,
      products: null,

      // 路由传入
      mode: "brand",  // brand | effect | name | hot
      keyword: "",

      // 顶部搜索（MallProduct 风格）
      searchKeyword: "",
      searchType: "brand",

      byC: "筛选条件",

      // ✅ 分页
      page: 0,      // 后端是 0-based
      size: 12,
      total: 0,
    };
  },
  computed: {
    pageTitle() {
      if (this.mode === "hot") return "热门榜单";
      if (this.mode === "effect") return "按功效发现";
      if (this.mode === "name") return "名称搜索";
      return "品牌专区";
    },
    searchPlaceholder() {
      if (this.searchType === "brand") return "输入品牌关键词，例如：珂润、薇诺娜...";
      if (this.searchType === "effect") return "输入功效关键词，例如：修护、补水、美白...";
      if (this.searchType === "name") return "输入产品名称关键词...";
      return "热门榜单无需关键词";
    },
  },
  created() {
    this.readRoute();
    this.load();
  },
  watch: {
    "$route.query": {
      deep: true,
      handler() {
        this.readRoute();
        this.load();
      },
    },
  },
  methods: {
    // 热销翻页
    onPageChange(newPage1Based) {
      const newPage0 = newPage1Based - 1;
      this.$router.push({
        path: "/RecommendList",
        query: {
          mode: this.mode,
          keyword: this.mode === "hot" ? "" : this.keyword,
          page: newPage0,
          size: this.size,
        },
      });
    },

    onSizeChange(newSize) {
      this.size = newSize;
      this.$router.push({
        path: "/RecommendList",
        query: {
          mode: this.mode,
          keyword: this.mode === "hot" ? "" : this.keyword,
          page: 0,       // 改size回到第一页
          size: newSize,
        },
      });
    },

    readRoute() {
      this.mode = (this.$route.query.mode || "brand").toString();
      this.keyword = (this.$route.query.keyword || "").trim();

      // 从路由读分页（默认第0页/20条）
      const qp = this.$route.query.page;
      const qs = this.$route.query.size;

      this.page = parseInt(qp !== undefined && qp !== null && qp !== "" ? qp : 0, 10);
      if (isNaN(this.page) || this.page < 0) this.page = 0;

      this.size = parseInt(qs !== undefined && qs !== null && qs !== "" ? qs : 20, 10);
      if (isNaN(this.size) || this.size <= 0) this.size = 20;


      // 同步到顶部搜索框（让 UI 一致）
      this.searchType = this.mode;
      this.searchKeyword = this.keyword;
      this.byC = this.getByC(this.mode);
    },

    getByC(mode) {
      if (mode === "hot") return "热门榜单";
      if (mode === "effect") return "功效关键词";
      if (mode === "name") return "产品名称";
      return "美妆品牌";
    },

    doSearch() {
      const m = this.searchType;

      // hot 不需要 keyword
      if (m === "hot") {
        this.$router.push({ path: "/RecommendList", query: { mode: "hot" , page: 0, size: this.size} });
        return;
      }

      const kw = (this.searchKeyword || "").trim();
      if (!kw) return this.$message.warning("请输入关键词");

      this.$router.push({ path: "/RecommendList", query: { mode: m, keyword: kw, page: 0, size: this.size } });
    },

    buy(productId) {
      if (this.$store.state.user === null) {
        this.$notify({
          title: "温馨提示",
          message: "请先登录后再抢购可爱的美妆哦~",
          type: "warning",
        });
        this.$router.push({ path: "/loginForm" });
      } else {
        this.$router.push({ path: "/MallPurchase", query: { id: productId } });
      }
    },

    // 喜爱数字段：你实体是 favoritesCount
    getLoveCount(p) {
      const n = Number(p && p.favoritesCount != null ? p.favoritesCount : 0);
      return Number.isFinite(n) ? n : 0;
    },

    // 价格：复用你 RecommendHome 的逻辑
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
      return { min: isNaN(n1) ? null : n1, max: n2 !== null && !isNaN(n2) ? n2 : null };
    },
    displayMinPrice(item) {
      if (!item) return null;
      const pr = item.priceRange != null ? String(item.priceRange) : "";
      const { min } = this.parsePriceRange(pr);
      if (min !== null) return min;

      const outP = item.outPrice != null ? Number(item.outPrice) : null;
      if (outP != null && isFinite(outP) && outP > 0) return outP;

      const inP = item.inPrice != null ? Number(item.inPrice) : null;
      if (inP != null && isFinite(inP) && inP > 0) return inP;

      return null;
    },

    // ==============================
    // ✅ 核心：最开始那版“优先推荐接口 → 兜底接口”
    // ==============================
    async load() {
      this.loading = true;
      this.products = [];
      this.total = 0;

      const mode = (this.mode || "").trim();
      const keyword = (this.keyword || "").trim();

      try {
        const res = await this.$http.get("/api/recommend/products/list", {
          params: { mode, keyword, page: this.page, size: this.size },
        });

        const raw = res && res.data;
        this.total = Number(raw && raw.total != null ? raw.total : 0);
        this.products = (raw && Array.isArray(raw.list)) ? raw.list : [];
      } catch (err) {
        console.error("RecommendList load error:", err);
        this.products = [];
        this.total = 0;
        this.$message.error("加载失败，请检查后端接口");
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
/* 直接复用你 MallProduct 的样式（保持一致） */
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

.plush-search-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 回到顶部 */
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

/* 头部 */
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
.brand-link:hover { opacity: 0.85; }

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
.search-input::placeholder { color: #BCAAA4; }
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
  background: transparent;
  border: none;
  cursor: pointer;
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
.cart-link i { color: #fff; }
.cart-link:hover {
  background: linear-gradient(135deg, #FF8FA3, #FF6F92);
  color: #fff;
}

/* 主体 */
.search-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 48px;
  min-height: calc(100vh - 200px);
}

/* 信息栏 */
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
.breadcrumb-link:hover { color: #FF8FA3; }
.search-breadcrumb > i { font-size: 10px; color: #D7CCC8; }
.breadcrumb-current { color: #5D4037; font-weight: 600; }

.search-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.search-label { font-size: 14px; color: #A1887F; }
.search-keyword { font-size: 18px; font-weight: 700; color: #FF8FA3; }
.search-count { font-size: 14px; color: #A1887F; margin-left: 12px; }
.search-count em { font-style: normal; font-weight: 700; color: #FF8FA3; }

/* 网格 */
.products-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}
.pagination-wrap{
  margin-top: 22px;
  background: #fff;
  border-radius: 18px;
  padding: 14px 18px;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.08);
  display:flex;
  justify-content:center;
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

/* hot 喜爱数角标 */
.love-badge{
  position:absolute;
  top: 12px;
  right: 12px;
  display:flex;
  align-items:center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(255,255,255,.9);
  border: 2px solid #FFE4E9;
  color:#FF6F92;
  font-weight: 800;
  font-size: 12px;
  z-index: 3;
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
.product-card:hover .product-overlay { opacity: 1; }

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

.product-info { padding: 18px; }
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
.product-price { color: #FF8FA3; font-weight: 700; }
.price-symbol { font-size: 14px; }
.price-value { font-size: 22px; font-family: "Nunito Sans", sans-serif; }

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

/* 空状态 */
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
.empty-icon i { font-size: 48px; color: #FFB6C1; }
.empty-title { font-size: 22px; font-weight: 700; color: #5D4037; margin: 0 0 12px 0; }
.empty-desc { font-size: 15px; color: #A1887F; margin: 0 0 28px 0; }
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
.back-home-btn:hover { box-shadow: 0 8px 24px rgba(255, 143, 163, 0.4); }

/* 加载态 */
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
.loading-spinner i { font-size: 36px; color: #FF8FA3; }
@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
}
.loading-state p { font-size: 15px; color: #A1887F; margin: 0; }

/* 响应式 */
@media (max-width: 1200px) {
  .products-grid { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 900px) {
  .products-grid { grid-template-columns: repeat(2, 1fr); }
  .header-inner { flex-wrap: wrap; gap: 16px; }
  .search-box { order: 3; max-width: 100%; width: 100%; }
  .header-actions { margin-left: auto; }
}
@media (max-width: 600px) {
  .products-grid { grid-template-columns: 1fr; }
  .search-main { padding: 20px 16px 40px; }
  .search-info-bar { padding: 16px 20px; }
  .header-actions .action-link span { display: none; }
}
</style>
