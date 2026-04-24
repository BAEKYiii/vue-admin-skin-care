<template>
  <div class="gyl-wrap">
    <div class="gyl-title">
      <span class="t1">猜你想看</span>
      <span class="t2">根据你正在看的商品，为您找到了更适配的</span>
    </div>

    <div v-if="loading" class="gyl-loading">
      <i class="el-icon-loading"></i>
      <span>正在为你加载猜你想看...</span>
    </div>

    <div v-else-if="!list.length" class="gyl-empty">
      <i class="fas fa-box-open"></i>
      <span>暂时没有猜你想看</span>
    </div>

    <div v-else class="gyl-row">
      <div class="gyl-card" v-for="(item, index) in list" :key="item.productId" @click="goDetail(item.productId, item, index)">
        <!-- 新增图片区域 -->
        <div class="product-img-wrapper">
          <img
            v-if="item.productUrl"
            :src="item.productUrl"
            :alt="item.productName"
            class="product-img"
            @error="handleImageError"
          >
          <div v-else class="img-placeholder">暂无图片</div>
        </div>

        <div class="name">{{ item.productName }}</div>
        <div class="meta">
          <span class="brand">{{ item.brand }}</span>
          <span class="type">{{ item.type }}</span>
        </div>
        <div class="price">
          <span class="p">{{ item.priceRange || ('¥' + (item.price || 0)) }}</span>
          <span class="fav">❤ {{ item.favorites || 0 }}</span>
        </div>
        <div class="reason">{{ item.reason || '为你精选更相似/更互补的' }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { recoContent } from "@/api/reco";
import { fetchUserSkinProfile } from "@/api/profile";
import { trackRecommendEvent } from "../util/recommend-track";

export default {
  name: "GuessYouLikeRow",
  props: {
    // 当前详情页商品 id
    productId: {
      type: [String, Number],
      required: true
    },
    // 可选：拿到用户画像（如果你希望“更个性化”）
    profile: {
      type: Object,
      default: () => ({})
    },
    topK: {
      type: Number,
      default: 12
    }
  },
  data() {
    return {
      list: [],
      loading: false
    };
  },
  watch: {
    productId: {
      immediate: true,
      handler() {
        this.load();
      }
    }
  },
  methods: {
    // ========= 推荐埋点公共方法 =========
    async trackEvent(payload) {
      await trackRecommendEvent(this, payload);
    },

    // 获取单个商品详情（用于补充图片）
    async fetchProductDetail(productId) {
      try {
        const rep = await this.$http.get(`/product/findById?productId=${productId}`);
        if (rep.data && rep.data.code === 200) {
          return rep.data.data;
        }
        return null;
      } catch (e) {
        return null;
      }
    },

    // 处理图片加载失败
    handleImageError(e) {
      e.target.style.display = 'none'; // 隐藏失效图片
      // 可选：替换为默认图片
      // e.target.src = '/default-product.png';
    },

    // 分批填充商品图片
    async fillProductImagesBatch(items, batchSize = 5) {
      for (let i = 0; i < items.length; i += batchSize) {
        const batch = items.slice(i, i + batchSize);
        await Promise.all(
          batch.map(async (item) => {
            if (!item.productUrl) {
              const detail = await this.fetchProductDetail(item.productId);
              if (detail) {
                item.productUrl = detail.productUrl;
              }
            }
          })
        );
      }
    },

    async load() {
      this.loading = true;

      // 1) 统一取 uid
      const user = this.$store.state.user;
      const uid = user && (user.accountNumber || user.userId || user.id)
        ? (user.accountNumber || user.userId || user.id)
        : null;

      let profileData = this.profile;

      try {
        // 2) 若父组件没传 profile，就拉后端画像
        if (!profileData || Object.keys(profileData).length === 0) {
          if (uid) {
            const profRes = await fetchUserSkinProfile(uid);
            const profRaw = profRes && profRes.data ? profRes.data : profRes;
            profileData = profRaw && profRaw.data ? profRaw.data : {};
          } else {
            profileData = {};
          }
        }

        // 3) 组装 payload
        const payload = Object.assign({}, profileData, {
          seedProductId: this.productId,
          topK: this.topK
        });

        // 4) 调推荐接口
        const res = await recoContent(payload);

        // 5) 兼容多种返回结构
        const raw = res && res.data ? res.data : res;
        const list = raw && raw.data ? raw.data : (raw && raw.list ? raw.list : []);
        const arr = Array.isArray(list) ? list : [];

        // 6) 字段规范化（避免 brand/type/price 渲染不到）
        const pick = function () {
          for (let i = 0; i < arguments.length; i++) {
            const v = arguments[i];
            if (v !== null && v !== undefined) return v;
          }
          return undefined;
        };

        const currentId = String(this.productId);
        const seen = new Set();

        this.list = arr
          .map((x) => ({
            productId: pick(x.productId, x.id, x.product_id),
            productName: pick(x.productName, x.product_name, x.name),
            brand: pick(x.brand, x.productBrand, x.product_brand, ""),
            type: pick(x.type, x.productType, x.product_type, ""),
            price: pick(x.price, x.salePrice, x.sale_price, x.productPrice, 0),
            priceRange: pick(x.priceRange, x.price_range, ""),
            favorites: pick(x.favorites, x.fav, x.collectCount, 0),
            reason: pick(x.reason, x.recommendReason, ""),
            productUrl: pick(x.productUrl, x.product_url, x.imageUrl, x.image_url, "")
          }))
          .filter((x) => {
            if (x.productId === null || x.productId === undefined) return false;

            const pid = String(x.productId);

            // 过滤当前商品自己
            if (pid === currentId) return false;

            // 去重
            if (seen.has(pid)) return false;
            seen.add(pid);

            return true;
          })
          .slice(0, this.topK);

        // 7) 补充图片（如果接口没有返回 productUrl）
        await this.fillProductImagesBatch(this.list, 5);

        // ========= 猜你想看曝光埋点 =========
        await this.trackEvent({
          eventType: "guess_you_like_expose",
          pageName: "GuessYouLikeRow",
          sourceSection: "guess_you_like",
          productId: Number(this.productId),
          extra: {
            resultCount: this.list.length
          }
        });

      } catch (e) {
        console.error('猜你想看加载失败', e);
        this.list = [];
      } finally {
        this.loading = false;
      }
    },

    async goDetail(pid, item, index) {
      // ========= 猜你想看点击埋点 =========
      await this.trackEvent({
        eventType: "guess_you_like_click",
        pageName: "GuessYouLikeRow",
        sourceSection: "guess_you_like",
        productId: Number(pid),
        productName: item.productName || "",
        extra: {
          seedProductId: Number(this.productId),
          rankIndex: index
        }
      });

      this.$router.push({
        path: "/MallPurchase",
        query: {
          id: String(pid),
          productId: String(pid),
          fromRecommend: 1,
          sourceSection: "guess_you_like"
        }
      });
    }
  }
};
</script>

<style scoped>
.gyl-wrap {
  margin-top: 24px;
  background: #fff;
  border-radius: 20px;
  padding: 18px 18px 16px;
  border: 1px solid #F7DDE3;
  box-shadow: 0 6px 20px rgba(255, 182, 193, 0.06);
}

.gyl-title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  padding: 0 2px;
}

.t1 {
  font-size: 18px;
  font-weight: 800;
  color: #5D4037;
}

.t2 {
  font-size: 12px;
  color: #A1887F;
  font-weight: 500;
}

.gyl-row {
  display: flex;
  overflow-x: auto;
  gap: 16px;
  padding: 4px 2px 8px;
  scroll-snap-type: x proximity;
}

.gyl-row::-webkit-scrollbar {
  height: 6px;
}

.gyl-row::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-radius: 10px;
}

.gyl-row::-webkit-scrollbar-track {
  background: #FFF5F7;
  border-radius: 10px;
}

.gyl-card {
  flex: 0 0 245px;
  background: #FFFCFD;
  border: 1px solid #F6DDE2;
  border-radius: 18px;
  padding: 14px 14px 12px;
  cursor: pointer;
  transition: all 0.25s ease;
  scroll-snap-align: start;
  box-shadow: 0 4px 12px rgba(255, 143, 163, 0.06);
}

.gyl-card:hover {
  border-color: #F3C3CC;
  box-shadow: 0 10px 24px rgba(255, 143, 163, 0.12);
  transform: translateY(-3px);
}

.product-img-wrapper {
  width: 100%;
  height: 140px;
  border-radius: 14px;
  overflow: hidden;
  margin-bottom: 12px;
  background: #F8F8F8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-img {
  width: 100%;
  height: 100%;
  object-fit: contain; /* 美妆类商品图更适合 contain */
}

.img-placeholder {
  color: #BCAAA4;
  font-size: 12px;
}

.name {
  font-weight: 700;
  font-size: 14px;
  color: #5D4037;
  line-height: 1.5;
  margin-bottom: 8px;

  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 42px;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  font-size: 12px;
  color: #A1887F;
  font-weight: 500;
  min-height: 20px;
}

.price {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.p {
  font-weight: 800;
  color: #F06277;
  font-size: 16px;
}

.fav {
  font-size: 12px;
  color: #E57373;
  font-weight: 700;
}

.reason {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dashed #F3E1E5;
  font-size: 12px;
  color: #8D6E63;
  line-height: 1.5;

  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 36px;
}
</style>
