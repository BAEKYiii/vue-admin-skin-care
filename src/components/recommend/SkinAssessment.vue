<template>
  <div class="assess-container">
    <!-- 顶部英雄区 -->
    <div class="assess-hero">
      <div class="assess-hero-inner">
        <div class="hero-title">
          <i class="fas fa-sliders-h"></i>
          <div>
            <h1>肤质评估与画像建立</h1>
            <p>只用于个性化推荐排序与避雷过滤，不会公开展示</p>
          </div>
        </div>

        <div class="hero-actions">
          <button class="ghost-btn" @click="backToRecommend">
            <i class="fas fa-arrow-left"></i> 返回推荐首页
          </button>
          <button class="primary-btn" :disabled="saving || !canSave" @click="save">
            <i class="fas fa-check"></i> {{ saving ? "保存中..." : "保存画像" }}
          </button>
        </div>
      </div>
    </div>

    <div class="assess-body">
      <!-- 信任条 -->
      <div class="trust-bar">
        <div class="trust-item">
          <i class="fas fa-shield-alt"></i>
          <div class="t-title">更安全</div>
          <div class="t-desc">避雷成分参与过滤与降权</div>
        </div>
        <div class="trust-item">
          <i class="fas fa-bullseye"></i>
          <div class="t-title">更精准</div>
          <div class="t-desc">画像决定推荐排序策略</div>
        </div>
        <div class="trust-item">
          <i class="fas fa-eye-slash"></i>
          <div class="t-title">更私密</div>
          <div class="t-desc">仅用于推荐，不做公开展示</div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-title">
          <i class="fas fa-clipboard-list"></i>
          <span>请填写你的基础信息（约 1～3 分钟）</span>
        </div>

        <!-- 未登录提示 -->
        <div class="login-tip" v-if="!isLogin">
          <i class="fas fa-info-circle"></i>
          <span>你还未登录，画像无法保存；建议登录后再填写</span>
          <button class="mini-btn" @click="toLogin">去登录</button>
        </div>

        <el-form :model="form" label-width="100px" class="form">
          <!-- 肤质类型 -->
          <el-form-item label="肤质类型" required>
            <el-select v-model="form.skinType" placeholder="请选择">
              <el-option label="干皮" value="干皮"></el-option>
              <el-option label="油皮" value="油皮"></el-option>
              <el-option label="混合" value="混合"></el-option>
              <el-option label="敏感" value="敏感"></el-option>
            </el-select>
            <div class="mini-help">
              <i class="fas fa-lightbulb"></i>
              <span>用于匹配更适合的产品质地与配方倾向</span>
            </div>
          </el-form-item>

          <!-- 敏感程度 -->
          <el-form-item label="敏感程度">
            <el-rate v-model="form.sensitivityLevel" :max="5" show-score score-template="{value} 分" />
            <div class="mini-help">
              <i class="fas fa-lightbulb"></i>
              <span>分数越高代表越容易泛红/刺痛/过敏，会更偏“低刺激”推荐</span>
            </div>
          </el-form-item>

          <!-- 偏好功效 -->
          <el-form-item label="偏好功效">
            <el-select v-model="form.preferredEffects" multiple placeholder="可多选">
              <el-option label="补水保湿" value="补水保湿"></el-option>
              <el-option label="美白提亮" value="美白提亮"></el-option>
              <el-option label="修护屏障" value="修护屏障"></el-option>
              <el-option label="舒缓抗敏" value="舒缓抗敏"></el-option>
              <el-option label="清洁祛痘" value="清洁祛痘"></el-option>
              <el-option label="抗氧化" value="抗氧化"></el-option>
              <el-option label="抗皱紧致" value="抗皱紧致"></el-option>
              <el-option label="控油收敛" value="控油收敛"></el-option>
            </el-select>
            <div class="mini-help">
              <i class="fas fa-lightbulb"></i>
              <span>用于排序：你选得越明确，推荐越“像你”</span>
            </div>
          </el-form-item>

          <!-- 避雷成分 -->
          <el-form-item label="避雷成分">
            <!-- ✅ 可编辑输入框：用户可手动删/改/加自定义 -->
            <div class="avoid-input-wrap">
              <el-input
                type="textarea"
                :rows="2"
                v-model="form.avoidedIngredients"
                placeholder="可以直接输入避雷成分：香精, 酒精...；也可以点击下方泡泡自动加入"
              />
              <div class="mini-help" style="margin-top: 6px;">
                <i class="fas fa-lightbulb"></i>
                <span>支持你自定义系统没有的避雷成分</span>
              </div>
            </div>

            <!-- 已选择（含自定义） -->
            <div class="picked-wrap" v-if="selectedRiskyList.length">
              <div class="picked-title">
                <i class="fas fa-check-circle"></i>
                已加入避雷（{{ selectedRiskyList.length }}）
                <span class="picked-sub">点击标签可取消</span>
              </div>
              <div class="picked-tags">
                <span
                  class="picked-tag"
                  v-for="name in selectedRiskyList"
                  :key="name"
                  @click="removeRiskyByName(name)"
                  title="点击取消"
                >
                  {{ name }} <i class="fas fa-times"></i>
                </span>
              </div>
            </div>

            <!-- 搜索（仍然保留） -->
            <div class="risky-toolbar">
              <div class="risky-search">
                <i class="fas fa-search"></i>
                <input
                  v-model="riskySearch"
                  class="risky-search-input"
                  placeholder="搜索成分名/别名/标签，例如：酒精、香精..."
                />
              </div>
            </div>

            <!-- ✅ 物理泡泡池 -->
            <div class="risky-bubble-zone" ref="bubbleZone" v-loading="riskyLoading">
              <div
                v-for="item in physicsVisibleList"
                :key="item.id"
                ref="bubbleWrap"
                class="bubble-wrap"
                :data-id="item.id"
                @mouseenter="item.hover = true"
                @mouseleave="item.hover = false"
              >
                <!-- 内层负责 pop 动画，不与定位 transform 冲突 -->
                <div
                  class="bubble-shell"
                  :class="[{ popping: item.popping }, `lv-${normalizeLevel(item.riskLevel)}`]"
                  @click="popAndSelect(item)"
                >
                  <div class="bubble-glow"></div>

                  <!-- 泡泡内只显示名字 -->
                  <div class="bubble-name">{{ item.ingredientName }}</div>

                  <!-- hover 才出现风险图案 -->
                  <div class="risk-icons" :title="'风险等级：' + normalizeLevel(item.riskLevel)">
                    <i class="fas fa-exclamation-triangle"
                       v-for="n in normalizeLevel(item.riskLevel)"
                       :key="item.id + '-ri-' + n"></i>
                  </div>

                  <!-- 粒子 -->
                  <span
                    v-for="p in item.particles"
                    :key="p.k"
                    class="particle"
                    :style="{
                      '--dx': p.dx + 'px',
                      '--dy': p.dy + 'px',
                      '--d': p.d + 'ms',
                      '--s': p.s
                    }"
                  ></span>

                  <!-- tooltip（最高层 + hover 提升层级） -->
                  <div class="tooltip">
                    <div class="tip-title">
                      <i class="fas fa-exclamation-triangle"></i>
                      风险提示
                      <span class="tip-icons">
                        <i class="fas fa-exclamation-triangle"
                           v-for="n in normalizeLevel(item.riskLevel)"
                           :key="item.id + '-ti-' + n"></i>
                      </span>
                    </div>
                    <div class="tip-text">{{ item.reason || "该成分对敏感肌存在刺激或致敏风险（因人而异）" }}</div>
                    <div class="tip-tags" v-if="item.tags">
                      <span class="tip-tag" v-for="(t, idx) in splitTags(item.tags)" :key="idx">{{ t }}</span>
                    </div>
                    <div class="tip-hint">点击泡泡：戳破并加入输入框</div>
                  </div>
                </div>
              </div>

              <div class="empty-risky" v-if="!riskyLoading && physicsVisibleList.length === 0">
                <i class="fas fa-search"></i>
                <div class="e-title">没有找到匹配的成分</div>
                <div class="e-sub">
                  请确认后端接口确实返回数据（enabled=1）；必要时执行：UPDATE recommend_risky_ingredient SET enabled=1 WHERE enabled IS NULL;
                </div>
              </div>
            </div>

            <div class="mini-help">
              <i class="fas fa-lightbulb"></i>
              <span>泡泡会“缓慢漂移 + 回弹 + 互相避让”，鼠标悬停可看到风险图案与原因</span>
            </div>
          </el-form-item>
        </el-form>

        <!-- 冷启动解释 -->
        <div class="coldstart-card">
          <div class="coldstart-title">
            <i class="fas fa-snowflake"></i>
            <span>为您推荐</span>
          </div>
          <div class="coldstart-text">
            <div class="line">① 首次使用/未登录：我们先为你推荐热门好用的产品，优先选低致敏、更温和的哦</div>
            <div class="line">② 完善肤质信息后：根据你的肤质、敏感程度、想要的功效、需避开的成分，精准推荐适合你的产品</div>
            <div class="line">③ 后续升级：每一次推荐都会告诉你原因，比如匹配你的护肤需求、避开了禁忌成分，更透明安心</div>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "SkinAssessment",
  data() {
    return {
      saving: false,
      isLogin: false,
      userId: null,

      form: {
        skinType: "",
        sensitivityLevel: 3,
        preferredEffects: [],
        avoidedIngredients: "",
      },

      riskyLoading: false,
      riskyIngredientList: [],
      selectedRiskySet: new Set(),

      riskySearch: "",

      // 物理池参数
      zoneW: 0,
      zoneH: 0,
      rafId: null,
      lastT: 0,

      // 防止 input watcher 自己触发自己
      syncingInput: false,
    };
  },
  computed: {
    canSave() {
      return !!this.form.skinType && this.isLogin && !!this.userId;
    },
    selectedRiskyList() {
      // 让标签顺序更稳定：先数据库命中的，再自定义的
      const known = [];
      const unknown = [];
      const nameSet = this.selectedRiskySet;

      const knownNames = new Set(
        (this.riskyIngredientList || []).map(x => (x && x.ingredientName) ? String(x.ingredientName) : "")
      );

      nameSet.forEach(n => {
        if (knownNames.has(n)) known.push(n);
        else unknown.push(n);
      });

      return known.concat(unknown);
    },

    // 参与物理展示的泡泡：未被选中 & 匹配搜索
    physicsVisibleList() {
      let list = Array.isArray(this.riskyIngredientList) ? this.riskyIngredientList.slice() : [];

      // 搜索过滤（成分名 + alias + tags）
      const q = (this.riskySearch || "").trim().toLowerCase();
      if (q) {
        list = list.filter(x => {
          const a = (x.ingredientName || "").toLowerCase();
          const b = (x.alias || "").toLowerCase();
          const c = (x.tags || "").toLowerCase();
          return a.indexOf(q) !== -1 || b.indexOf(q) !== -1 || c.indexOf(q) !== -1;
        });
      }

      // 只展示未选中的（被戳破加入输入框后，从池子里消失）
      list = list.filter(x => !x.selected && x.visible !== false);

      return list;
    },
  },

  watch: {
    // ✅ 用户手动编辑输入框：自动同步 set + 泡泡恢复/消失 + 支持自定义成分
    "form.avoidedIngredients": function (val) {
      if (this.syncingInput) return;

      const arr = this.parseAvoidInput(val);
      const nextSet = new Set(arr);

      // 替换 selectedRiskySet
      this.selectedRiskySet = nextSet;

      // 同步泡泡 selected 状态
      for (let i = 0; i < this.riskyIngredientList.length; i++) {
        const it = this.riskyIngredientList[i];
        const name = it.ingredientName;
        it.selected = nextSet.has(name);
        if (!it.selected) {
          // 恢复到池子里时，重新显示 + 给个重新布局
          it.visible = true;
          it.popping = false;
          it.particles = [];
          // 若之前被 pop 隐藏过，恢复时重新发散初始速度更自然
          if (!it._inited) this.initOneBubblePhysics(it);
        }
      }
    },
  },

  created() {
    this.initUser();
    this.loadProfileIfExists().then(() => {
      this.loadRiskyIngredients();
    });
  },

  mounted() {
    this.$nextTick(() => {
      this.measureZone();
      window.addEventListener("resize", this.measureZone);
    });
  },

  beforeDestroy() {
    window.removeEventListener("resize", this.measureZone);
    this.stopPhysics();
  },

  methods: {
    normalizeLevel(v) {
      const n = Number(v);
      if (!isFinite(n) || n <= 0) return 1;
      return Math.max(1, Math.min(5, Math.floor(n)));
    },
    splitTags(tags) {
      if (!tags) return [];
      return String(tags)
        .split(/[,，;；\s]+/)
        .map(x => x.trim())
        .filter(Boolean)
        .slice(0, 6);
    },

    // 解析输入框（支持中英文逗号/分号/换行/空格）
    parseAvoidInput(val) {
      if (!val) return [];
      return String(val)
        .split(/[,，;；\n\r\t]+/)
        .map(s => s.trim())
        .filter(Boolean);
    },

    // ✅ 把 set 写回输入框（用来在点击泡泡/点标签取消时同步）
    syncSetToInput() {
      this.syncingInput = true;
      this.form.avoidedIngredients = Array.from(this.selectedRiskySet).join(",");
      this.$nextTick(() => {
        this.syncingInput = false;
      });
    },

    initUser() {
      const user = this.$store.state.user;
      this.isLogin = !!user;
      if (user) {
        // 优先取数字 user_id
        this.userId = user.user_id || user.userId || user.id;
        if (this.userId) {
          this.userId = String(this.userId); // 确保字符串
        }
      } else {
        this.userId = null;
      }
    },

    async loadProfileIfExists() {
      if (!this.isLogin || !this.userId) return;
      try {
        const rep = await this.$http.get("/api/recommend/profile/get", {  // 正确路径
          params: { userId: this.userId },  // 传递 userId 作为 query 参数
        });
        const p = rep && rep.data ? (rep.data.data || rep.data) : null;
        if (!p) return;

        this.form.skinType = p.skinType || "";
        this.form.sensitivityLevel = p.sensitivityLevel || 3;
        this.form.preferredEffects = p.preferredEffects ? String(p.preferredEffects).split(",") : [];
        this.form.avoidedIngredients = p.avoidedIngredients || "";

        const arr = this.parseAvoidInput(this.form.avoidedIngredients);
        this.selectedRiskySet = new Set(arr);
      } catch (e) {}
    },

    normalizeItem(raw) {
      const obj = raw || {};
      return {
        id: obj.id,
        ingredientName: obj.ingredientName || obj.ingredient_name || obj.name || "",
        riskLevel: obj.riskLevel || obj.risk_level || 1,
        reason: obj.reason || obj.riskReason || obj.risk_reason || "",
        enabled: obj.enabled,
        bobT: Math.random() * Math.PI * 2,
        bobW: 0.9 + Math.random() * 0.6,
        tags: obj.tags || "",
        alias: obj.alias || "",

        // 前端状态
        selected: false,
        popping: false,
        particles: [],
        hover: false,
        visible: true,

        // 物理参数
        x: 0, y: 0,
        vx: 0, vy: 0,
        r: 38,
        _inited: false,
      };
    },

    extractListFromResponse(resData) {
      if (!resData) return [];
      if (Array.isArray(resData.data)) return resData.data;
      if (Array.isArray(resData)) return resData;
      if (Array.isArray(resData.list)) return resData.list;
      if (resData.data && Array.isArray(resData.data.list)) return resData.data.list;
      return [];
    },

    async loadRiskyIngredients() {
      this.riskyLoading = true;
      try {
        const res = await this.$http.get("/api/recommend/ingredients/risky/enabled", {
          params: { enabled: 1 },
        });

        let list = this.extractListFromResponse(res && res.data ? res.data : null);
        if (!list.length && res && res.data && Array.isArray(res.data)) list = res.data;

        const normalized = list.map(x => this.normalizeItem(x));

        // 回填已选（来自输入框/画像）
        const selected = this.selectedRiskySet;
        normalized.forEach(it => {
          if (selected.has(it.ingredientName)) it.selected = true;
        });

        this.riskyIngredientList = normalized;

        // 初始化物理
        this.$nextTick(() => {
          this.measureZone();
          this.initPhysicsForVisible();
          this.startPhysics();
        });
      } catch (e) {
        console.error("加载不良成分失败", e);
        this.riskyIngredientList = [];
      } finally {
        this.riskyLoading = false;
      }
    },

    measureZone() {
      const el = this.$refs.bubbleZone;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      this.zoneW = Math.max(0, rect.width);
      this.zoneH = Math.max(0, rect.height);
    },

    // 根据名字长度估算半径（小泡泡，但稍有差异更自然）
    calcRadiusByName(name) {
      const len = (name || "").length;
      // 32~52
      return Math.max(32, Math.min(52, 30 + len * 2.2));
    },

    initOneBubblePhysics(it) {
      if (!it || it._inited) return;
      it.r = this.calcRadiusByName(it.ingredientName);

      // 初始随机位置（先随便放，后面会通过碰撞分离）
      it.x = it.r + Math.random() * Math.max(1, (this.zoneW - it.r * 2));
      it.y = it.r + Math.random() * Math.max(1, (this.zoneH - it.r * 2));

      // 缓慢横向漂移为主
      const base = 10; // px/s 更柔
      it.vx = (Math.random() < 0.5 ? -1 : 1) * (base + Math.random() * 8);
      it.vy = (-2 + Math.random() * 4); // 很小

      it._inited = true;
    },

    applyDomTransforms() {
      const els = this.$refs.bubbleWrap;
      if (!els || !els.length) return;

      // 建一个 id -> item 的 map
      const map = new Map();
      for (let i = 0; i < this.physicsVisibleList.length; i++) {
        const it = this.physicsVisibleList[i];
        map.set(String(it.id), it);
      }

      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        const id = el && el.dataset ? el.dataset.id : null;
        const it = id ? map.get(String(id)) : null;
        if (!it) continue;

        // ✅ 只动 transform：GPU 合成层，丝滑
        const x = it.x;
        const y = it.y + (it._bobY || 0);

        el.style.width = (it.r * 2) + "px";
        el.style.height = (it.r * 2) + "px";
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        el.style.zIndex = it.hover ? 999 : 10;
      }
    },


    initPhysicsForVisible() {
      const list = this.physicsVisibleList;
      for (let i = 0; i < list.length; i++) {
        this.initOneBubblePhysics(list[i]);
      }
      // 做一次“分离”，避免初始重叠太明显
      this.resolveOverlaps(list, 8);
    },

    startPhysics() {
      if (this.rafId) return;
      this.lastT = performance.now();
      const tick = (t) => {
        const dt = Math.min(0.032, Math.max(0.012, (t - this.lastT) / 1000));
        this.lastT = t;

        this.stepPhysics(dt);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    },

    stopPhysics() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    },

    stepPhysics(dt) {
      const list = this.physicsVisibleList;
      if (!list.length) return;
      if (!this.zoneW || !this.zoneH) this.measureZone();

      // 轻微阻尼 + 随机微扰（更像泡泡）
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        if (!it._inited) this.initOneBubblePhysics(it);

        // hover 时稍微慢一点，便于看 tooltip
        const slow = it.hover ? 0.55 : 1.0;

        it.vx *= (1 - 0.015);
        it.vy *= (1 - 0.015);

        // 微扰（非常小）
        // it.vx += (-1 + Math.random() * 2) * 0.25 * slow;
        // it.vy += (-1 + Math.random() * 2) * 0.18 * slow;

        it.x += it.vx * dt * slow;
        it.y += it.vy * dt * slow;

        it.bobT += dt * it.bobW;                 // 相位前进
        const bobY = Math.sin(it.bobT) * 6;      // 上下浮动幅度 6px（你可以调 4~10）
        it._bobY = bobY;                         // 存起来给 DOM 渲染用


        // 边界回弹（带一点能量损失）
        const bounce = 0.92;
        if (it.x - it.r < 0) { it.x = it.r; it.vx = Math.abs(it.vx) * bounce; }
        if (it.x + it.r > this.zoneW) { it.x = this.zoneW - it.r; it.vx = -Math.abs(it.vx) * bounce; }
        if (it.y - it.r < 0) { it.y = it.r; it.vy = Math.abs(it.vy) * bounce; }
        if (it.y + it.r > this.zoneH) { it.y = this.zoneH - it.r; it.vy = -Math.abs(it.vy) * bounce; }
      }

      // 泡泡互斥 / 避免重叠（13 个用 O(n^2) 很稳）
      this.resolveOverlaps(list, 1);
      this.applyDomTransforms();

    },

    resolveOverlaps(list, iterations) {
      const gap = 2;
      for (let k = 0; k < iterations; k++) {
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i], b = list[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
            const minDist = a.r + b.r + gap;

            if (dist < minDist) {
              const overlap = (minDist - dist);
              const nx = dx / dist;
              const ny = dy / dist;

              // 分离（各退一半）
              a.x -= nx * overlap * 0.5;
              a.y -= ny * overlap * 0.5;
              b.x += nx * overlap * 0.5;
              b.y += ny * overlap * 0.5;

              // 轻微速度调整（有“碰一下弹开”的感觉）
              const push = 6;
              a.vx -= nx * push;
              a.vy -= ny * push;
              b.vx += nx * push;
              b.vy += ny * push;
            }
          }
        }
      }
    },

    wrapStyle(item) {
      // hover 的泡泡提升层级，tooltip 永远不会被遮挡
      const z = item.hover ? 999 : 10;
      return {
        left: item.x + "px",
        top: item.y + "px",
        width: (item.r * 2) + "px",
        height: (item.r * 2) + "px",
        transform: "translate(-50%, -50%)",
        zIndex: z,
      };
    },

    makeParticles() {
      const count = 12;
      const arr = [];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 18 + Math.random() * 34;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        const d = 420 + Math.floor(Math.random() * 260);
        const s = (0.55 + Math.random() * 0.95).toFixed(2);
        arr.push({ k: Date.now() + "-" + i + "-" + Math.random(), dx, dy, d, s });
      }
      return arr;
    },

    // ✅ 点击泡泡：戳破动画 + 粒子 + 立刻写入输入框；动画结束后从池子消失
    popAndSelect(item) {
      if (!item || item.popping) return;

      // 立刻入 set + 立刻写入输入框（用户实感）
      item.selected = true;
      this.selectedRiskySet.add(item.ingredientName);
      this.syncSetToInput();

      // 戳破动画
      item.particles = this.makeParticles();
      item.popping = true;

      setTimeout(() => {
        item.popping = false;
        item.particles = [];
        item.visible = false; // 从池子里“消失”
      }, 650);
    },

    // ✅ 从标签取消：从 set 移除 + 写回输入框 + 泡泡恢复并重新初始化物理
    removeRiskyByName(name) {
      if (!name) return;

      this.selectedRiskySet.delete(name);
      this.syncSetToInput();

      // 如果这个 name 在数据库泡泡里，恢复泡泡
      for (let i = 0; i < this.riskyIngredientList.length; i++) {
        const it = this.riskyIngredientList[i];
        if (it.ingredientName === name) {
          it.selected = false;
          it.visible = true;
          it.popping = false;
          it.particles = [];
          it._inited = false;        // 重新给位置/速度
          this.initOneBubblePhysics(it);
          break;
        }
      }
    },

    async save() {
      if (!this.isLogin || !this.userId) {
        this.$message.warning("请先登录后再保存画像");
        this.toLogin();
        return;
      }
      if (!this.form.skinType) {
        this.$message.warning("请选择肤质类型");
        return;
      }

      this.saving = true;
      try {
        const arr = this.parseAvoidInput(this.form.avoidedIngredients);
        this.selectedRiskySet = new Set(arr);

        const avoided = Array.from(this.selectedRiskySet).join(",");
        this.syncingInput = true;
        this.form.avoidedIngredients = avoided;
        this.$nextTick(() => { this.syncingInput = false; });

        const payload = {
          userId: this.userId, // 直接使用字符串数字
          skinType: this.form.skinType,
          sensitivityLevel: this.form.sensitivityLevel,
          preferredEffects: (this.form.preferredEffects || []).join(","),
          avoidedIngredients: avoided,
        };

        await this.$http.post("/api/recommend/profile/save", payload);
        this.$message.success("画像保存成功");
        // 主动刷新 store
        await this.$store.dispatch("loadUserSkinProfile");
        this.$router.push({ path: "/RecommendHome" });
      } catch (e) {
        this.$message.error("保存失败，请重试");
      } finally {
        this.saving = false;
      }
    },

    backToRecommend() {
      this.$router.push({ path: "/RecommendHome" });
    },
    toLogin() {
      this.$router.push({ path: "/loginForm" });
    },
  },
};
</script>

<style>
/* 基础 */
.assess-container{
  margin:0;
  padding:0;
  min-height:100%;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  user-select:none;
  height:85vh;
  overflow:auto;
  font-family: "Nunito Sans","PingFang SC","Microsoft YaHei",sans-serif;
}
.assess-container::-webkit-scrollbar{ width:8px; }
.assess-container::-webkit-scrollbar-thumb{
  background: linear-gradient(180deg, #FFB6C1, #FF8FA3);
  border-radius:4px;
}
.assess-container::-webkit-scrollbar-track{ background:#FFF5F7; }

.assess-hero{
  background:#fff;
  border-bottom:1px solid #FFE4E9;
  box-shadow:0 4px 16px rgba(255,182,193,.10);
}
.assess-hero-inner{
  max-width:1000px;
  margin:0 auto;
  padding:22px 24px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:14px;
}
.hero-title{ display:flex; align-items:flex-start; gap:12px; }
.hero-title i{ font-size:26px; color:#FF8FA3; margin-top:6px; }
.hero-title h1{ margin:0; font-size:22px; font-weight:900; color:#5D4037; }
.hero-title p{ margin:6px 0 0 0; color:#A1887F; font-size:12px; font-weight:800; }

.hero-actions{ display:flex; gap:10px; }
.primary-btn,.ghost-btn,.mini-btn{
  border-radius:22px;
  padding:10px 16px;
  font-size:13px;
  font-weight:900;
  cursor:pointer;
  transition:all .25s ease;
  display:inline-flex;
  align-items:center;
  gap:8px;
}
.primary-btn{
  border:none;
  color:#fff;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  box-shadow:0 6px 20px rgba(255,143,163,.25);
}
.primary-btn:disabled{ opacity:.6; cursor:not-allowed; }
.ghost-btn{
  background:#FFF9FA;
  border:2px solid #FFE4E9;
  color:#FF8FA3;
}
.ghost-btn:hover{ border-color:#FFB6C1; background:#FFF5F7; }

.assess-body{ max-width:1000px; margin:0 auto; padding:18px 24px 26px; }

.trust-bar{
  display:grid;
  grid-template-columns: repeat(3, 1fr);
  gap:14px;
  margin: 14px 0 16px 0;
}
.trust-item{
  background:#fff;
  border:2px solid #FFE4E9;
  border-radius:18px;
  padding:14px;
  box-shadow:0 10px 24px rgba(255,143,163,.08);
}
.trust-item i{ color:#FF8FA3; font-size:18px; }
.t-title{ margin-top:6px; font-weight:900; color:#5D4037; }
.t-desc{ margin-top:4px; font-size:12px; color:#A1887F; font-weight:800; line-height:1.6; }

.panel{
  background:#fff;
  border-radius:20px;
  border:2px solid #FFE4E9;
  box-shadow:0 10px 28px rgba(255,143,163,.10);
  padding:18px;
}
.panel-title{
  display:flex; align-items:center; gap:10px;
  font-weight:900; color:#5D4037;
  margin-bottom:12px;
}
.panel-title i{ color:#FF8FA3; }

.login-tip{
  display:flex; align-items:center; gap:10px;
  padding:10px 12px;
  background:#FFF9FA;
  border:2px solid #FFE4E9;
  border-radius:16px;
  color:#A1887F;
  font-size:12px;
  font-weight:800;
  margin-bottom:14px;
}
.login-tip i{ color:#FF8FA3; }
.mini-btn{
  padding:6px 12px;
  font-size:12px;
  background:#fff;
  border:2px solid #FFE4E9;
  color:#FF8FA3;
}
.mini-btn:hover{ border-color:#FFB6C1; background:#FFF5F7; }

/* element-ui 深度 */
.form >>> .el-input__inner,
.form >>> .el-select .el-input__inner,
.form >>> .el-textarea__inner{
  border-radius:14px;
  border:2px solid #FFE4E9;
}
.form >>> .el-input__inner:focus,
.form >>> .el-textarea__inner:focus{
  border-color:#FFB6C1;
}
.form >>> .el-rate__icon{ font-size:20px; }

.mini-help{
  margin-top:8px;
  font-size:11px;
  color:#A1887F;
  display:flex;
  gap:8px;
  align-items:center;
  font-weight:800;
}
.mini-help i{ color:#FF8FA3; }

.avoid-input-wrap{ margin-bottom: 12px; }

/* picked */
.picked-wrap{
  border:2px solid #FFE4E9;
  background:#FFF9FA;
  border-radius:18px;
  padding:12px;
  margin-bottom:12px;
}
.picked-title{
  display:flex;
  align-items:center;
  gap:8px;
  color:#5D4037;
  font-weight:900;
  font-size:13px;
}
.picked-title i{ color:#FF8FA3; }
.picked-sub{
  margin-left:8px;
  color:#A1887F;
  font-weight:800;
  font-size:12px;
}
.picked-tags{
  margin-top:10px;
  display:flex;
  flex-wrap:wrap;
  gap:10px;
}
.picked-tag{
  display:inline-flex;
  align-items:center;
  gap:8px;
  padding:8px 12px;
  border-radius:999px;
  background:#fff;
  border:2px solid #FFE4E9;
  color:#FF6F92;
  font-weight:900;
  font-size:12px;
  cursor:pointer;
  transition:all .2s ease;
}
.picked-tag:hover{
  border-color:#FFB6C1;
  transform: translateY(-1px);
}
.picked-tag i{ font-size:12px; }

/* toolbar */
.risky-toolbar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  margin-bottom:12px;
}
.risky-search{
  flex:1;
  display:flex;
  align-items:center;
  gap:10px;
  padding:10px 12px;
  border-radius:16px;
  border:2px solid #FFE4E9;
  background:#fff;
}
.risky-search i{ color:#FF8FA3; }
.risky-search-input{
  flex:1;
  border:none;
  outline:none;
  font-size:13px;
  color:#5D4037;
  background:transparent;
}

/* ✅ 物理泡泡池 */
.risky-bubble-zone{
  position: relative;
  height:440px;
  padding: 14px;
  border-radius:20px;
  background: linear-gradient(180deg, #FFF9FA 0%, #FFFFFF 100%);
  border:2px dashed #FFE4E9;
  overflow: hidden;
}

/* 外层负责定位 */
.bubble-wrap{
  position:absolute;
  left:0;
  top:0;
  pointer-events:auto;
}

/* 内层负责“玻璃泡泡 + 戳破” */
.bubble-shell{
  position:relative;
  width: 100%;
  height: 100%;
  border-radius: 999px;
  cursor:pointer;
  border: 1.6px solid rgba(255, 182, 193, 0.65);
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow:
    0 10px 22px rgba(255, 143, 163, 0.12),
    inset 0 1px 0 rgba(255,255,255,0.55);
  transition: box-shadow .18s ease, border-color .18s ease;
  display:flex;
  align-items:center;
  justify-content:center;
  padding: 0 10px;
}
.bubble-shell:hover{
  box-shadow:
    0 16px 34px rgba(255, 143, 163, 0.18),
    inset 0 1px 0 rgba(255,255,255,0.65);
  border-color: rgba(255, 143, 163, 0.75);
}

/* 光晕 */
.bubble-glow{
  position:absolute;
  left: 10px;
  top: 10px;
  width: 36px;
  height: 14px;
  border-radius: 999px;
  background: rgba(255,255,255,0.55);
  transform: rotate(-12deg);
  pointer-events:none;
}

/* 名字 */
.bubble-name{
  font-weight:900;
  color:#5D4037;
  font-size:12px;
  white-space: nowrap;
  overflow:hidden;
  text-overflow: ellipsis;
  max-width: 110px;
}

/* hover 才出现风险图案 */
.risk-icons{
  position:absolute;
  top: -10px;
  right: -8px;
  display:flex;
  gap:3px;
  padding:6px 8px;
  border-radius:999px;
  background: rgba(255,255,255,.94);
  border: 1.6px solid #FFE4E9;
  box-shadow: 0 10px 20px rgba(255, 143, 163, 0.12);
  opacity: 0;
  transform: translateY(6px);
  transition: all .16s ease;
  pointer-events:none;
}
.risk-icons i{
  font-size:11px;
  color:#FF6F92;
}
.bubble-shell:hover .risk-icons{
  opacity:1;
  transform: translateY(0);
}

/* 风险等级微区分 */
.bubble-shell.lv-2{ border-color: rgba(255, 143, 163, 0.70); }
.bubble-shell.lv-3{ border-color: rgba(255, 111, 146, 0.78); }
.bubble-shell.lv-4{ border-color: rgba(255, 80, 130, 0.86); }
.bubble-shell.lv-5{ border-color: rgba(240, 60, 110, 0.92); }

// 泡泡顺滑关键
.bubble-wrap{
  position:absolute;
  left:0;
  top:0;
  will-change: transform;
}


/* ✅ 戳破：scale+opacity（内层动画，不冲突定位） */
.bubble-shell.popping{
  animation: bubblePop 0.62s ease forwards;
}
@keyframes bubblePop{
  0%{ transform: scale(1); opacity:1; }
  35%{ transform: scale(1.08); opacity:0.98; }
  100%{ transform: scale(0.65); opacity:0; }
}

/* 粒子 */
.particle{
  position:absolute;
  left: 50%;
  top: 50%;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 182, 193, 0.85);
  box-shadow: 0 0 0 2px rgba(255,255,255,0.35);
  transform: translate(-50%, -50%) scale(var(--s));
  opacity:0;
  pointer-events:none;
}
.bubble-shell.popping .particle{
  opacity:1;
  animation: burst var(--d) ease-out forwards;
}
@keyframes burst{
  0%{ transform: translate(-50%, -50%) scale(var(--s)); opacity: 1; }
  100%{ transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(calc(var(--s) * 0.75)); opacity: 0; }
}


/* ✅ tooltip：层级最高 */
.tooltip{
  position:absolute;
  left: 0;
  top: 56px;
  width: 260px;
  padding: 12px;
  border-radius: 16px;
  background: rgba(255,255,255,.98);
  border: 2px solid #FFE4E9;
  box-shadow: 0 18px 40px rgba(255, 143, 163, 0.18);
  opacity:0;
  transform: translateY(8px);
  pointer-events:none;
  transition: all .18s ease;
  z-index: 99999;
}
.bubble-shell:hover .tooltip{
  opacity:1;
  transform: translateY(0);
}
.tip-title{
  font-weight:900;
  color:#5D4037;
  display:flex;
  align-items:center;
  gap:8px;
}
.tip-title i{ color:#FF8FA3; }
.tip-icons{
  margin-left: 8px;
  display:flex;
  gap:4px;
}
.tip-icons i{ color:#FF6F92; font-size:12px; }
.tip-text{
  margin-top:8px;
  color:#A1887F;
  font-size:12px;
  line-height:1.6;
  font-weight:800;
}
.tip-tags{
  margin-top:10px;
  display:flex;
  flex-wrap:wrap;
  gap:8px;
}
.tip-tag{
  font-size:11px;
  font-weight:900;
  color:#FF6F92;
  border:1px solid #FFE4E9;
  background:#FFF9FA;
  padding:4px 8px;
  border-radius:999px;
}
.tip-hint{
  margin-top:10px;
  font-size:11px;
  font-weight:800;
  color:#A1887F;
}

/* empty */
.empty-risky{
  position:absolute;
  left:0; right:0; top:0; bottom:0;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:6px;
  color:#A1887F;
  padding: 0 20px;
  text-align:center;
}
.empty-risky i{ color:#FFB6C1; font-size:22px; }
.e-title{ font-weight:900; color:#5D4037; }
.e-sub{ font-size:12px; font-weight:800; line-height:1.6; }

.coldstart-card{
  margin-top:16px;
  background:#FFF9FA;
  border:2px solid #FFE4E9;
  border-radius:18px;
  padding:14px;
}
.coldstart-title{
  display:flex;
  align-items:center;
  gap:10px;
  font-weight:900;
  color:#5D4037;
}
.coldstart-title i{ color:#FF8FA3; }
.coldstart-text{
  margin-top:10px;
  color:#A1887F;
  font-size:12px;
  line-height:1.8;
  font-weight:800;
}
.coldstart-text .line{ margin:4px 0; }

@media (max-width: 900px){
  .trust-bar{ grid-template-columns:1fr; }
  .risky-bubble-zone{ height: 380px; }
  .tooltip{ width: 240px; }
}
</style>
