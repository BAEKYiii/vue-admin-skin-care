<!--首页埋点：
  1.首页推荐区曝光：section_expose
  2.banner 点击：banner_click
  3.推荐商品点击：product_click
  4.功效入口点击：effect_click
  5.搜索行为：recommend_search
  -->
<template>
  <div class="recommend-container">
    <!-- 回到顶部 -->
    <el-backtop target=".recommend-container" class="back-top">
      <i class="fas fa-chevron-up"></i>
    </el-backtop>

    <!-- 搜索导航栏（复用 MallHome 排版） -->
    <div class="search-nav">
      <div class="search-nav-inner">
        <!-- 左侧下拉：推荐入口 -->
        <div class="nav-dropdown">
          <el-dropdown trigger="hover" @command="handleEntryCommand">
            <span class="dropdown-link">
              <i class="fas fa-magic"></i>
              推荐入口
              <i class="fas fa-chevron-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown" class="category-dropdown">
              <!--          用户没有填写画像时，就显示“肤质评估”，有画像后则显示“我的画像”-->
              <el-dropdown-item command="assess">
                {{ hasProfile ? '我的画像' : '肤质评估' }}
              </el-dropdown-item>
              <el-dropdown-item command="wiki">成分百科</el-dropdown-item>
              <el-dropdown-item command="exclusive">我的专属推荐</el-dropdown-item>
              <!--              <el-dropdown-item command="mall">回到商城</el-dropdown-item>-->
            </el-dropdown-menu>
          </el-dropdown>
        </div>

        <!-- 搜索框：复用 MallHome（只是 placeholder + 搜索类型含义换一下） -->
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
            v-model="queryText"
            @keyup.enter="doSearch(queryText)"
            placeholder="搜索产品 / 功效 / 成分，例如：烟酰胺、修护、神经酰胺..."
            class="search-input"
          >
          <button class="search-btn" @click="doSearch(queryText)">
            <i class="fas fa-search"></i>
          </button>
        </div>

        <!-- 右侧下拉：护肤品品牌 -->
        <div class="nav-dropdown">
          <el-dropdown trigger="hover" @command="handleBrandCommand">
    <span class="dropdown-link">
      <i class="fas fa-star"></i>
      护肤品品牌
      <i class="fas fa-chevron-down"></i>
    </span>
            <el-dropdown-menu slot="dropdown" class="category-dropdown">
              <div class="brand-list">
                <el-dropdown-item
                  v-for="(item,i) in productBrand"
                  :key="i"
                  :command="item"
                >{{item}}</el-dropdown-item>
              </div>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
    </div>

    <!-- 轮播图（复用 MallHome hero-banner） -->
    <!--    <div class="hero-banner">-->
    <!--      &lt;!&ndash; 先用本地占位图（你后面替换成你找的成分科普/百科/评估/逻辑透明化图） &ndash;&gt;-->
    <!--      <el-carousel height="480px" :interval="5000" arrow="hover" v-if="bannerInfo">-->
    <!--        <el-carousel-item v-for="banner in bannerInfo" :key="banner.bannerId">-->
    <!--          <div class="banner-link" @click="handleBannerClick('assess')">-->
    <!--            <el-image :src="banner.bannerUrl" fit="cover" class="banner-img"></el-image>-->
    <!--            <div class="banner-mask">-->
    <!--              <div class="banner-title">肤质评估</div>-->
    <!--              <div class="banner-sub">建立画像，推荐更准</div>-->
    <!--              <div class="banner-cta"><i class="fas fa-arrow-right"></i> 点击进入</div>-->
    <!--            </div>-->
    <!--          </div>-->
    <!--        </el-carousel-item>-->
    <!--      </el-carousel>-->
    <!--      <el-carousel height="480px" :interval="5000" arrow="hover" v-else>-->
    <!--        <el-carousel-item v-for="(image, idx) in carouselImage" :key="idx">-->
    <!--          <el-image :src="image" fit="cover" class="banner-img"></el-image>-->
    <!--        </el-carousel-item>-->
    <!--      </el-carousel>-->

    <!--    </div>-->
    <!-- 轮播图（复用 MallHome hero-banner） -->
    <div class="hero-banner" @mouseenter="pauseBanner" @mouseleave="playBanner">
      <el-carousel
        ref="bannerCarousel"
        height="480px"
        :interval="5000"
        arrow="hover"
        v-if="bannerInfo && bannerInfo.length"
        @change="onBannerChange"
      >
        <el-carousel-item v-for="(banner, idx) in bannerInfo" :key="banner.bannerId || idx">
          <div class="banner-link" @click="handleBannerClick(getBannerAction(idx))">
            <el-image :src="banner.bannerUrl" fit="cover" class="banner-img"></el-image>

            <!-- 关键：覆盖层（整张图） -->
            <div class="banner-overlay">
              <!-- 文案面板：第一张左，第二张右，第三张 -->
              <div
                class="banner-panel"
                :class="[
              `panel-${getBannerAction(idx)}`,
              getBannerSide(idx) === 'right' ? 'panel-right' : 'panel-left',
              activeBannerIndex === idx ? 'is-active' : ''
            ]"
              >
                <!-- 顶部小标签 -->
                <div class="panel-kicker">
                  <span class="kicker-dot"></span>
                  <span class="kicker-text">{{ getBannerKicker(idx) }}</span>
                </div>

                <div class="panel-en">{{ getBannerEn(idx) }}</div>
                <div class="panel-deco" :class="`deco-${getBannerAction(idx)}`"></div>


                <!-- 英文水印（超大透明字） -->
                <div class="panel-watermark">{{ getBannerWatermark(idx) }}</div>

                <!-- 主标题：不同字体风格 -->
                <div class="panel-title" :class="`title-${getBannerAction(idx)}`">
                  {{ getBannerTitle(idx) }}
                </div>

                <!-- 副标题 -->
                <div class="panel-sub">
                  {{ getBannerSub(idx) }}
                </div>

                <!-- 卖点 chips（可选但很加分） -->
                <div class="panel-chips">
              <span class="chip" v-for="(c, i) in getBannerChips(idx)" :key="i">
                {{ c }}
              </span>
                </div>

                <!-- CTA -->
                <div class="panel-cta">
              <span class="cta-btn">
                <i class="fas fa-arrow-right"></i>
                {{ getBannerCta(idx) }}
              </span>
                  <span class="cta-hint">· 点击进入</span>
                </div>
              </div>

              <!-- 轻微底部渐变，保证图上文字清晰 -->
              <div class="banner-bottom-mask"></div>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>

      <!-- 兜底：没有 bannerInfo 就走你原来的本地占位 -->
      <el-carousel ref="bannerCarousel" height="480px" :interval="5000" arrow="hover" v-else>
        <el-carousel-item v-for="(image, idx) in carouselImage" :key="idx">
          <el-image :src="image" fit="cover" class="banner-img"></el-image>
        </el-carousel-item>
      </el-carousel>
    </div>


    <!-- 新品专区（商城复用） -->
    <section class="section new-arrivals">
      <div class="section-header">
        <div class="section-title">
          <i class="fas fa-heart"></i>
          <h2>新品上架</h2>
        </div>

        <div class="section-controls">
          <button class="control-btn" :disabled="!canScrollLeft" @click="scrollLeft">
            <i class="fas fa-chevron-left"></i>
          </button>
          <button class="control-btn" :disabled="!canScrollRight" @click="scrollRight">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>

      <div
        class="products-scroll"
        ref="scrollContainer"
        @mouseenter="pauseAutoScroll"
        @mouseleave="resumeAutoScroll"
      >
        <div class="products-track" :style="trackStyle">
          <div
            v-for="item in newProduct"
            :key="item.productId"
            class="product-card scroll-item"
            @click="toDetail(item.productId, 'new', item)"
          >
            <div class="product-image">
              <el-image :src="item.productUrl" fit="cover"></el-image>
              <span class="new-badge">NEW</span>
            </div>

            <div class="product-info">
              <h4 class="product-name">{{item.productName}}</h4>
              <p class="product-desc">
                {{ item.productDescribe || item.product_describe  }}
              </p>
              <p class="product-price">
                ¥{{ displayMinPrice(item) !== null ? displayMinPrice(item) : '待询' }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>


    <!-- 横向滚动专区（复用 MallHome 的新品滚动结构） -->
    <section class="section new-arrivals">
      <div class="section-header">
        <div class="section-title">
          <i class="fas fa-shield-alt"></i>
          <h2>低致敏精选</h2>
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

      <!--      <div class="section-subline">-->
      <!--        <i class="fas fa-info-circle"></i>-->
      <!--        <span v-if="isLogin">-->
      <!--          {{ hasProfile ? "已识别画像：后续将切换为个性化推荐（下一阶段接入）" : "首次使用建议先完成肤质评估，当前展示低致敏冷启动推荐" }}-->
      <!--        </span>-->
      <!--        <span v-else>未登录：展示冷启动推荐（低致敏优先）</span>-->
      <!--      </div>-->

      <!-- 滚动列表 -->
      <div
        class="products-scroll"
        ref="scrollContainer"
        @mouseenter="pauseAutoScroll"
        @mouseleave="resumeAutoScroll"
        v-loading="loadingSafe"
      >
        <div class="products-track" :style="trackStyle">
          <div
            v-for="(product, index) in safeProducts"
            :key="index"
            class="product-card scroll-item"
            @click="toDetail(product.productId, 'safe', product)"
          >
            <div class="product-image">
              <el-image :src="product.productUrl" fit="cover"></el-image>
              <span class="new-badge">SAFE</span>
            </div>
            <div class="product-info">
              <h4 class="product-name">{{ product.productName }}</h4>
              <p class="product-desc">
                {{ (product.ingredientsText ? shortText(product.ingredientsText) : '暂无描述') }}
              </p>
              <p class="product-desc">低致敏优先推荐</p>
              <p class="product-price">
                <span class="price-symbol">¥</span>
                <span class="price-num">
                  {{ displayMinPrice(product) !== null ? displayMinPrice(product) : "待询" }}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div v-if="!loadingSafe && safeProducts.length === 0" class="empty-products">
          <i class="fas fa-box-open"></i>
          <p>暂无低致敏推荐数据</p>
        </div>
      </div>

      <div class="scroll-indicators" v-if="totalPages > 1">
        <span
          v-for="i in totalPages"
          :key="i"
          :class="['indicator-dot', { active: currentPage === i - 1 }]"
          @click="goToPage(i - 1)"
        ></span>
      </div>
    </section>

    <!-- 分区推荐（复用 MallHome 分类展示结构：标题 + 查看更多 + 网格） -->
    <section class="section categories-section">
      <!-- 分区1：热销榜单（网格） -->
      <div class="category-block">
        <div class="category-header">
          <div class="category-title">
            <i class="fas fa-fire"></i>
            <h2>热门榜单</h2>
          </div>
          <button class="more-btn" @click="goHotList">
            查看更多
            <i class="fas fa-arrow-right"></i>
          </button>
        </div>

        <div class="products-grid" v-loading="loadingHot" v-if="hotProducts.length !== 0">
          <div class="product-card" v-for="(product,index) in hotProducts.slice(0, 8)" :key="index" @click="toDetail(product.productId, 'hot', product)">
            <div class="product-image">
              <el-image :src="product.productUrl" fit="cover" lazy scroll-container=".recommend-container"></el-image>
              <span class="new-badge">HOT</span>
            </div>
            <div class="product-info">
              <h4 class="product-name">{{ product.productName }}</h4>
              <p class="product-desc">
                {{ product.productDescribe }}
              </p>
              <p class="product-desc">大家都喜欢</p>
              <p class="product-price">
                <span class="price-symbol">¥</span>
                <span class="price-num">{{ displayMinPrice(product) !== null ? displayMinPrice(product) : "待询" }}</span>
              </p>
            </div>
          </div>
        </div>

        <div class="empty-products" v-else>
          <i class="fas fa-box-open"></i>
          <p>暂无热销推荐数据</p>
        </div>
      </div>

      <!-- 分区2：功效分区入口（先做“入口卡片”，你后面接真实接口再替换列表） -->
      <div class="category-block">
        <div class="category-header">
          <div class="category-title">
            <i class="fas fa-sparkles"></i>
            <h2>按功效发现</h2>
          </div>
          <button class="more-btn" @click="goEffectExplore">
            去筛选
            <i class="fas fa-arrow-right"></i>
          </button>
        </div>

        <div class="effects-grid">
          <div class="effect-card" @click="goEffect('修护屏障')">
            <div class="effect-icon"><i class="fas fa-band-aid"></i></div>
            <div class="effect-title">修护屏障</div>
            <div class="effect-sub">神经酰胺/角鲨烷/多肽</div>
          </div>

          <div class="effect-card" @click="goEffect('补水保湿')">
            <div class="effect-icon"><i class="fas fa-tint"></i></div>
            <div class="effect-title">补水保湿</div>
            <div class="effect-sub">透明质酸/甘油/泛醇</div>
          </div>

          <div class="effect-card" @click="goEffect('美白提亮')">
            <div class="effect-icon"><i class="fas fa-moon"></i></div>
            <div class="effect-title">美白提亮</div>
            <div class="effect-sub">烟酰胺/VC衍生物</div>
          </div>

          <div class="effect-card" @click="goEffect('清洁祛痘')">
            <div class="effect-icon"><i class="fas fa-leaf"></i></div>
            <div class="effect-title">清洁祛痘</div>
            <div class="effect-sub">水杨酸/茶树/壬二酸</div>
          </div>
        </div>
      </div>
    </section>

    <!-- 底部（复用 MallHome） -->
    <MallFooter></MallFooter>

    <!-- 智能客服（复用 MallHome） -->
    <AiCustomerService></AiCustomerService>
  </div>
</template>

<script>
import MallFooter from "../mall/MallFooter";
import AiCustomerService from "../mall/AiCustomerService";
import { trackRecommendEvent } from "../util/recommend-track";

export default {
  name: "RecommendHome",
  components: { MallFooter, AiCustomerService },
  data() {
    return {
      bannerInfo: null,
      carouselImage: [],
      intUid: 0,
      profileUid: "",

      // 搜索
      select: "1",
      queryText: "",

      // banner活动状态
      activeBannerIndex: 0,

      // 登录/画像状态
      isLogin: false,
      hasProfile: false,
      userId: null,

      // 冷启动数据
      loadingHot: false,
      loadingSafe: false,
      hotProducts: [],
      safeProducts: [],

      // 新品上新
      newProduct: [],
      productsTemp: null,

      // 护肤品品牌
      productBrand: [],

      // 横向滚动
      scrollOffset: 0,
      itemWidth: 220,
      visibleItems: 5,
      autoScrollTimer: null,
      isAutoScrollPaused: false,
    };
  },
  created() {
    this.initUserState();

    // 轮播图：先加载 banner
    this.loadBanner();
    this.loadBrand();
    // 新品上新 最近收录
    this.loadNewProducts();

    this.loadHomeData();
  },
  activated() {
    // 👇 从肤质评估返回时，重新检查画像状态
    this.initUserState();
    this.loadHomeData();
  },
  mounted() {
    window.addEventListener("resize", this.initScrollDimensions);
  },
  destroyed() {
    this.stopAutoScroll();
    window.removeEventListener("resize", this.initScrollDimensions);
  },
  computed: {
    trackStyle() {
      const translateX = -this.scrollOffset * this.itemWidth;
      return { transform: `translateX(${translateX}px)`, transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)" };
    },
    maxScrollOffset() {
      return Math.max(0, this.safeProducts.length - this.visibleItems);
    },
    canScrollLeft() {
      return this.scrollOffset > 0;
    },
    canScrollRight() {
      return this.scrollOffset < this.maxScrollOffset;
    },
    totalPages() {
      return Math.ceil(this.safeProducts.length / this.visibleItems);
    },
    currentPage() {
      return Math.floor(this.scrollOffset / this.visibleItems);
    },
  },
  methods: {
    pickUidForIntApi() {
      const user = this.$store && this.$store.state ? this.$store.state.user : null;
      if (!user) return 0;

      // ✅ 后端 cold 接口要 Integer：优先用 userId / id / user_id
      const v = user.userId || user.id || user.user_id;

      // 兜底：如果是字符串数字，也转成 number
      const n = Number(v);
      return Number.isFinite(n) ? n : 0;
    },

    pickUidForProfileApi() {
      const user = this.$store && this.$store.state ? this.$store.state.user : null;
      if (!user) return "";

      // ✅ 画像接口最终统一用数字ID（避免邮箱导致后端 Integer 转换失败）
      const v = user.userId || user.id || user.user_id;
      const n = Number(v);
      return Number.isFinite(n) ? String(n) : "";
    },

    // ========= 推荐埋点公共方法 =========
    async trackEvent(payload) {
      await trackRecommendEvent(this, payload);
    },

    // banner相关方法
    pauseBanner() {
      const c = this.$refs.bannerCarousel;
      // Element UI Carousel 有 pause/play
      if (c && typeof c.pause === "function") c.pause();
    },
    playBanner() {
      const c = this.$refs.bannerCarousel;
      if (c && typeof c.play === "function") c.play();
    },

    onBannerChange(newIndex) {
      this.activeBannerIndex = newIndex;
    },

// 约定：第1张 assess，第2张 wiki，第3张 exclusive
    getBannerAction(idx) {
      if (idx === 1) return "wiki";
      if (idx === 2) return "exclusive";
      return "assess";
    },

    getBannerSide(idx) {
      if (idx === 1) return "right"; // 成分百科
      return "left";                // 肤质评估 + 我的专属推荐
    },

    getBannerWatermark(idx) {
      const a = this.getBannerAction(idx);
      if (a === "assess") return "ASSESS";
      if (a === "wiki") return "INGREDIENTS";
      return "EXCLUSIVE";
    },

    getBannerKicker(idx) {
      const a = this.getBannerAction(idx);
      if (a === "assess") return this.hasProfile ? "我的画像" : "肤质评估";
      if (a === "wiki") return "成分百科";
      return "登录后入口";
    },

    getBannerTitle(idx) {
      const a = this.getBannerAction(idx);
      if (a === "assess") return this.hasProfile ? "我的画像" : "肤质评估";
      if (a === "wiki") return "成分百科";
      return "我的专属推荐";
    },

    getBannerEn(idx) {
      const a = this.getBannerAction(idx);
      if (a === "assess") return "SKIN CHECK";
      if (a === "wiki") return "INGREDIENT GUIDE";
      return "FOR YOU";
    },

    getBannerSub(idx) {
      const a = this.getBannerAction(idx);
      if (a === "assess") {
        return this.hasProfile
          ? "你的肤质画像已建立，支持随时调整偏好与关注点"
          : "3 分钟完成评估，生成肤质画像，让推荐更贴合你";
      }
      if (a === "wiki") return "查成分、看功效、避雷点，搭配建议一眼懂";
      return "登录后基于画像与偏好生成专属推荐，减少无效选择";
    },

    getBannerChips(idx) {
      const a = this.getBannerAction(idx);
      if (a === "assess") return ["油/干/敏判断", "需求优先级", "可随时修改"];
      if (a === "wiki") return ["功效说明", "适用肤质", "搭配建议"];
      return ["更贴合偏好", "更少噪音", "更快找到"];
    },

    getBannerCta(idx) {
      const a = this.getBannerAction(idx);
      if (a === "assess") return this.hasProfile ? "查看/修改画像" : "开始评估";
      if (a === "wiki") return "去查成分";
      return "进入专属推荐";
    },


    async loadBrand() {
      try {
        const rep = await this.$http.post("/productBrand/findAllName");
        if (rep.data && rep.data.code === 200) {
          this.productBrand = rep.data.data || [];
        }
      } catch (e) {
        this.productBrand = [];
      }
    },

    handleBrandCommand(brand) {
      // 护肤品品牌 -> 通用列表页
      this.$router.push({ path: "/MallProduct", query: { mode: "brand", keyword: brand } });
    },


    shortText(text) {
      if (!text) return "";
      return text.length > 40 ? text.slice(0, 40) + "..." : text;
    },
    // ========== 加载新品（复用商城逻辑）==========
    async loadNewProducts() {
      try {
        const rep = await this.$http.post("/product/findAllSale");

        if (rep.data && rep.data.code === 200) {
          this.productsTemp = rep.data.data || [];
          // 只打印第1条，直接看价格相关字段到底是什么
          const p0 = this.productsTemp[0] || {};

          // 取前16个 + 价格字段归一化
          this.newProduct = this.productsTemp.slice(0, 16).map(p => {
            // 统一字段：只认 priceRange / outPrice / inPrice
            const item = { ...p };
            item.priceRange = item.priceRange != null ? String(item.priceRange) : item.priceRange;
            return item;
          });

          this.$nextTick(() => {
            this.initScrollDimensions();
            this.startAutoScroll();
          });
        }
      } catch (e) {
        console.error("新品加载失败", e);
      }
    },
    async loadBanner() {
      try {
        const rep = await this.$http.post("/banner/findAll");
        if (rep.data.code === 200) {
          this.bannerInfo = rep.data.data;

          // MallHome 里对 productUrl 做过截取（带 # 的 hash 路由）
          for (let i = 0; i < this.bannerInfo.length; i++) {
            const url = this.bannerInfo[i].productUrl;
            this.bannerInfo[i].productUrl = url.substring(url.indexOf("#") + 1);
          }
        }
      } catch (e) {
        this.bannerInfo = null;
      }
    },
    initUserState() {
      const user = this.$store.state.user;
      this.isLogin = !!user;

      // ✅ 注意：首页冷启动用 intUid；画像/专属推荐判断用 profileUid
      this.intUid = this.pickUidForIntApi();
      this.profileUid = this.pickUidForProfileApi();
    },


    async loadHomeData() {
      // 未登录：冷启动 userId=0
      if (!this.isLogin) {
        await this.loadColdStart(0);

        // ========= 推荐首页曝光埋点（未登录也记录） =========
        await this.trackEvent({
          eventType: "section_expose",
          pageName: "RecommendHome",
          sourceSection: "recommend_home"
        });

        return;
      }

      // 登录：先判断画像（用 profileUid）
      try {
        const rep = await this.$http.get(`/api/recommend/profile/exists`, {
          params: { userId: Number(this.profileUid) }
        });

        // ✅ CommonResult: { code, msg, data }
        const ok = rep && rep.data ? rep.data.data : false;
        this.hasProfile = ok === true || ok === 1 || ok === "true";
      } catch (e) {
        this.hasProfile = false;
      }

      // ✅ 冷启动：必须传 Integer（用 intUid）
      await this.loadColdStart(this.intUid);

      // ========= 推荐首页曝光埋点 =========
      await this.trackEvent({
        eventType: "section_expose",
        pageName: "RecommendHome",
        sourceSection: "recommend_home",
        extra: {
          isLogin: this.isLogin,
          hasProfile: this.hasProfile
        }
      });

      this.$nextTick(() => {
        this.initScrollDimensions();
        this.startAutoScroll();
      });
    },

    async loadColdStart(uid) {
      this.loadingHot = true;
      this.loadingSafe = true;
      try {
        const res = await this.$http.get(`/api/recommend/home/cold`, { params: { userId: uid } });
        const data = res.data.data || {};
        this.hotProducts = data.hotProducts || [];
        this.safeProducts = data.safeProducts || [];

        this.$nextTick(() => {
          this.initScrollDimensions();
          this.startAutoScroll();
        });
      } catch (e) {
        this.hotProducts = [];
        this.safeProducts = [];
        this.$message.error("冷启动数据加载失败");
      } finally {
        this.loadingHot = false;
        this.loadingSafe = false;
      }
    },

    // ========= 轮播图动作 =========
    async handleBannerClick(action) {
      // ========= banner点击埋点 =========
      await this.trackEvent({
        eventType: "banner_click",
        pageName: "RecommendHome",
        sourceSection: action
      });

      if (action === "assess") {
        if (!this.isLogin) return this.$router.push({ path: "/loginForm" });
        // 有画像：标题显示“我的画像”，点击进入修改入口（仍用 RecommendAssess 承担修改功能）
        // 没画像：进入评估
        return this.$router.push({ path: "/RecommendAssess" });
      }
      if (action === "wiki") return this.$router.push({ path: "/IngredientLibrary" });

      // 你的第三张：我的专属推荐（登录后入口）
      if (action === "exclusive") {
        if (!this.isLogin) return this.$router.push({ path: "/loginForm" });
        // ✅ 有画像 -> 去专属推荐；无画像 -> 去评估
        return this.$router.push({ path: this.hasProfile ? "/PersonalReco" : "/RecommendAssess" });
      }
    },

    // ========= 顶部下拉 =========
    handleEntryCommand(cmd) {
      if (cmd === "assess") {
        if (!this.isLogin) return this.$router.push({ path: "/loginForm" });
        // 你目前没有独立“画像详情页”，就统一进评估页（可填写/可修改）
        return this.$router.push({ path: "/RecommendAssess" });
      }
      if (cmd === "wiki") return this.$router.push({ path: "/IngredientLibrary" });
      if (cmd === "mall") return this.$router.push({ path: "/MallHome" });
      if (cmd === "exclusive") {
        if (!this.isLogin) return this.$router.push({ path: "/loginForm" });
        return this.$router.push({ path: this.hasProfile ? "/PersonalReco" : "/RecommendAssess" });
      }
    },

    handleProfileCommand(cmd) {
      if (cmd === "assess") {
        if (!this.isLogin) return this.$router.push({ path: "/loginForm" });
        return this.$router.push({ path: "/RecommendAssess" });
      }
      if (cmd === "login") return this.$router.push({ path: "/loginForm" });
    },

    // ========= 搜索（先复用 MallProduct，你后面再做 RecommendSearch 也行） =========
    async doSearch(text) {
      const keyword = (text || "").trim();
      if (!keyword) return this.$message.warning("请输入关键词");

      let by = "name";
      switch (this.select) {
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
        default:
          by = "name";
      }

      // ========= 推荐搜索埋点 =========
      await this.trackEvent({
        eventType: "recommend_search",
        pageName: "RecommendHome",
        sourceSection: "recommend_search",
        keyword,
        extra: { by }
      });

      this.$router.push({
        path: "/MallProduct",
        query: { keyword, by }
      });
    },

    // ========= 商品详情：先复用 MallPurchase =========
    async toDetail(productId, section = "", product = {}) {
      // ========= 推荐商品点击埋点 =========
      await this.trackEvent({
        eventType: "product_click",
        pageName: "RecommendHome",
        sourceSection: "recommend_" + section,
        productId,
        productName: product.productName || "",
        extra: {}
      });

      this.$router.push({
        path: "/MallPurchase",
        query: {
          id: productId,
          fromRecommend: 1,
          sourceSection: "recommend_" + section
        }
      });
    },

    goHotList() {
      // 暂时复用 MallProduct 或未来做 HotRankPage
      // 热门榜单查看更多 -> 通用列表页（按喜爱数降序）
      this.$router.push({ path: "/RecommendList", query: { mode: "hot", page: 0, size: 12 } });
    },
    goEffectExplore() {
      this.$router.push({ path: "/RecommendAssess" }); // 先用评估页当“筛选入口”
    },
    async goEffect(effectName) {
      // ========= 功效入口点击埋点 =========
      await this.trackEvent({
        eventType: "effect_click",
        pageName: "RecommendHome",
        sourceSection: "recommend_effect",
        effectName
      });

      // 未来：跳 RecommendResult(effect=xxx)
      // 按功效发现 -> 通用列表页
      this.$router.push({ path: "/RecommendList", query: { mode: "effect", keyword: effectName } });
    },

    // ========= 价格（你之前已经写过的逻辑，我保留） =========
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
      if (min !== null) {
        return min;
      }

      const outP = item.outPrice != null ? Number(item.outPrice) : null;
      if (outP != null && isFinite(outP) && outP > 0) {
        return outP;
      }
      const inP = item.inPrice != null ? Number(item.inPrice) : null;
      if (inP != null && isFinite(inP) && inP > 0) {
        return inP;
      }
      return null;
    }
    ,

    // ========= 横向滚动（完全复用 MallHome） =========
    initScrollDimensions() {
      const container = this.$refs.scrollContainer;
      if (!container) return;
      const containerWidth = container.offsetWidth;

      if (containerWidth >= 1100) this.visibleItems = 5;
      else if (containerWidth >= 880) this.visibleItems = 4;
      else if (containerWidth >= 660) this.visibleItems = 3;
      else this.visibleItems = 2;

      this.itemWidth = containerWidth / this.visibleItems;
    },
    scrollLeft() {
      if (!this.canScrollLeft) return;
      this.scrollOffset = Math.max(0, this.scrollOffset - 1);
    },
    scrollRight() {
      if (!this.canScrollRight) return;
      this.scrollOffset = Math.min(this.maxScrollOffset, this.scrollOffset + 1);
    },
    goToPage(pageIndex) {
      const targetOffset = pageIndex * this.visibleItems;
      this.scrollOffset = Math.min(targetOffset, this.maxScrollOffset);
    },
    startAutoScroll() {
      this.stopAutoScroll();
      this.autoScrollTimer = setInterval(() => {
        if (this.isAutoScrollPaused) return;
        if (this.canScrollRight) this.scrollRight();
        else this.scrollOffset = 0;
      }, 3000);
    },
    stopAutoScroll() {
      if (this.autoScrollTimer) {
        clearInterval(this.autoScrollTimer);
        this.autoScrollTimer = null;
      }
    },
    pauseAutoScroll() {
      this.isAutoScrollPaused = true;
    },
    resumeAutoScroll() {
      this.isAutoScrollPaused = false;
    },
  },
};
</script>

<style>
/* ========== 完全复用 MallHome 的软萌风格（类名换成 recommend-container） ========== */
.recommend-container {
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

.recommend-container::-webkit-scrollbar { width: 8px; }
.recommend-container::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #FFB6C1, #FF8FA3);
  border-radius: 4px;
}
.recommend-container::-webkit-scrollbar-track { background: #FFF5F7; }

/* backtop */
.back-top {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3) !important;
  color: #fff !important;
  border-radius: 50% !important;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.4) !important;
  width: 48px !important;
  height: 48px !important;
}
.back-top i { font-size: 16px; }

/* search-nav */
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
.nav-dropdown .dropdown-link i:first-child { color: #FF8FA3; }
.nav-dropdown .dropdown-link i:last-child { font-size: 10px; margin-left: 4px; }

.search-box {
  display: flex;
  align-items: center;
  background: #FFF9FA;
  border-radius: 25px;
  overflow: hidden;
  border: 2px solid #FFE4E9;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  width: 560px;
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
.search-input::placeholder { color: #BCAAA4; }
.search-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 0 23px 23px 0;
}
.search-btn:hover { background: linear-gradient(135deg, #FF8FA3, #FF6F92); }

/* hero banner */
.hero-banner { width: 100%; margin: 0; padding: 0; }
.hero-banner .el-carousel { width: 100%; }
.banner-link { display: block; width: 100%; height: 100%; position: relative; cursor: pointer; }
.banner-img { width: 100%; height: 100%; }

/* banner text overlay */
.banner-mask{
  position:absolute; left:0; right:0; bottom:0;
  padding: 26px 34px;
  background: linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,250,245,0.92) 70%, rgba(255,245,235,0.98) 100%);
}
.banner-title{
  font-size: 28px;
  font-weight: 800;
  color: #5D4037;
  letter-spacing: 1px;
}
.banner-sub{
  margin-top: 8px;
  font-size: 14px;
  color: #A1887F;
  font-weight: 600;
}
.banner-cta{
  margin-top: 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 18px;
  background: #fff;
  border: 2px solid #FFE4E9;
  color: #FF8FA3;
  font-weight: 800;
}

/* sections */
.section { max-width: 1200px; margin: 0 auto; padding: 32px 24px; }
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
.section-title { display: flex; align-items: center; gap: 12px; }
.section-title i { font-size: 24px; color: #FF8FA3; }
.section-title h2 { font-size: 24px; font-weight: 700; color: #5D4037; margin: 0; }

.section-subline{
  margin: -6px 0 18px 0;
  padding: 10px 14px;
  border-radius: 16px;
  border: 2px solid #FFE4E9;
  background: #FFF9FA;
  color: #A1887F;
  font-size: 12px;
  display: flex;
  gap: 8px;
  align-items: center;
}
.section-subline i{ color:#FF8FA3; }

.section-controls { display: flex; gap: 8px; }
.control-btn {
  width: 40px; height: 40px;
  border: 2px solid #FFE4E9;
  background: #fff;
  border-radius: 50%;
  cursor: pointer;
  color: #FF8FA3;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex; align-items: center; justify-content: center;
}
.control-btn:hover:not(:disabled) {
  border-color: #FFB6C1;
  background: #FFF5F7;
  color: #FF6F92;
}
.control-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* scroll list */
.products-scroll { overflow: hidden; position: relative; }
.products-track { display: flex; will-change: transform; }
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
.products-track .scroll-item:hover { box-shadow: 0 8px 32px rgba(255, 143, 163, 0.2); }

/* indicators */
.scroll-indicators { display: flex; justify-content: center; gap: 10px; margin-top: 24px; }
.indicator-dot {
  width: 10px; height: 10px;
  border-radius: 50%;
  background: #FFE4E9;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.indicator-dot:hover { background: #FFB6C1; }
.indicator-dot.active {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  width: 28px;
  border-radius: 5px;
}

/* product card */
.product-card { background: #fff; border-radius: 20px; overflow: hidden; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
.product-card:hover { box-shadow: 0 8px 32px rgba(255, 143, 163, 0.2); }

.product-image { position: relative; height: 180px; background: #FFF9FA; }
.product-image .el-image { width: 100%; height: 100%; }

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
.product-info { padding: 16px; }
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
.product-price { margin: 0; color: #FF8FA3; font-weight: 700; display:flex; align-items: baseline; gap:2px; }
.price-symbol { font-size: 12px; }
.price-num { font-size: 20px; font-family: "Nunito Sans", sans-serif; }

/* category blocks */
.categories-section { padding-top: 0; }
.category-block { margin-bottom: 48px; }
.category-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.category-title { display: flex; align-items: center; gap: 10px; }
.category-title i { font-size: 20px; color: #FF8FA3; }
.category-title h2 { font-size: 20px; font-weight: 700; color: #5D4037; margin: 0; }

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
.more-btn:hover { border-color: #FFB6C1; background: #FFF5F7; color: #FF6F92; }
.more-btn i { font-size: 12px; transition: transform 0.3s ease; }
.more-btn:hover i { transform: translateX(4px); }

/* grid */
.products-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.products-grid .product-card { box-shadow: 0 4px 16px rgba(255, 182, 193, 0.1); }
.products-grid .product-image { height: 200px; }

/* empty */
.empty-products {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 20px;
  padding: 80px;
  color: #BCAAA4;
}
.empty-products i { font-size: 64px; margin-bottom: 16px; color: #FFE4E9; }
.empty-products p { margin: 0; font-size: 14px; }

/* dropdown */
.category-dropdown { min-width: 160px; }
.category-dropdown .el-dropdown-item { padding: 10px 20px; font-size: 14px; }
.category-dropdown .el-dropdown-item:hover { background: rgba(255, 182, 193, 0.15); color: #FF8FA3; }

/* 设置品牌下拉列表的高度并启用滚动 */
.brand-list {
  width: 230px;
  max-height: 330px; /* 根据需要调整 */
  overflow-y: auto;
}

/* effect grid (轻量入口卡) */
.effects-grid{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.effect-card{
  background: #fff;
  border-radius: 20px;
  border: 2px solid #FFE4E9;
  padding: 18px 16px;
  cursor: pointer;
  transition: all .25s ease;
  box-shadow: 0 4px 16px rgba(255, 182, 193, 0.08);
}
.effect-card:hover{
  box-shadow: 0 10px 28px rgba(255, 143, 163, 0.16);
  transform: translateY(-5px);
}
.effect-icon{
  width: 44px; height: 44px;
  border-radius: 16px;
  display:flex; align-items:center; justify-content:center;
  background: linear-gradient(135deg, #FFE4E9, #FFF5F7);
  color:#FF8FA3;
  margin-bottom: -40px;
}
.effect-title{
  font-weight: 800;
  color: #5D4037;
  font-size: 14px;
  margin-left: 40px;
}
.effect-sub{
  margin-top: 6px;
  font-size: 12px;
  color:#A1887F;
  margin-left: 40px;
}

@media (max-width: 1000px) {
  .search-box { width: 420px; }
  .products-grid { grid-template-columns: repeat(2, 1fr); }
  .effects-grid{ grid-template-columns: repeat(2, 1fr); }
}

/* ===== Banner Panel：位置 + 高级装饰 ===== */
.banner-overlay{
  position:absolute;
  inset:0;
  pointer-events:none;
}

/* 改成绝对定位，方便你精准挪位置（比 margin-left 好用） */
/* ===== 更贴插画的轻玻璃卡片 ===== */
.banner-panel{
  z-index: 999;
  position:absolute;
  top: 120px;
  left: 200px;
  width: 520px;
  max-width: 54%;
  padding: 26px 26px 22px 26px;
  border-radius: 22px;

  /* 更轻：边线更细、底色更白、更通透 */
  border: 1.5px solid rgba(255, 200, 210, 0.05);
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(6px);

  /* 阴影更软：贴你系统 */
  box-shadow: 0 18px 40px rgba(255, 143, 163, 0.12);

  opacity: 0;
  transform: translateY(10px);
  transition: all .55s cubic-bezier(0.2, 0.9, 0.2, 1);
}
.banner-panel.is-active{
  opacity: 1;
  transform: translateY(0);
}

/* 右侧卡片（成分百科） */
.banner-panel.panel-wiki{
  left:auto;
  right: 200px;
}

/* 第三张你如果也想换位置，可以单独调 */
.banner-panel.panel-exclusive{
  left: 200px;
  top: 120px;
}

/* 顶部 kicker 更精致 */
.panel-kicker{
  display:flex;
  align-items:center;
  gap:10px;
  color:#A1887F;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .8px;
  text-transform: uppercase;
}
.kicker-dot{
  width: 10px; height: 10px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  box-shadow: 0 6px 16px rgba(255, 143, 163, 0.35);
}

/* ===== 艺术体标题（关键） ===== */
/* 英文用艺术体栈；中文优先“行楷/隶书/手写”系统字体，有就用，没有就回退 */
.panel-title{
  margin-top: 10px;
  font-size: 38px;
  line-height: 1.1;
  font-weight: 200;
  color:#5D4037;
  letter-spacing: .6px;
  font-family: 'MyCustomFont', "Snell Roundhand", "Zapfino", sans-serif;
}
.panel-en{
  margin-top: 6px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.6px;
  color: rgba(161,136,127,.8);
  font-family: "Nunito Sans","PingFang SC","Microsoft YaHei",sans-serif;
}

@font-face {
  font-family: 'MyCustomFont';
  src: url('../../assets/font/font3.ttf') format('truetype');
}

.title-assess{
  font-family: 'MyCustomFont', "Snell Roundhand", "Zapfino", sans-serif;
}
.title-wiki{ letter-spacing: 1px; }  /* 成分百科稍微拉开点更“理性” */


/* 副标题更像“品牌文案” */
.panel-sub{
  margin-top: 10px;
  color:#7B5A51;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.75;
  max-width: 94%;
}

/* ===== 超大英文水印：高级感核心 ===== */
.panel-watermark{
  position:absolute;
  top: 12px;
  right: 18px;
  font-size: 42px;
  font-weight: 900;
  letter-spacing: 2px;
  color: rgba(255, 143, 163, 0.16); /* 关键：极淡 */
  font-family: "Nunito Sans","PingFang SC","Microsoft YaHei",sans-serif;
  user-select:none;
  pointer-events:none;
}


/* ===== 细线装饰 + 点阵（填充留白但不吵） ===== */
.banner-panel::before{
  content:"";
  position:absolute;
  left: 14px;
  top: 18px;
  bottom: 18px;
  width: 3px;
  border-radius: 6px;
  background: linear-gradient(180deg, rgba(255,182,193,0.9), rgba(255,143,163,0.4));
}
.banner-panel::after{
  content:"";
  position:absolute;
  right: 18px;
  bottom: 18px;
  width: 120px;
  height: 70px;
  background:
    radial-gradient(circle at 10px 10px, rgba(255,143,163,0.22) 2px, transparent 3px) 0 0/14px 14px;
  opacity: .7;
  border-radius: 14px;
  pointer-events:none;
}

/* ===== chips 更高级（圆角胶囊+细边） ===== */
.panel-chips{
  margin-top: 14px;
  display:flex;
  flex-wrap: wrap;
  gap: 10px;
}
.chip{
  padding: 7px 12px;
  border-radius: 999px;
  border: 2px solid rgba(255, 228, 233, 0.95);
  background: rgba(255, 249, 250, 0.92);
  color:#FF8FA3;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: .2px;
}

/* CTA 按钮更“品牌” */
.panel-cta{
  margin-top: 16px;
  display:flex;
  align-items:center;
  gap: 10px;
}
.cta-btn{
  padding: 10px 14px;
  border-radius: 18px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  color:#fff;
  font-weight: 900;
  font-size: 13px;
  box-shadow: 0 12px 26px rgba(255, 143, 163, 0.25);
}
.cta-hint{
  color:#A1887F;
  font-size: 12px;
  font-weight: 800;
}

/* 小屏适配：别溢出 */
@media (max-width: 1000px) {
  .banner-panel{
    left: 28px;
    right: 28px;
    width: auto;
    max-width: none;
    top: 90px;
  }
  .banner-panel.panel-wiki{
    left: 28px;
    right: 28px;
  }
}

/* 装饰层容器 */
.panel-deco{
  position:absolute;
  inset:0;
  pointer-events:none;
  border-radius: 22px;
  overflow:hidden;
}

/* 第一张：肤质评估 —— 水感泡泡（贴你背景水花） */
.panel-deco.deco-assess::before,
.panel-deco.deco-assess::after{
  content:"";
  position:absolute;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%,
  rgba(255,255,255,.9),
  rgba(255,182,193,.25),
  rgba(255,182,193,0));
  filter: blur(0.2px);
  opacity: .85;
}
.panel-deco.deco-assess::before{
  width: 120px; height: 120px;
  right: -32px; top: -36px;
}
.panel-deco.deco-assess::after{
  width: 86px; height: 86px;
  right: 46px; bottom: -28px;
  opacity: .65;
}

/* 第二张：成分百科 —— 分子线稿（理性一点，但仍粉） */
.panel-deco.deco-wiki::before{
  content:"";
  position:absolute;
  right: 14px;
  top: 16px;
  width: 180px;
  height: 120px;
  opacity: .55;
  background:
    radial-gradient(circle at 18px 18px, rgba(255,143,163,.35) 2px, transparent 3px) 0 0/36px 36px,
    linear-gradient(135deg, rgba(255,143,163,.18), rgba(255,255,255,0));
  border-radius: 18px;
}
.panel-deco.deco-wiki::after{
  content:"";
  position:absolute;
  right: 26px;
  bottom: 18px;
  width: 120px;
  height: 2px;
  background: linear-gradient(90deg, rgba(255,143,163,.25), rgba(255,143,163,0));
  border-radius: 2px;
  opacity: .8;
}

/* 第三张：专属推荐 —— 柔和光斑（不抢画面） */
.panel-deco.deco-exclusive::before{
  content:"";
  position:absolute;
  left: -40px;
  bottom: -50px;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: radial-gradient(circle,
  rgba(255,182,193,.35),
  rgba(255,182,193,0));
  opacity: .8;
}
/* ===== Banner 底部渐隐（必须有） ===== */
.banner-bottom-mask{
  position:absolute;
  left:0;
  right:0;
  bottom:0;
  height: 180px;

  /* 关键：颜色对齐 recommend-container 背景 */
  background: linear-gradient(
    180deg,
    rgba(255,255,255,0) 0%,
    rgba(255,250,245,0.65) 45%,
    rgba(255,245,235,0.92) 80%,
    rgba(255,245,235,1) 100%
  );

  pointer-events:none;
  z-index: 2; /* 在图片上，在 panel 下都行 */
}
</style>
