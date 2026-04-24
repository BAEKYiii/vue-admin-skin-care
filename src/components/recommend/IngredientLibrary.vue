<template>
  <div class="recommend-container">
    <!-- 回到顶部 -->
    <el-backtop target=".recommend-container" class="back-top">
      <i class="fas fa-chevron-up"></i>
    </el-backtop>

    <!-- 顶部导航 -->
    <div class="search-nav">
      <div class="search-nav-inner">
        <!-- 左侧入口 -->
        <div class="nav-dropdown">
          <el-dropdown trigger="hover" @command="handleEntryCommand">
            <span class="dropdown-link">
              <i class="fas fa-magic"></i>
              推荐入口
              <i class="fas fa-chevron-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown" class="category-dropdown">
              <el-dropdown-item command="assess">肤质评估</el-dropdown-item>
              <el-dropdown-item command="exclusive">我的专属推荐</el-dropdown-item>
              <el-dropdown-item command="mall">回到商城</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>

        <!-- 搜索框 -->
        <div class="search-box">
          <select v-model="select" class="search-select">
            <option value="1">成分名称</option>
            <option value="2">功效关键词</option>
            <option value="3">别名关键词</option>
          </select>

          <input
            type="text"
            v-model="queryText"
            @keyup.enter="doSearch(queryText)"
            placeholder="搜索成分 / 功效 / 别名，例如：烟酰胺、修护、B5..."
            class="search-input"
          >
          <button class="search-btn" @click="doSearch(queryText)">
            <i class="fas fa-search"></i>
          </button>
        </div>

        <!-- 右侧功效下拉 -->
        <div class="nav-dropdown">
          <el-dropdown trigger="hover" @command="handleEffectCommand">
            <span class="dropdown-link">
              <i class="fas fa-sparkles"></i>
              功效分类
              <i class="fas fa-chevron-down"></i>
            </span>
            <el-dropdown-menu slot="dropdown" class="category-dropdown">
              <el-dropdown-item
                v-for="(item, i) in effectOptions"
                :key="i"
                :command="item"
              >
                {{ item }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
    </div>

    <!-- Hero 区 -->
    <section class="hero-section">
      <div class="hero-card">
        <!-- 左侧文案 -->
        <div class="hero-copy">
          <div class="hero-kicker">
            <span class="kicker-dot"></span>
            <span>INGREDIENT GUIDE</span>
          </div>

          <div class="hero-en">SCIENCE OF SKINCARE</div>

          <h1 class="hero-title">成分百科</h1>

          <p class="hero-sub">
            查成分、看功效、避雷点、搭配建议，帮助你更清楚地理解护肤品在“为什么有效”。
          </p>

          <div class="hero-chips">
            <span class="hero-chip">功效说明</span>
            <span class="hero-chip">适用肤质</span>
            <span class="hero-chip">注意事项</span>
            <span class="hero-chip">搭配建议</span>
          </div>
        </div>

        <!-- 右侧视觉区 -->
        <div class="hero-visual">
          <div class="hero-image-wrap">
            <img
              class="hero-image"
              src="@/img/cfbk.png"
              alt="成分百科主视觉"
            />
            <div class="hero-image-mask"></div>
          </div>

          <!-- 悬浮信息卡 -->
          <div class="hero-stats floating top-left">
            <div class="stat-card">
              <div class="stat-num">{{ ingredientList.length }}</div>
              <div class="stat-label">已收录成分</div>
            </div>
          </div>

          <div class="hero-stats floating bottom-left">
            <div class="stat-card">
              <div class="stat-num">{{ effectOptions.length - 1 }}</div>
              <div class="stat-label">功效分类</div>
            </div>
          </div>

          <div class="hero-stats floating right-side">
            <div class="stat-card">
              <div class="stat-num">{{ filteredList.length }}</div>
              <div class="stat-label">当前结果</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 筛选区 -->
    <section class="section">
      <div class="section-header">
        <div class="section-title">
          <i class="fas fa-flask"></i>
          <h2>成分筛选</h2>
        </div>

        <button class="more-btn" @click="resetFilters">
          重置筛选
          <i class="fas fa-undo-alt"></i>
        </button>
      </div>

      <div class="filter-panel">
        <div class="filter-group">
          <div class="filter-label">功效方向</div>
          <div class="filter-tags">
            <span
              v-for="(item, idx) in effectOptions"
              :key="idx"
              :class="['filter-tag', activeEffect === item ? 'active' : '']"
              @click="activeEffect = item"
            >
              {{ item }}
            </span>
          </div>
        </div>

        <div class="filter-row">
          <div class="filter-select-box">
            <label>适用肤质</label>
            <select v-model="activeSkin" class="filter-select">
              <option value="全部">全部</option>
              <option value="油皮">油皮</option>
              <option value="干皮">干皮</option>
              <option value="混油">混油</option>
              <option value="混干">混干</option>
              <option value="敏感肌">敏感肌</option>
              <option value="耐受肌">耐受肌</option>
              <option value="中性">中性</option>
            </select>
          </div>

          <div class="filter-select-box">
            <label>风险等级</label>
            <select v-model="activeRisk" class="filter-select">
              <option value="全部">全部</option>
              <option value="低">低</option>
              <option value="中">中</option>
              <option value="高">高</option>
            </select>
          </div>
        </div>
      </div>
    </section>

    <!-- 成分列表 -->
    <section class="section categories-section">
      <div class="category-header">
        <div class="category-title">
          <i class="fas fa-book-open"></i>
          <h2>成分词典</h2>
        </div>
      </div>

      <div v-if="filteredList.length === 0" class="empty-products">
        <i class="fas fa-box-open"></i>
        <p>没有找到符合条件的成分</p>
      </div>

      <div v-else class="products-grid">
        <div
          class="ingredient-card"
          v-for="item in filteredList"
          :key="item.id"
          @click="openDetail(item)"
        >
          <div class="ingredient-top">
            <div class="ingredient-icon">
              {{ getInitial(item.name) }}
            </div>
            <span :class="['risk-badge', riskClass(item.riskLevel)]">
              {{ item.riskLevel }}风险
            </span>
          </div>

          <div class="ingredient-name">{{ item.name }}</div>
          <div class="ingredient-en">{{ item.enName }}</div>

          <div class="ingredient-summary">
            {{ item.summary }}
          </div>

          <div class="ingredient-tags">
            <span class="mini-tag" v-for="(tag, i) in item.tags" :key="i">
              {{ tag }}
            </span>
          </div>

          <div class="ingredient-meta">
            <span>{{ item.category }}</span>
            <span>查看详情 →</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 详情弹窗 -->
    <el-dialog
      :visible.sync="detailVisible"
      width="760px"
      class="ingredient-dialog"
      :show-close="true"
    >
      <div v-if="current" class="detail-wrap">
        <div class="detail-hero">
          <div class="detail-icon">{{ getInitial(current.name) }}</div>
          <div class="detail-main">
            <div class="detail-name-row">
              <h2>{{ current.name }}</h2>
              <span :class="['risk-badge', riskClass(current.riskLevel)]">
                {{ current.riskLevel }}风险
              </span>
            </div>
            <div class="detail-en">{{ current.enName }}</div>
            <div class="detail-aliases">
              别名：{{ current.aliases.join(" / ") }}
            </div>
            <p class="detail-summary">{{ current.detail }}</p>
          </div>
        </div>

        <div class="detail-grid">
          <div class="detail-block">
            <div class="block-title">
              <i class="fas fa-sparkles"></i>
              核心功效
            </div>
            <div class="block-tags">
              <span class="info-tag" v-for="(item, i) in current.effects" :key="i">
                {{ item }}
              </span>
            </div>
          </div>

          <div class="detail-block">
            <div class="block-title">
              <i class="fas fa-user-check"></i>
              适用肤质
            </div>
            <div class="block-tags">
              <span class="info-tag" v-for="(item, i) in current.suitableSkin" :key="i">
                {{ item }}
              </span>
            </div>
          </div>

          <div class="detail-block">
            <div class="block-title">
              <i class="fas fa-hand-holding-heart"></i>
              推荐搭配
            </div>
            <div class="block-tags">
              <span class="info-tag soft" v-for="(item, i) in current.synergy" :key="i">
                {{ item }}
              </span>
            </div>
          </div>

          <div class="detail-block">
            <div class="block-title">
              <i class="fas fa-triangle-exclamation"></i>
              谨慎叠加
            </div>
            <div class="block-tags" v-if="current.avoidWith && current.avoidWith.length">
              <span class="info-tag warn" v-for="(item, i) in current.avoidWith" :key="i">
                {{ item }}
              </span>
            </div>
            <div v-else class="detail-empty">暂无明显冲突搭配提示</div>
          </div>

          <div class="detail-block full">
            <div class="block-title">
              <i class="fas fa-lightbulb"></i>
              使用提醒
            </div>
            <ul class="tips-list">
              <li v-for="(tip, i) in current.caution" :key="i">{{ tip }}</li>
            </ul>
          </div>
        </div>

        <div class="detail-actions">
          <button class="ghost-btn" @click="detailVisible = false">关闭</button>
          <button class="primary-btn" @click="searchRelatedProducts(current.name)">
            按成分查商品
          </button>
        </div>
      </div>
    </el-dialog>

    <!-- 底部 -->
    <MallFooter></MallFooter>
    <AiCustomerService></AiCustomerService>
  </div>
</template>

<script>
import MallFooter from "../mall/MallFooter";
import AiCustomerService from "../mall/AiCustomerService";
import INGREDIENT_LIBRARY from "../../data/ingredientLibrary";

export default {
  name: "IngredientLibrary",
  components: {
    MallFooter,
    AiCustomerService
  },
  data() {
    return {
      select: "1",
      queryText: "",
      activeEffect: "全部",
      activeSkin: "全部",
      activeRisk: "全部",
      detailVisible: false,
      current: null,
      ingredientList: INGREDIENT_LIBRARY,
      effectOptions: [
        "全部",
        "补水保湿",
        "修护屏障",
        "舒缓修护",
        "美白提亮",
        "清洁祛痘",
        "抗老修护"
      ]
    };
  },
  computed: {
    filteredList() {
      var self = this;
      return this.ingredientList.filter(function(item) {
        var passEffect = self.activeEffect === "全部" || item.category === self.activeEffect;
        var passSkin =
          self.activeSkin === "全部" ||
          (item.suitableSkin && item.suitableSkin.indexOf(self.activeSkin) !== -1);
        var passRisk = self.activeRisk === "全部" || item.riskLevel === self.activeRisk;
        var passKeyword = self.matchKeyword(item);

        return passEffect && passSkin && passRisk && passKeyword;
      });
    }
  },
  methods: {
    handleEntryCommand(cmd) {
      if (cmd === "assess") {
        this.$router.push({ path: "/RecommendAssess" });
      } else if (cmd === "exclusive") {
        this.$router.push({ path: "/PersonalReco" });
      } else if (cmd === "mall") {
        this.$router.push({ path: "/MallHome" });
      }
    },

    handleEffectCommand(effect) {
      this.activeEffect = effect;
    },

    doSearch(text) {
      this.queryText = (text || "").trim();
    },

    matchKeyword(item) {
      var keyword = (this.queryText || "").trim().toLowerCase();
      if (!keyword) return true;

      var aliases = item.aliases ? item.aliases.join(" ").toLowerCase() : "";
      var effects = item.effects ? item.effects.join(" ").toLowerCase() : "";
      var name = item.name ? item.name.toLowerCase() : "";
      var enName = item.enName ? item.enName.toLowerCase() : "";
      var summary = item.summary ? item.summary.toLowerCase() : "";

      if (this.select === "1") {
        return name.indexOf(keyword) !== -1 || enName.indexOf(keyword) !== -1;
      }
      if (this.select === "2") {
        return effects.indexOf(keyword) !== -1 || summary.indexOf(keyword) !== -1;
      }
      if (this.select === "3") {
        return aliases.indexOf(keyword) !== -1;
      }

      return true;
    },

    resetFilters() {
      this.select = "1";
      this.queryText = "";
      this.activeEffect = "全部";
      this.activeSkin = "全部";
      this.activeRisk = "全部";
    },

    openDetail(item) {
      this.current = item;
      this.detailVisible = true;
    },

    // 关键修复：按成分搜索，不再按名称搜索
    searchRelatedProducts(keyword) {
      this.detailVisible = false;
      this.$router.push({
        path: "/MallProduct",
        query: {
          keyword: keyword,
          by: "ingredient"
        }
      });
    },

    getInitial(name) {
      if (!name) return "成";
      return name.substring(0, 1);
    },

    riskClass(level) {
      if (level === "低") return "risk-low";
      if (level === "中") return "risk-medium";
      return "risk-high";
    }
  }
};
</script>

<style scoped>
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

.back-top {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3) !important;
  color: #fff !important;
  border-radius: 50% !important;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.4) !important;
  width: 48px !important;
  height: 48px !important;
}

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
  transition: all 0.3s ease;
}
.nav-dropdown .dropdown-link:hover {
  color: #FF8FA3;
  background: rgba(255, 182, 193, 0.15);
}
.nav-dropdown .dropdown-link i:first-child { color: #FF8FA3; }
.nav-dropdown .dropdown-link i:last-child { font-size: 10px; }

.search-box {
  display: flex;
  align-items: center;
  background: #FFF9FA;
  border-radius: 25px;
  overflow: hidden;
  border: 2px solid #FFE4E9;
  transition: all 0.3s ease;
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
}

.hero-section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 28px 24px 10px;
}

.hero-card {
  position: relative;
  background: linear-gradient(135deg, rgba(255,255,255,0.96), rgba(255,245,247,0.98));
  border: 1px solid #FFE4E9;
  border-radius: 30px;
  padding: 30px;
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 28px;
  box-shadow: 0 16px 40px rgba(255, 182, 193, 0.14);
  overflow: hidden;
}

.hero-copy {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 320px;
}

.hero-kicker {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #A1887F;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1px;
}

.kicker-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  box-shadow: 0 6px 16px rgba(255, 143, 163, 0.28);
}

.hero-en {
  margin-top: 10px;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 1.8px;
  color: rgba(161,136,127,.82);
}

.hero-title {
  margin: 12px 0 0;
  font-size: 38px;
  line-height: 1.1;
  color: #5D4037;
  font-weight: 900;
}

.hero-sub {
  margin-top: 14px;
  color: #7B5A51;
  line-height: 1.9;
  font-size: 14px;
  max-width: 92%;
  text-align: center;
  margin-left: auto;
  margin-right: auto;
}

.hero-chips {
  margin-top: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: center;
}

.hero-chip {
  padding: 8px 14px;
  border-radius: 999px;
  border: 2px solid #FFE4E9;
  background: #FFF9FA;
  color: #FF8FA3;
  font-size: 12px;
  font-weight: 800;
}

.hero-visual {
  position: relative;
  min-height: 320px;
}

.hero-image-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 320px;
  border-radius: 26px;
  overflow: hidden;
  background: linear-gradient(135deg, #FFF5F7, #FFEFF3);
  box-shadow: inset 0 0 0 1px rgba(255, 228, 233, 0.9);
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  filter: saturate(1.02) contrast(1.01);
}

.hero-image-mask {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,245,247,0.12) 100%);
  pointer-events: none;
}

.hero-stats.floating {
  position: absolute;
  z-index: 3;
}

.hero-stats.top-left {
  left: -12px;
  top: 20px;
}

.hero-stats.bottom-left {
  left: 10px;
  bottom: 18px;
}

.hero-stats.right-side {
  right: -10px;
  top: 50%;
  transform: translateY(-50%);
}

.stat-card {
  min-width: 128px;
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(6px);
  border: 2px solid #FFE4E9;
  border-radius: 20px;
  padding: 16px 18px;
  box-shadow: 0 12px 24px rgba(255, 182, 193, 0.16);
}

.stat-num {
  font-size: 28px;
  font-weight: 900;
  color: #FF8FA3;
  line-height: 1;
}

.stat-label {
  margin-top: 8px;
  font-size: 13px;
  color: #A1887F;
  font-weight: 700;
}

.section {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px 24px 10px;
}
.section-header,
.category-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.section-title,
.category-title {
  display: flex;
  align-items: center;
  gap: 12px;
}
.section-title i,
.category-title i {
  font-size: 22px;
  color: #FF8FA3;
}
.section-title h2,
.category-title h2 {
  font-size: 22px;
  color: #5D4037;
  margin: 0;
}

.more-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  border-radius: 20px;
  color: #FF8FA3;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.filter-panel {
  background: #fff;
  border: 1px solid #FFE4E9;
  border-radius: 24px;
  padding: 20px;
  box-shadow: 0 8px 24px rgba(255, 182, 193, 0.08);
}
.filter-group + .filter-group,
.filter-group + .filter-row {
  margin-top: 18px;
}
.filter-label {
  font-size: 14px;
  color: #5D4037;
  font-weight: 800;
  margin-bottom: 10px;
}
.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  align-items: center;
  justify-content: center;
}
.filter-tag {
  padding: 8px 14px;
  border-radius: 999px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  color: #A1887F;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}
.filter-tag.active {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  color: #fff;
  border-color: transparent;
}
.filter-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.filter-select-box label {
  display: block;
  margin-bottom: 8px;
  color: #5D4037;
  font-weight: 800;
  font-size: 14px;
}
.filter-select {
  width: 100%;
  padding: 12px 14px;
  border-radius: 16px;
  border: 2px solid #FFE4E9;
  background: #FFF9FA;
  outline: none;
  color: #5D4037;
}

.categories-section {
  padding-bottom: 40px;
}
.products-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.ingredient-card {
  background: #fff;
  border-radius: 22px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(255, 182, 193, 0.1);
  border: 2px solid #FFE4E9;
  padding: 18px;
}
.ingredient-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 28px rgba(255, 143, 163, 0.18);
  border-color: #FFB6C1;
}
.ingredient-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.ingredient-icon {
  width: 54px;
  height: 54px;
  border-radius: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FFE4E9, #FFF5F7);
  color: #FF8FA3;
  font-size: 22px;
  font-weight: 900;
}
.risk-badge {
  padding: 6px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 800;
}
.risk-low {
  background: #F1FFF7;
  color: #45A97A;
}
.risk-medium {
  background: #FFF7E8;
  color: #D99A2B;
}
.risk-high {
  background: #FFF1F1;
  color: #E25555;
}
.ingredient-name {
  margin-top: 16px;
  font-size: 18px;
  font-weight: 900;
  color: #5D4037;
}
.ingredient-en {
  margin-top: 6px;
  font-size: 12px;
  color: #A1887F;
  font-weight: 700;
}
.ingredient-summary {
  margin-top: 12px;
  font-size: 13px;
  line-height: 1.8;
  color: #7B5A51;
  min-height: 70px;
}
.ingredient-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}
.mini-tag {
  padding: 6px 10px;
  border-radius: 999px;
  background: #FFF9FA;
  border: 1px solid #FFE4E9;
  color: #FF8FA3;
  font-size: 12px;
  font-weight: 700;
}
.ingredient-meta {
  margin-top: 14px;
  display: flex;
  justify-content: space-between;
  color: #A1887F;
  font-size: 12px;
  font-weight: 700;
}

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
.empty-products i {
  font-size: 64px;
  margin-bottom: 16px;
  color: #FFE4E9;
}

.ingredient-dialog /deep/ .el-dialog {
  border-radius: 26px;
  overflow: hidden;
}
.ingredient-dialog /deep/ .el-dialog__body {
  padding: 26px;
}
.detail-wrap {
  color: #5D4037;
}
.detail-hero {
  display: flex;
  gap: 18px;
  align-items: flex-start;
}
.detail-icon {
  width: 78px;
  height: 78px;
  border-radius: 24px;
  background: linear-gradient(135deg, #FFE4E9, #FFF5F7);
  color: #FF8FA3;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30px;
  font-weight: 900;
  flex-shrink: 0;
}
.detail-main h2 {
  margin: 0;
  font-size: 28px;
}
.detail-name-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.detail-en {
  margin-top: 6px;
  color: #A1887F;
  font-weight: 700;
}
.detail-aliases {
  margin-top: 8px;
  font-size: 13px;
  color: #7B5A51;
}
.detail-summary {
  margin-top: 14px;
  line-height: 1.9;
  font-size: 14px;
  color: #7B5A51;
}
.detail-grid {
  margin-top: 22px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.detail-block {
  background: #FFF9FA;
  border: 1px solid #FFE4E9;
  border-radius: 20px;
  padding: 16px;
}
.detail-block.full {
  grid-column: span 2;
}
.block-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #5D4037;
  font-weight: 800;
  margin-bottom: 12px;
}
.block-title i {
  color: #FF8FA3;
}
.block-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.info-tag {
  padding: 8px 12px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid #FFE4E9;
  color: #5D4037;
  font-size: 12px;
  font-weight: 700;
}
.info-tag.soft {
  color: #45A97A;
}
.info-tag.warn {
  color: #E25555;
}
.detail-empty {
  font-size: 13px;
  color: #A1887F;
}
.tips-list {
  margin: 0;
  padding-left: 18px;
  color: #7B5A51;
  line-height: 1.9;
  font-size: 13px;
}
.detail-actions {
  margin-top: 22px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
.ghost-btn,
.primary-btn {
  padding: 11px 18px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 800;
  cursor: pointer;
}
.ghost-btn {
  border: 2px solid #FFE4E9;
  background: #FFF9FA;
  color: #A1887F;
}
.primary-btn {
  border: none;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  color: #fff;
}

.category-dropdown {
  min-width: 160px;
}
.category-dropdown .el-dropdown-item:hover {
  background: rgba(255, 182, 193, 0.15);
  color: #FF8FA3;
}

@media (max-width: 1000px) {
  .search-box { width: 420px; }
  .hero-card {
    grid-template-columns: 1fr;
  }
  .products-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 800px) {
  .search-nav-inner {
    flex-direction: column;
    gap: 14px;
  }
  .search-box {
    width: 100%;
  }
  .filter-row {
    grid-template-columns: 1fr;
  }
  .detail-grid {
    grid-template-columns: 1fr;
  }
  .detail-block.full {
    grid-column: span 1;
  }
}
@media (max-width: 520px) {
  .products-grid {
    grid-template-columns: 1fr;
  }
}
</style>
