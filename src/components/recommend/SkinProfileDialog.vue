<template>
  <el-dialog
    :visible.sync="innerVisible"
    width="520px"
    :close-on-click-modal="false"
    :show-close="true"
    custom-class="profile-dialog"
    @close="onClose"
  >
    <div slot="title" class="dialog-title">
      <i class="fas fa-sliders-h"></i>
      <span>完善您的皮肤画像</span>
    </div>

    <div class="dialog-sub">
      填完这一步，能按你的肤质、敏感风险、功效偏好给出更准确的推荐噢～
    </div>

    <el-form :model="form" label-width="100px" class="form">
      <el-form-item label="肤质类型">
        <el-select v-model="form.skinType" placeholder="请选择">
          <el-option label="干皮" value="干皮"></el-option>
          <el-option label="油皮" value="油皮"></el-option>
          <el-option label="混合" value="混合"></el-option>
          <el-option label="敏感" value="敏感"></el-option>
        </el-select>
      </el-form-item>

      <el-form-item label="敏感程度">
        <el-rate
          v-model="form.sensitivityLevel"
          :max="5"
          show-score
          score-template="{value} 分"
        />
      </el-form-item>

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
      </el-form-item>

      <el-form-item label="避雷成分">
        <el-input
          v-model="form.avoidedIngredients"
          placeholder="用逗号分隔：香精,苯氧乙醇,甲基异噻唑啉酮..."
          clearable
        />
        <div class="mini-help">
          <i class="fas fa-lightbulb"></i>
          <span>建议填你已知会过敏/不耐受的成分关键词</span>
        </div>
      </el-form-item>
    </el-form>

    <div slot="footer" class="footer">
      <button class="ghost-btn" @click="innerVisible=false">稍后再说</button>
      <button class="primary-btn" :disabled="saving" @click="save">
        <i class="fas fa-check"></i>
        保存画像
      </button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  name: "SkinProfileDialog",
  props: {
    visible: { type: Boolean, default: false },
    userId: { type: [Number, String], default: null },
  },
  data() {
    return {
      innerVisible: false,
      saving: false,
      form: {
        userId: null,
        skinType: "",
        sensitivityLevel: 3,
        preferredEffects: [],
        avoidedIngredients: "",
      },
    };
  },
  watch: {
    visible: {
      immediate: true,
      handler(v) {
        this.innerVisible = v;
        if (v) this.init();
      },
    },
    innerVisible(v) {
      this.$emit("update:visible", v);
    },
  },
  methods: {
    async init() {
      // 绑定 userId
      this.form.userId = this.userId;

      // 如果用户已有画像，回填
      if (!this.userId) return;
      try {
        const rep = await this.$http.get(`/api/recommend/profile/${this.userId}`);
        if (rep.data) {
          const p = rep.data;
          this.form.skinType = p.skinType || "";
          this.form.sensitivityLevel = p.sensitivityLevel || 3;
          this.form.preferredEffects = p.preferredEffects ? p.preferredEffects.split(",") : [];
          this.form.avoidedIngredients = p.avoidedIngredients || "";
        }
      } catch (e) {
        // 回填失败不阻断填写
      }
    },

    async save() {
      if (!this.form.userId) {
        this.$message.warning("请先登录");
        return;
      }
      if (!this.form.skinType) {
        this.$message.warning("请选择肤质类型");
        return;
      }

      this.saving = true;
      try {
        const payload = {
          userId: Number(this.form.userId),
          skinType: this.form.skinType,
          sensitivityLevel: this.form.sensitivityLevel,
          preferredEffects: (this.form.preferredEffects || []).join(","),
          avoidedIngredients: this.form.avoidedIngredients || "",
        };
        await this.$http.post(`/api/recommend/profile/save`, payload);
        this.$message.success("保存成功");
        this.innerVisible = false;
        this.$emit("saved");
      } catch (e) {
        this.$message.error("保存失败，请重试");
      } finally {
        this.saving = false;
      }
    },

    onClose() {
      // 关闭时不清空，保留用户输入体验更好
    },
  },
};
</script>

<style scoped>
.dialog-title {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #5D4037;
  font-weight: 800;
}
.dialog-title i {
  color: #FF8FA3;
}
.dialog-sub {
  margin: 4px 0 14px 0;
  color: #A1887F;
  font-size: 12px;
  padding: 10px 12px;
  border-radius: 14px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
}

.form >>> .el-input__inner,
.form >>> .el-select .el-input__inner {
  border-radius: 14px;
  border: 2px solid #FFE4E9;
}
.form >>> .el-input__inner:focus {
  border-color: #FFB6C1;
}
.form >>> .el-rate__icon {
  font-size: 20px;
}

.mini-help {
  margin-top: 8px;
  font-size: 11px;
  color: #A1887F;
  display: flex;
  gap: 8px;
  align-items: center;
}
.mini-help i {
  color: #FF8FA3;
}

.footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.primary-btn, .ghost-btn {
  border-radius: 22px;
  padding: 10px 18px;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
  transition: all .25s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.primary-btn {
  border: none;
  color: #fff;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  box-shadow: 0 6px 20px rgba(255, 143, 163, 0.25);
}
.primary-btn:disabled {
  opacity: .6;
  cursor: not-allowed;
}
.ghost-btn {
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  color: #FF8FA3;
}
.ghost-btn:hover {
  border-color: #FFB6C1;
  background: #FFF5F7;
}
</style>

<style>
/* 给 dialog 加整体软萌外观（非 scoped） */
.profile-dialog {
  border-radius: 20px !important;
  overflow: hidden;
  border: 2px solid #FFE4E9;
  box-shadow: 0 10px 38px rgba(255, 143, 163, 0.16);
}
.profile-dialog .el-dialog__header {
  background: linear-gradient(135deg, #FFFAF5 0%, #FFF5F0 100%);
  border-bottom: 1px solid #FFE4E9;
}
.profile-dialog .el-dialog__body {
  background: #fff;
}
.profile-dialog .el-dialog__footer {
  background: #fff;
  border-top: 1px solid #FFE4E9;
}
</style>
