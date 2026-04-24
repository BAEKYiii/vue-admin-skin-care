<template>
  <div class="mall-container">
    <!-- 回到顶部 -->
    <el-backtop target=".mall-container" class="back-top">
      <i class="fas fa-chevron-up"></i>
    </el-backtop>

    <!-- 搜索导航栏 -->
    <div class="search-nav">
      <div class="search-nav-inner">
        <!-- 分类下拉 -->
        <div class="nav-dropdown">
          <el-dropdown trigger="hover" @command="handleTypeCommand">
            <span class="dropdown-link">
              <i class="fas fa-heart"></i>
              护肤品分类
              <i class="fas fa-chevron-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown" class="category-dropdown">
              <el-dropdown-item v-for="(item,i) in productType" :key="i" :command="item">{{item}}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>

        <!-- 搜索框 -->
        <div class="search-box">
          <select v-model="select" class="search-select">
            <option value="1">护肤品名称</option>
            <option value="2">护肤品分类</option>
            <option value="3">护肤品品牌</option>
            <option value="4">功效关键词</option>
            <option value="5">成分关键词</option>
          </select>
          <input
            type="text"
            v-model="queryProductInfo"
            @keyup.enter="queryProduct(queryProductInfo)"
            placeholder="搜索您心仪的护肤品商品..."
            class="search-input"

          >
          <button class="search-btn" @click="queryProduct(queryProductInfo)">
            <i class="fas fa-search"></i>
          </button>
        </div>

        <!-- 品牌下拉 -->
        <div class="nav-dropdown">
          <el-dropdown trigger="hover" @command="handleBrandCommand">
            <span class="dropdown-link">
              <i class="fas fa-star"></i>
              护肤品品牌
              <i class="fas fa-chevron-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown" class="category-dropdown">
              <el-dropdown-item v-for="(item,i) in productBrand" :key="i" :command="item">{{item}}</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
    </div>

    <!-- 轮播图 -->
    <div class="hero-banner">
      <el-carousel height="480px" :interval="5000" arrow="hover" v-if="bannerInfo">
        <el-carousel-item v-for="banner in bannerInfo" :key="banner.bannerId">
          <router-link :to="banner.productUrl" class="banner-link">
            <el-image :src="banner.bannerUrl" fit="cover" class="banner-img"></el-image>
          </router-link>
        </el-carousel-item>
      </el-carousel>
      <el-carousel height="480px" :interval="5000" arrow="hover" v-else>
        <el-carousel-item v-for="image in carouselImage" :key="image">
          <el-link href="#/RecommendHome" class="banner-link">
            <el-image :src="image" fit="cover" class="banner-img"></el-image>
          </el-link>
        </el-carousel-item>
      </el-carousel>
    </div>

    <!-- 新品专区 -->
    <section class="section new-arrivals">
      <div class="section-header">
        <div class="section-title">
          <i class="fas fa-heart"></i>
          <h2>新品上架</h2>
        </div>
        <div class="section-controls">
          <button class="control-btn" :disabled="!canScrollLeft" @click="scrollLeft()">
            <i class="fas fa-chevron-left"></i>
          </button>
          <button class="control-btn" :disabled="!canScrollRight" @click="scrollRight()">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>

      <!-- 商品滚动列表 -->
      <div class="products-scroll"
           ref="scrollContainer"
           @mouseenter="pauseAutoScroll"
           @mouseleave="resumeAutoScroll">
        <div class="products-track" :style="trackStyle">
          <div v-for="(product, index) in newProduct"
               :key="index"
               class="product-card scroll-item"
               @click="buy(product.productId)">
            <div class="product-image">
              <el-image :src="product.productUrl" fit="cover"></el-image>
              <span class="new-badge" v-if="product.isNew">新品</span>
            </div>
            <div class="product-info">
              <h4 class="product-name">{{product.productName}}</h4>
              <p class="product-desc">{{product.productDescribe}}</p>
              <p class="product-price">
                <span class="price-symbol">¥</span>
                <span class="price-num">
                    {{ displayMinPrice(product) !== null ? displayMinPrice(product) : '待询' }}
                  </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- 滚动指示器 -->
      <div class="scroll-indicators" v-if="totalPages > 1">
        <span v-for="i in totalPages"
              :key="i"
              :class="['indicator-dot', { active: currentPage === i - 1 }]"
              @click="goToPage(i - 1)"></span>
      </div>
    </section>

    <!-- 美妆分类展示 -->
    <section class="section categories-section">
      <div class="category-block" v-for="(value, key) in productsInfo" :key="key">
        <!-- 分类标题 -->
        <div class="category-header">
          <div class="category-title">
            <i class="fas fa-star"></i>
            <h2>{{value[0]['typename']}}</h2>
          </div>
          <button class="more-btn" @click="queryProduct(value[0]['typename'],'type')">
            查看更多
            <i class="fas fa-arrow-right"></i>
          </button>
        </div>

        <!-- 商品网格 -->
        <div class="products-grid" v-if="value[1].length!==0">
          <div class="product-card" v-for="(product,index) in value[1]" :key="index" @click="buy(product.productId)">
            <div class="product-image">
              <el-image :src="product.productUrl" fit="cover" lazy scroll-container=".mall-container"></el-image>
              <span class="new-badge" v-if="product.isNew">新品</span>
            </div>
            <div class="product-info">
              <h4 class="product-name">{{product.productName}}</h4>
              <p class="product-desc">{{product.productDescribe}}</p>
              <p class="product-price">
                <span class="price-symbol">¥</span>
                <span class="price-num">{{ displayMinPrice(product) !== null ? displayMinPrice(product) : '待询' }}</span>
<!--                <span class="price-suffix">起</span>-->
              </p>
            </div>
          </div>
        </div>

        <!-- 无商品提示 -->
        <div class="empty-products" v-else>
          <i class="fas fa-box-open"></i>
          <p>该分类暂无商品</p>
        </div>
      </div>
    </section>

    <!-- 底部 -->
    <MallFooter></MallFooter>

    <!-- 智能客服 -->
    <AiCustomerService></AiCustomerService>
  </div>
</template>

<script>
  import MallFooter from "./MallFooter";
  import AiCustomerService from "./AiCustomerService";
  export default {
    name: "MallHome",
    components: {
      MallFooter,
      AiCustomerService
    },
    data() {
      return {
        carouselImage:[

        ],
        bannerInfo:null,

        activeIndex:'',  //当前激活菜单的 index
        queryProductInfo: '',
        select: "1",
        productType:[],
        productBrand:[],
        productTypeInfo:[],
        newProduct:[],
        productsInfo:null,
        productsTemp:null,
        // 新品滚动相关
        scrollOffset: 0,        // 当前滚动偏移量
        itemWidth: 220,         // 单个商品卡片宽度（含间距）
        visibleItems: 5,        // 可见商品数量
        autoScrollTimer: null,  // 自动滚动定时器
        isAutoScrollPaused: false, // 是否暂停自动滚动
        product:{productId:'',productUrl:'',productName:'',productDescribe:'',outPrice:''}
      };
    },
    created(){
      this.$http.post('/banner/findAll').then((rep)=>{
        if(rep.data.code===200){
          this.bannerInfo=rep.data.data;
          for (let i = 0; i < this.bannerInfo.length; i++) {
            let url = this.bannerInfo[i].productUrl;
            this.bannerInfo[i].productUrl = url.substring(url.indexOf('#')+1);
          }
        }
      }).catch((err)=>{this.$msg.error(err)})

      this.$http.post('/productType/findAllName').then((rep)=>{
        if(rep.data.code===200){
          this.productType = rep.data.data;
        }
      })
      this.$http.post('/productBrand/findAllName').then((rep)=>{
        if(rep.data.code===200){
          this.productBrand = rep.data.data;
        }
      })

      let that = this;
      this.$axios.all([
        this.$http.post('/product/findAllByType'),
        this.$http.post('/product/findAllSale')
      ]).then(this.$axios.spread(function(typeResp, productResp){
        if(typeResp.data.code===200){
          that.productTypeInfo = typeResp.data.data;
        }
        if(productResp.data.code===200){
          that.productsTemp = productResp.data.data;
        }

        that.productsInfo = new Map();
        for(let i = 0,len=that.productTypeInfo.length; i < len; i++) {
          let list = [];
          let typeInfo = {};
          typeInfo['typename']=that.productTypeInfo[i]['product_type'];
          typeInfo['urlLeft']=that.productTypeInfo[i]['type_url_left'];
          typeInfo['urlTop']=that.productTypeInfo[i]['type_url_top'];
          for(let j = 0,len=that.productsTemp.length; j < len; j++){
            if(that.productsTemp[j]['productType']===typeInfo['typename']){
              list.push(that.productsTemp[j]);
            }
          }
          that.productsInfo.set(typeInfo,list);
        }

        for(let i=0,len=that.productsTemp.length;i<len;i++){
          if(i>15){
            break;
          }
          that.newProduct.push(that.productsTemp[i]);
        }
        that.$nextTick(() => {
          that.initScrollDimensions();
          that.startAutoScroll();
        })
      })).catch((err)=>{this.$msg.error(err);});
    },
    methods:{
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
        const { min } = this.parsePriceRange(item.priceRange);
        if (min !== null) return min;

        if (item.outPrice && Number(item.outPrice) > 0) return Number(item.outPrice);

        return null;
      },

      // ========== 新品滚动相关方法 ==========

      // 初始化滚动尺寸
      initScrollDimensions() {
        const container = this.$refs.scrollContainer;
        if (!container) return;

        const containerWidth = container.offsetWidth;
        // 计算可见商品数量（根据容器宽度动态调整）
        if (containerWidth >= 1100) {
          this.visibleItems = 5;
        } else if (containerWidth >= 880) {
          this.visibleItems = 4;
        } else if (containerWidth >= 660) {
          this.visibleItems = 3;
        } else {
          this.visibleItems = 2;
        }
        // 计算单个商品宽度（含间距）
        this.itemWidth = containerWidth / this.visibleItems;
      },

      // 向左滚动（显示前面的商品）
      scrollLeft() {
        if (!this.canScrollLeft) return;
        this.scrollOffset = Math.max(0, this.scrollOffset - 1);
      },

      // 向右滚动（显示后面的商品）
      scrollRight() {
        if (!this.canScrollRight) return;
        this.scrollOffset = Math.min(this.maxScrollOffset, this.scrollOffset + 1);
      },

      // 跳转到指定页
      goToPage(pageIndex) {
        const targetOffset = pageIndex * this.visibleItems;
        this.scrollOffset = Math.min(targetOffset, this.maxScrollOffset);
      },

      // 开始自动滚动
      startAutoScroll() {
        this.stopAutoScroll();
        this.autoScrollTimer = setInterval(() => {
          if (this.isAutoScrollPaused) return;

          if (this.canScrollRight) {
            this.scrollRight();
          } else {
            // 滚动到末尾后，平滑回到开头
            this.scrollOffset = 0;
          }
        }, 3000);
      },

      // 停止自动滚动
      stopAutoScroll() {
        if (this.autoScrollTimer) {
          clearInterval(this.autoScrollTimer);
          this.autoScrollTimer = null;
        }
      },

      // 暂停自动滚动（鼠标悬停时）
      pauseAutoScroll() {
        this.isAutoScrollPaused = true;
      },

      // 恢复自动滚动（鼠标离开时）
      resumeAutoScroll() {
        this.isAutoScrollPaused = false;
      },

      handleSelect(key, keyPath) {
        // console.log(key, keyPath);
      },
      handleTypeCommand(command) {
        this.queryProduct(command, 'type');
      },
      handleBrandCommand(command) {
        this.queryProduct(command, 'brand');
      },
      buy(productId){
        if(this.$store.state.user===null){
          this.$notify({
            title: '警告',
            message: '请先登录',
            type: 'warning'
          });
          this.$router.push({path:'/loginForm'});
        }else{
          this.$router.push({path:'/MallPurchase',query:{id:productId}})
        }
      },
      queryProduct(productInfo,by){
        /* by 为 undefined，则代表从搜索框得到的值*/
        if(by===undefined){
          switch (this.select){
            case "1":
              by = "name";
              break;
            case "2":
              by = "type";
              break;
            case "3":
              by = "brand";
              break;
            case "4":
              by = "effect";
              break;
            case "5":
              by = "ingredient";
              break;
          }
        }
        this.$router.push({path:'/MallProduct',query:{keyword:productInfo,by:by}})
      },
    },
    computed: {
      // 计算轨道样式
      trackStyle() {
        const translateX = -this.scrollOffset * this.itemWidth;
        return {
          transform: `translateX(${translateX}px)`,
          transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
        };
      },

      // 最大滚动偏移量
      maxScrollOffset() {
        return Math.max(0, this.newProduct.length - this.visibleItems);
      },

      // 是否可以向左滚动
      canScrollLeft() {
        return this.scrollOffset > 0;
      },

      // 是否可以向右滚动
      canScrollRight() {
        return this.scrollOffset < this.maxScrollOffset;
      },

      // 总页数
      totalPages() {
        return Math.ceil(this.newProduct.length / this.visibleItems);
      },

      // 当前页码
      currentPage() {
        return Math.floor(this.scrollOffset / this.visibleItems);
      }
    },
    mounted() {
      // 监听窗口大小变化，重新计算尺寸
      window.addEventListener('resize', this.initScrollDimensions);
    },
    destroyed() {
      this.stopAutoScroll();
      window.removeEventListener('resize', this.initScrollDimensions);
    },
  }
</script>

<style>
/* ========== 基础容器 - 美妆商城软萌风格 ========== */
.mall-container {
  margin: 0;
  padding: 0;
  min-height: 100%;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  user-select: none;
  height: 85vh;
  overflow-x: hidden;
  overflow-y: scroll;
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

.mall-container::-webkit-scrollbar {
  width: 8px;
}

.mall-container::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #FFB6C1, #FF8FA3);
  border-radius: 4px;
}

.mall-container::-webkit-scrollbar-track {
  background: #FFF5F7;
}

/* ========== 回到顶部 ========== */
.back-top {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3) !important;
  color: #fff !important;
  border-radius: 50% !important;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.4) !important;
  width: 48px !important;
  height: 48px !important;
}

.back-top i {
  font-size: 16px;
}

/* ========== 搜索导航栏 ========== */
.search-nav {
  background: #fff;
  padding: 16px 0;
  box-shadow: 0 4px 16px rgba(255, 182, 193, 0.1);
}

.search-nav-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  padding: 0 24px;
}

.nav-dropdown .dropdown-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  color: #5D4037;
  font-size: 14px;
  cursor: pointer;
  border-radius: 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.nav-dropdown .dropdown-link:hover {
  color: #FF8FA3;
  background: rgba(255, 182, 193, 0.15);
}

.nav-dropdown .dropdown-link i:first-child {
  color: #FF8FA3;
}

.nav-dropdown .dropdown-link i:last-child {
  font-size: 10px;
  margin-left: 4px;
}

/* 搜索框 */
.search-box {
  display: flex;
  align-items: center;
  background: #FFF9FA;
  border-radius: 25px;
  overflow: hidden;
  border: 2px solid #FFE4E9;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  width: 480px;
}

.search-box:focus-within {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 4px rgba(255, 182, 193, 0.2);
}

.search-select {
  padding: 12px 16px;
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
  padding: 12px 16px;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #5D4037;
  outline: none;
}

.search-input::placeholder {
  color: #BCAAA4;
}

.search-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 0 23px 23px 0;
}

.search-btn:hover {
  background: linear-gradient(135deg, #FF8FA3, #FF6F92);
}

/* ========== 轮播图 ========== */
.hero-banner {
  width: 100%;
  margin: 0;
  padding: 0;
}

.hero-banner .el-carousel {
  width: 100%;
}

.banner-link {
  display: block;
  width: 100%;
  height: 100%;
}

.banner-img {
  width: 100%;
  height: 100%;
}

/* ========== 通用区块样式 ========== */
.section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.section-title i {
  font-size: 24px;
  color: #FF8FA3;
}

.section-title h2 {
  font-size: 24px;
  font-weight: 700;
  color: #5D4037;
  margin: 0;
  font-family: "Nunito Sans", "PingFang SC", sans-serif;
}

.title-line {
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #FFB6C1, transparent);
  margin-left: 16px;
  border-radius: 2px;
}

.section-controls {
  display: flex;
  gap: 8px;
}

.control-btn {
  width: 40px;
  height: 40px;
  border: 2px solid #FFE4E9;
  background: #fff;
  border-radius: 50%;
  cursor: pointer;
  color: #FF8FA3;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-btn:hover:not(:disabled) {
  border-color: #FFB6C1;
  background: #FFF5F7;
  color: #FF6F92;
}

.control-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* ========== 新品专区 ========== */
.new-arrivals-content {
  display: flex;
  gap: 20px;
}

.intro-card {
  width: 200px;
  flex-shrink: 0;
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  border-radius: 24px;
  padding: 32px 24px;
  text-align: center;
  color: #fff;
}

.intro-icon {
  font-size: 48px;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 16px;
}

.intro-card h3 {
  font-size: 22px;
  margin: 0 0 8px 0;
  font-family: "Nunito Sans", "PingFang SC", sans-serif;
  font-weight: 700;
}

.intro-card p {
  margin: 0;
  font-size: 14px;
  opacity: 0.9;
}

.intro-slogan {
  margin-top: 24px !important;
  font-size: 12px !important;
  opacity: 0.8 !important;
  letter-spacing: 1px;
}

/* 商品滚动列表 */
.products-scroll {
  overflow: hidden;
  position: relative;
}

.products-track {
  display: flex;
  will-change: transform;
}

.products-track .scroll-item {
  flex-shrink: 0;
  width: calc(20% - 16px);
  margin: 0 8px;
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 16px rgba(255, 182, 193, 0.1);
}

.products-track .scroll-item:hover {
  box-shadow: 0 8px 32px rgba(255, 143, 163, 0.2);
}

/* 滚动指示器 */
.scroll-indicators {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 24px;
}

.indicator-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #FFE4E9;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.indicator-dot:hover {
  background: #FFB6C1;
}

.indicator-dot.active {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  width: 28px;
  border-radius: 5px;
}

/* ========== 商品卡片通用样式 ========== */
.product-card {
  background: #fff;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.product-card:hover {
  box-shadow: 0 8px 32px rgba(255, 143, 163, 0.2);
}

.product-image {
  position: relative;
  height: 180px;
  background: #FFF9FA;
}

.product-image .el-image {
  width: 100%;
  height: 100%;

}

.new-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 12px;
  background: linear-gradient(135deg, #FF8FA3, #FF6F92);
  color: #fff;
  font-size: 12px;
  border-radius: 12px;
  font-weight: 600;
}

.product-info {
  padding: 16px;
}

.product-name {
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
  margin: 0 0 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-desc {
  font-size: 12px;
  color: #A1887F;
  margin: 0 0 12px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  margin: 0;
  color: #FF8FA3;
  font-weight: 700;
}

.price-symbol {
  font-size: 12px;
}

.price-num {
  font-size: 20px;
  font-family: "Nunito Sans", sans-serif;
}

.price-suffix {
  font-size: 12px;
  color: #BCAAA4;
  margin-left: 4px;
}

/* ========== 分类区块 ========== */
.categories-section {
  padding-top: 0;
}

.category-block {
  margin-bottom: 48px;
}

.category-banner {
  border-radius: 20px;
  overflow: hidden;
  margin-bottom: 20px;
  height: 100px;
}

.category-banner .el-image {
  width: 100%;
  height: 100%;
}

.category-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.category-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.category-title i {
  font-size: 20px;
  color: #FF8FA3;
}

.category-title h2 {
  font-size: 20px;
  font-weight: 700;
  color: #5D4037;
  margin: 0;
  font-family: "Nunito Sans", "PingFang SC", sans-serif;
}

.more-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  border-radius: 20px;
  color: #FF8FA3;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.more-btn:hover {
  border-color: #FFB6C1;
  background: #FFF5F7;
  color: #FF6F92;
}

.more-btn i {
  font-size: 12px;
  transition: transform 0.3s ease;
}

.more-btn:hover i {
  transform: translateX(4px);
}

/* 分类内容布局 */
.category-content {
  display: flex;
  gap: 20px;
}

.category-promo {
  width: 220px;
  flex-shrink: 0;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
  height: 580px;
}

.category-promo .el-image {
  width: 100%;
  height: 100%;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.category-promo:hover .el-image {
  transform: scale(1.02);
}

/* 商品网格 */
.products-grid {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.products-grid .product-card {
  box-shadow: 0 4px 16px rgba(255, 182, 193, 0.1);
}

.products-grid .product-image {
  height: 200px;
}

/* 空状态 */
.empty-products {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 20px;
  padding: 80px;
  color: #BCAAA4;
}

.empty-products i {
  font-size: 64px;
  margin-bottom: 16px;
  color: #FFE4E9;
}

.empty-products p {
  margin: 0;
  font-size: 14px;
}

/* ========== 下拉菜单样式 ========== */
.category-dropdown {
  min-width: 120px;
}

.category-dropdown .el-dropdown-item {
  padding: 10px 20px;
  font-size: 14px;
}

.category-dropdown .el-dropdown-item:hover {
  background: rgba(255, 182, 193, 0.15);
  color: #FF8FA3;
}

/* ========== 清除浮动 ========== */
.clearfix:after {
  content: "";
  display: block;
  height: 0;
  clear: both;
  visibility: hidden;
}

.clearfix {
  *zoom: 1;
}
</style>
