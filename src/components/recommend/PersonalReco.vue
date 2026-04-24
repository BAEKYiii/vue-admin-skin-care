<!--专属推荐页埋点：
  专属推荐页曝光：personal_reco_expose
  推荐模式切换：reco_mode_switch
  专属推荐商品点击：personal_reco_click
  刷新推荐：personal_reco_refresh
-->
<template>
  <div class="personal-reco">
    <div class="head">
      <div class="title">
        <div class="t1">我的专属推荐</div>
        <div class="t2">结合你的肤质与偏好，为你挑选更合适的美妆</div>
      </div>

      <div class="tabs">
        <button :class="['tab', mode==='hybrid'?'active':'']" @click="switchMode('hybrid')">综合推荐</button>
        <button :class="['tab', mode==='content'?'active':'']" @click="switchMode('content')">成分更相似</button>
        <button :class="['tab', mode==='utility'?'active':'']" @click="switchMode('utility')">更划算</button>
      </div>
    </div>

    <div class="panel">
      <div class="actions">
        <button class="btn" @click="reload(true)">
          <i class="fas fa-sync-alt"></i>
          <span>刷新</span>
        </button>
      </div>

      <div v-if="loading" class="loading">
        <i class="el-icon-loading"></i>
        <span>正在为你生成推荐...</span>
      </div>

      <div v-else-if="!list.length" class="empty">
        <div class="e1">暂时没有推荐结果</div>
        <div class="e2">你可以先去做肤质评估，或多看看商品，我们会更懂你</div>
      </div>

      <div v-else class="grid">
        <div class="card" v-for="(item, index) in list" :key="item.productId" @click="goDetail(item.productId, item, index)">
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

          <div class="row">
            <span class="price">{{ ('¥' + (item.price || 0)) }}</span>
            <span class="fav">❤ {{ item.favorites || 0 }}</span>
          </div>

          <div class="reason">{{ item.reason || '综合匹配推荐' }}</div>

          <div class="foot">
            <span class="score">匹配度 {{ formatScore(item.score) }}</span>
            <span class="go">查看详情 →</span>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
import { recoPersonalized } from "@/api/reco";
import { trackRecommendEvent } from "../util/recommend-track";

export default {
  name: "PersonalReco",
  data() {
    return {
      mode: "hybrid",
      loading: false,
      list: []
    };
  },
  async created() {
    // 进入页面先加载画像（无画像也没关系）
    if (this.$store && this.$store.dispatch) {
      await this.$store.dispatch("loadUserSkinProfile");
      console.log("After loadUserSkinProfile, store state:", this.$store.state.userSkinProfile);
    }
    this.reload(false);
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
          return rep.data.data; // 商品详情
        }
        return null;
      } catch (e) {
        return null;
      }
    },

    // 处理图片加载失败（例如404）
    handleImageError(e) {
      e.target.style.display = 'none'; // 隐藏失效图片
      // 如果需要显示占位文字，可以操作父级元素，这里简单隐藏
      // 也可以替换为默认图片：
      // e.target.src = '/default-product.png';
    },

    // 核心加载方法
    async reload(isManualRefresh = false) {
      this.loading = true;
      this.list = [];

      try {
        // 1. 从 store 获取用户信息
        const user = this.$store.state.user;
        if (!user) {
          this.list = [];
          this.loading = false;
          return;
        }

        // 优先取数字 userId（兼容多种字段名）
        let userId = user.user_id || user.userId || user.id;
        // 如果不存在，从 accountNumber（邮箱）提取数字部分
        if (!userId && user.accountNumber) {
          userId = user.accountNumber.split('@')[0]; // 提取 "3200620590"
        }
        if (!userId) {
          console.warn('无法获取 userId');
          this.list = [];
          this.loading = false;
          return;
        }

        // 确保 userId 为字符串（后端可能期望字符串）
        userId = String(userId);

        // 2. 直接调用 API 获取最新画像
        let profile = {
          userId: userId,
          skinType: '',
          sensitivityLevel: 3,
          preferredEffects: [],
          avoidedIngredients: '',
          topK: 20
        };

        try {
          const profileRes = await this.$http.get('/api/recommend/profile/get', {
            params: { userId: userId }
          });
          if (profileRes.data && profileRes.data.code === 200) {
            const backendProfile = profileRes.data.data || profileRes.data;
            // 在 reload 方法中，替换原来处理 backendProfile 的部分
            if (backendProfile) {
              profile.skinType = backendProfile.skinType || backendProfile.skin_type || '';
              profile.sensitivityLevel = backendProfile.sensitivityLevel !== undefined ? backendProfile.sensitivityLevel :
                (backendProfile.sensitivity_level !== undefined ? backendProfile.sensitivity_level : 3);

              // ✅ 处理 preferredEffects：兼容字符串和数组
              let pref = backendProfile.preferredEffects || backendProfile.preferred_effects;
              if (Array.isArray(pref)) {
                profile.preferredEffects = pref;
              } else if (typeof pref === 'string') {
                profile.preferredEffects = pref.split(/[,，]/).filter(Boolean);
              } else {
                profile.preferredEffects = [];
              }

              profile.avoidedIngredients = backendProfile.avoidedIngredients || backendProfile.avoided_ingredients || '';
            }
          }
        } catch (e) {
          console.warn('获取画像失败，使用默认画像', e);
        }

        // 3. 请求推荐
        const res = await recoPersonalized(profile, this.mode);
        const raw = res && res.data ? res.data : res;
        const arr = raw && raw.data ? raw.data : [];
        this.list = Array.isArray(arr) ? arr : [];

        // 4. 分批补充图片
        await this.fillProductImagesBatch(this.list, 5);

        // ========= 专属推荐曝光埋点 =========
        await this.trackEvent({
          eventType: "personal_reco_expose",
          pageName: "PersonalReco",
          sourceSection: "personal_reco_list",
          recoMode: this.mode,
          extra: {
            resultCount: this.list.length
          }
        });

        // ========= 手动刷新埋点 =========
        if (isManualRefresh) {
          await this.trackEvent({
            eventType: "personal_reco_refresh",
            pageName: "PersonalReco",
            sourceSection: "personal_reco_refresh",
            recoMode: this.mode,
            extra: {
              resultCount: this.list.length
            }
          });
        }
      } catch (e) {
        console.error('推荐加载失败', e);
        this.list = [];
      } finally {
        this.loading = false;
      }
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

    formatScore(s) {
      const n = Number(s || 0);
      return (n * 100).toFixed(0) + "%";
    },

    // 构建用户画像（从Vuex获取）
    buildProfile() {
      const st = this.$store && this.$store.state ? this.$store.state : {};
      const user = st.user || null;

      const uid = user ? (user.accountNumber || user.userId || user.id || user.user_id) : "";

      const skinRaw = st.userSkinProfile || st.skinProfile || st.profile || null;
      const skin = skinRaw || {};

      const skinType =
        skin.skinType || skin.skin_type || skin.type || skin.skinTypeName || "";

      const pickFirstDefined = function () {
        for (let i = 0; i < arguments.length; i++) {
          const v = arguments[i];
          if (v !== null && v !== undefined) return v;
        }
        return undefined;
      };

      const sensitivityRaw = pickFirstDefined(
        skin.sensitivityLevel,
        skin.sensitivity_level,
        skin.sensitiveLevel,
        skin.sensitive_level,
        3
      );

      let sensitivityLevel = Number(sensitivityRaw);
      if (Number.isNaN(sensitivityLevel)) sensitivityLevel = 3;

      const preferredEffects =
        (Array.isArray(skin.preferredEffects) && skin.preferredEffects) ||
        (Array.isArray(skin.preferred_effects) && skin.preferred_effects) ||
        (typeof skin.preferredEffects === "string" ? skin.preferredEffects.split(/[,，]/).filter(Boolean) : []) ||
        (typeof skin.preferred_effects === "string" ? skin.preferred_effects.split(/[,，]/).filter(Boolean) : []);

      const avoidedIngredients =
        skin.avoidedIngredients || skin.avoided_ingredients || skin.avoidIngredients || "";

      return {
        userId: uid ? String(uid) : "",
        skinType: skinType || "",
        sensitivityLevel,
        preferredEffects,
        avoidedIngredients: avoidedIngredients || "",
        topK: 20
      };
    },

    async switchMode(m) {
      if (this.mode === m) return;

      // ========= 推荐模式切换埋点 =========
      await this.trackEvent({
        eventType: "reco_mode_switch",
        pageName: "PersonalReco",
        sourceSection: "personal_reco_tab",
        recoMode: m,
        extra: {
          fromMode: this.mode,
          toMode: m
        }
      });

      this.mode = m;
      this.reload(false);
    },

    async goDetail(pid, item, index) {
      // ========= 专属推荐商品点击埋点 =========
      await this.trackEvent({
        eventType: "personal_reco_click",
        pageName: "PersonalReco",
        sourceSection: "recommend_personal",
        recoMode: this.mode,
        productId: pid,
        productName: item.productName || "",
        extra: {
          rankIndex: index,
          score: item.score || 0
        }
      });

      this.$router.push({
        path: "/MallPurchase",
        query: {
          id: String(pid),
          fromRecommend: 1,
          sourceSection: "recommend_personal",
          recoMode: this.mode
        }
      });
    }
  }
};
</script>

<style scoped>
.personal-reco {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

.head {
  max-width: 1200px;
  margin: 0 auto;
  padding: 26px 24px 10px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 18px;
}

.title .t1 {
  font-size: 22px;
  font-weight: 800;
  color: #5D4037;
}
.title .t2 {
  margin-top: 6px;
  font-size: 13px;
  color: #A1887F;
}

.tabs {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.tab {
  padding: 10px 16px;
  border-radius: 22px;
  border: 2px solid #FFE4E9;
  background: #FFF9FA;
  color: #5D4037;
  font-weight: 700;
  cursor: pointer;
  transition: all .25s ease;
}
.tab:hover {
  border-color: #FFB6C1;
}
.tab.active {
  border-color: transparent;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  color: #fff;
}

.panel {
  max-width: 1200px;
  margin: 0 auto;
  padding: 14px 24px 50px;
}

.actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 10px;
}
.btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 22px;
  border: 2px solid #FFE4E9;
  background: #fff;
  color: #FF8FA3;
  font-weight: 800;
  cursor: pointer;
}
.btn:hover {
  border-color: #FFB6C1;
  background: #FFF9FA;
}

.loading, .empty {
  background: #fff;
  border-radius: 24px;
  padding: 40px 20px;
  text-align: center;
  border: 1px solid #FFE4E9;
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.08);
}
.loading {
  color: #A1887F;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.empty .e1 {
  font-weight: 900;
  color: #5D4037;
  font-size: 16px;
}
.empty .e2 {
  margin-top: 8px;
  color: #A1887F;
  font-size: 13px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.card {
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  border: 2px solid #FFE4E9;
  cursor: pointer;
  transition: all .25s ease;
  box-shadow: 0 8px 24px rgba(255, 143, 163, 0.15);
  transform: translateY(0);
}
.card:hover {
  border-color: #FFB6C1;
  box-shadow: 0 10px 30px rgba(255, 143, 163, 0.25);
  transform: translateY(-4px);
}

/* 新增图片样式 */
.product-img-wrapper {
  width: 100%;
  height: 140px;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 12px;
  background: #f9f9f9;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.img-placeholder {
  color: #A1887F;
  font-size: 12px;
}

.name {
  font-size: 14px;
  font-weight: 900;
  color: #5D4037;
  line-height: 18px;
  height: 36px;
  overflow: hidden;
}
.meta {
  margin-top: 8px;
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: #A1887F;
}
.row {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.price {
  font-weight: 900;
  color: #FF8FA3;
}
.fav {
  font-size: 12px;
  color: #E25555;
  font-weight: 800;
}
.reason {
  margin-top: 10px;
  font-size: 12px;
  color: #5D4037;
  line-height: 16px;
  height: 32px;
  overflow: hidden;
}
.foot {
  margin-top: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}
.score {
  color: #A1887F;
  font-weight: 800;
}
.go {
  color: #FF8FA3;
  font-weight: 900;
}

@media (max-width: 1100px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 800px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .head {
    align-items: flex-start;
    flex-direction: column;
  }
}
@media (max-width: 520px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
