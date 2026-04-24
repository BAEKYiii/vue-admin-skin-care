<template>
  <div class="recommend-dashboard">
    <section class="dashboard-header">
      <div class="header-left">
        <div class="page-title">
          <i class="fas fa-magic"></i>
          <span>推荐系统数据面板</span>
        </div>
        <div class="page-desc">
          围绕用户画像、偏好功效、推荐商品池与推荐行为链路，对推荐模块进行可视化分析
        </div>
      </div>

      <div class="header-right">
        <el-button type="primary" size="small" icon="el-icon-refresh" @click="loadDashboard">
          刷新数据
        </el-button>
      </div>
    </section>

    <section class="overview-section">
      <div class="overview-card card-pink">
        <div class="icon"><i class="fas fa-users"></i></div>
        <div class="content">
          <div class="label">用户总数</div>
          <div class="value">{{ overview.totalUsers || 0 }}</div>
        </div>
      </div>

      <div class="overview-card card-purple">
        <div class="icon"><i class="fas fa-id-card-alt"></i></div>
        <div class="content">
          <div class="label">已建画像用户</div>
          <div class="value">{{ overview.profileUsers || 0 }}</div>
        </div>
      </div>

      <div class="overview-card card-orange">
        <div class="icon"><i class="fas fa-percentage"></i></div>
        <div class="content">
          <div class="label">画像覆盖率</div>
          <div class="value">{{ formatPercent(overview.profileCoverage) }}</div>
        </div>
      </div>

      <div class="overview-card card-mint">
        <div class="icon"><i class="fas fa-box-open"></i></div>
        <div class="content">
          <div class="label">可推荐商品数</div>
          <div class="value">{{ overview.totalSaleProducts || 0 }}</div>
        </div>
      </div>

      <div class="overview-card card-peach">
        <div class="icon"><i class="fas fa-flask"></i></div>
        <div class="content">
          <div class="label">成分完整商品</div>
          <div class="value">{{ overview.ingredientsReadyProducts || 0 }}</div>
        </div>
      </div>

      <div class="overview-card card-blue">
        <div class="icon"><i class="fas fa-check-circle"></i></div>
        <div class="content">
          <div class="label">推荐就绪商品</div>
          <div class="value">{{ overview.recommendReadyProducts || 0 }}</div>
        </div>
      </div>

      <div class="overview-card card-gold">
        <div class="icon"><i class="fas fa-fire"></i></div>
        <div class="content">
          <div class="label">高热度商品</div>
          <div class="value">{{ overview.hotRecommendProducts || 0 }}</div>
        </div>
      </div>

      <div class="overview-card card-lilac">
        <div class="icon"><i class="fas fa-tags"></i></div>
        <div class="content">
          <div class="label">功效信息完整</div>
          <div class="value">{{ overview.effectReadyProducts || 0 }}</div>
        </div>
      </div>
    </section>

    <section class="charts-grid">
      <div class="chart-card">
        <div class="chart-title">
          <i class="fas fa-user-circle"></i>
          <span>用户肤质分布</span>
        </div>
        <div ref="skinChart" class="chart-box"></div>
      </div>

      <div class="chart-card">
        <div class="chart-title">
          <i class="fas fa-shield-alt"></i>
          <span>敏感度等级分布</span>
        </div>
        <div ref="sensitivityChart" class="chart-box"></div>
      </div>

      <div class="chart-card wide-card">
        <div class="chart-title">
          <i class="fas fa-star"></i>
          <span>用户偏好功效 Top10</span>
        </div>
        <div ref="effectsChart" class="chart-box"></div>
      </div>

      <div class="chart-card">
        <div class="chart-title">
          <i class="fas fa-th-large"></i>
          <span>推荐商品分类分布（Top20）</span>
        </div>
        <div ref="typeChart" class="chart-box"></div>
      </div>

      <div class="chart-card">
        <div class="chart-title">
          <i class="fas fa-filter"></i>
          <span>推荐链路转化</span>
        </div>
        <div ref="funnelChart" class="chart-box"></div>
      </div>

      <div class="chart-card wide-card">
        <div class="chart-title">
          <i class="fas fa-crown"></i>
          <span>推荐品牌热度 Top10</span>
        </div>
        <div ref="brandChart" class="chart-box"></div>
      </div>
    </section>
  </div>
</template>

<script>
import * as echarts from "echarts";

export default {
  name: "RecommendDashboard",
  data() {
    return {
      loading: false,
      overview: {},
      skinTypeDistribution: [],
      sensitivityDistribution: [],
      preferredEffectsTop: [],
      recommendTypeDistribution: [],
      brandTop: [],
      recommendFunnelData: [],

      skinChart: null,
      sensitivityChart: null,
      effectsChart: null,
      typeChart: null,
      funnelChart: null,
      brandChart: null
    };
  },
  mounted() {
    this.initCharts();
    this.loadDashboard();
    window.addEventListener("resize", this.handleResize);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.handleResize);
    this.disposeCharts();
  },
  methods: {
    formatPercent(val) {
      const n = Number(val || 0);
      return n.toFixed(2) + "%";
    },

    async loadDashboard() {
      this.loading = true;
      try {
        const res = await this.$http.get("/view/recommend/dashboard");
        if (res.data && res.data.code === 200) {
          const data = res.data.data || {};
          this.overview = data.overview || {};
          this.skinTypeDistribution = (data.skinTypeDistribution || []).filter(i => i.value > 0);
          this.sensitivityDistribution = (data.sensitivityDistribution || []).filter(i => i.value > 0);
          this.preferredEffectsTop = (data.preferredEffectsTop || []).filter(i => i.value > 0);
          this.recommendTypeDistribution = (data.recommendTypeDistribution || []).filter(i => i.value > 0);
          this.brandTop = (data.brandTop || []).filter(i => i.value > 0);
          this.recommendFunnelData = (data.recommendFunnelData || []).filter(i => i.value >= 0);

          this.$nextTick(() => {
            this.renderSkinChart();
            this.renderSensitivityChart();
            this.renderEffectsChart();
            this.renderTypeChart();
            this.renderFunnelChart();
            this.renderBrandChart();
          });
        } else {
          this.$message.error(res.data.msg || "推荐面板加载失败");
        }
      } catch (e) {
        console.error(e);
        this.$message.error("推荐面板加载失败");
      } finally {
        this.loading = false;
      }
    },

    initCharts() {
      this.skinChart = echarts.init(this.$refs.skinChart);
      this.sensitivityChart = echarts.init(this.$refs.sensitivityChart);
      this.effectsChart = echarts.init(this.$refs.effectsChart);
      this.typeChart = echarts.init(this.$refs.typeChart);
      this.funnelChart = echarts.init(this.$refs.funnelChart);
      this.brandChart = echarts.init(this.$refs.brandChart);
    },

    disposeCharts() {
      if (this.skinChart) this.skinChart.dispose();
      if (this.sensitivityChart) this.sensitivityChart.dispose();
      if (this.effectsChart) this.effectsChart.dispose();
      if (this.typeChart) this.typeChart.dispose();
      if (this.funnelChart) this.funnelChart.dispose();
      if (this.brandChart) this.brandChart.dispose();
    },

    handleResize() {
      if (this.skinChart) this.skinChart.resize();
      if (this.sensitivityChart) this.sensitivityChart.resize();
      if (this.effectsChart) this.effectsChart.resize();
      if (this.typeChart) this.typeChart.resize();
      if (this.funnelChart) this.funnelChart.resize();
      if (this.brandChart) this.brandChart.resize();
    },

    renderSkinChart() {
      const option = {
        tooltip: { trigger: "item" },
        legend: {
          bottom: 0,
          textStyle: { color: "#8b6f69" }
        },
        color: ["#FFB6C1", "#98D8C8", "#FFCC80", "#D4A5FF", "#87CEEB", "#F7C6C7"],
        series: [
          {
            name: "肤质分布",
            type: "pie",
            radius: ["35%", "68%"],
            center: ["50%", "45%"],
            itemStyle: {
              borderRadius: 10,
              borderColor: "#fff",
              borderWidth: 2
            },
            label: {
              formatter: "{b}\n{d}%"
            },
            data: this.skinTypeDistribution
          }
        ]
      };
      this.skinChart.setOption(option);
    },

    renderSensitivityChart() {
      const xData = this.sensitivityDistribution.map(i => i.name);
      const yData = this.sensitivityDistribution.map(i => i.value);

      const option = {
        tooltip: { trigger: "axis" },
        grid: {
          left: "8%",
          right: "6%",
          top: "12%",
          bottom: "10%",
          containLabel: true
        },
        xAxis: {
          type: "category",
          data: xData,
          axisLine: { lineStyle: { color: "#f2cfd6" } },
          axisLabel: { color: "#8b6f69" }
        },
        yAxis: {
          type: "value",
          axisLine: { show: false },
          splitLine: {
            lineStyle: {
              color: "#f9e8ec",
              type: "dashed"
            }
          },
          axisLabel: { color: "#8b6f69" }
        },
        series: [
          {
            type: "bar",
            data: yData,
            barWidth: "42%",
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "#FFB6C1" },
                { offset: 1, color: "#FF8FA3" }
              ]),
              borderRadius: [10, 10, 0, 0]
            }
          }
        ]
      };
      this.sensitivityChart.setOption(option);
    },

    renderEffectsChart() {
      const list = [...this.preferredEffectsTop].reverse();
      const yData = list.map(i => i.name);
      const xData = list.map(i => i.value);

      const option = {
        tooltip: { trigger: "axis", axisPointer: { type: "shadow" } },
        grid: {
          left: "14%",
          right: "8%",
          top: "10%",
          bottom: "8%",
          containLabel: true
        },
        xAxis: {
          type: "value",
          axisLine: { show: false },
          splitLine: {
            lineStyle: { color: "#f8e6eb", type: "dashed" }
          },
          axisLabel: { color: "#8b6f69" }
        },
        yAxis: {
          type: "category",
          data: yData,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: "#6e5a56" }
        },
        series: [
          {
            type: "bar",
            data: xData,
            barWidth: 18,
            itemStyle: {
              borderRadius: 999,
              color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
                { offset: 0, color: "#ffcb8f" },
                { offset: 1, color: "#ffe3d1" }
              ])
            },
            label: {
              show: true,
              position: "right",
              color: "#7d6460"
            }
          }
        ]
      };
      this.effectsChart.setOption(option);
    },

    renderTypeChart() {
      const raw = [...this.recommendTypeDistribution].sort((a, b) => b.value - a.value);
      const top20 = raw.slice(0, 20);
      const otherSum = raw.slice(20).reduce((sum, item) => sum + Number(item.value || 0), 0);

      const finalData = otherSum > 0
        ? [...top20, { name: "其他", value: otherSum }]
        : top20;

      const option = {
        tooltip: { trigger: "item" },
        legend: {
          type: "scroll",
          bottom: 0,
          textStyle: { color: "#8b6f69" },
          pageTextStyle: { color: "#8b6f69" }
        },
        color: [
          "#98D8C8", "#FFCC80", "#D4A5FF", "#87CEEB", "#FFB6C1",
          "#F5C1A8", "#C7E9B4", "#FF9EB5", "#9FD3C7", "#C8A2FF",
          "#FFC38A", "#7FC8F8", "#F7A8B8", "#9BE7C4", "#E0BBE4",
          "#FFD6A5", "#A0E7E5", "#B4F8C8", "#FBE7C6", "#CDB4DB",
          "#D9ED92"
        ],
        series: [
          {
            type: "pie",
            radius: ["26%", "68%"],
            center: ["50%", "43%"],
            roseType: "area",
            itemStyle: {
              borderRadius: 8
            },
            label: {
              show: true,
              formatter: "{b}"
            },
            labelLine: {
              length: 12,
              length2: 10
            },
            data: finalData
          }
        ]
      };

      this.typeChart.setOption(option);
    },

    renderFunnelChart() {
      const maxVal = Math.max(...this.recommendFunnelData.map(i => Number(i.value || 0)), 1);

      const option = {
        tooltip: {
          trigger: "item",
          formatter: "{b} : {c}"
        },
        series: [
          {
            name: "推荐链路",
            type: "funnel",
            left: "10%",
            top: 20,
            bottom: 20,
            width: "80%",
            min: 0,
            max: maxVal,
            minSize: "20%",
            maxSize: "100%",
            sort: "descending",
            gap: 8,
            label: {
              show: true,
              position: "inside",
              color: "#fff",
              formatter: "{b}\n{c}"
            },
            labelLine: {
              length: 10,
              lineStyle: {
                width: 1,
                type: "solid"
              }
            },
            itemStyle: {
              borderColor: "#fff",
              borderWidth: 2
            },
            color: ["#FF8FA3", "#FFB6C1", "#FFCC80", "#98D8C8", "#87CEEB"],
            emphasis: {
              label: {
                fontSize: 16
              }
            },
            data: this.recommendFunnelData
          }
        ]
      };

      this.funnelChart.setOption(option);
    },

    renderBrandChart() {
      const xData = this.brandTop.map(i => i.name);
      const yData = this.brandTop.map(i => i.value);

      const option = {
        tooltip: { trigger: "axis" },
        grid: {
          left: "8%",
          right: "6%",
          top: "12%",
          bottom: "18%",
          containLabel: true
        },
        xAxis: {
          type: "category",
          data: xData,
          axisLine: { lineStyle: { color: "#f2cfd6" } },
          axisLabel: {
            color: "#8b6f69",
            interval: 0,
            rotate: 25
          }
        },
        yAxis: {
          type: "value",
          splitLine: {
            lineStyle: {
              color: "#f9e8ec",
              type: "dashed"
            }
          },
          axisLabel: { color: "#8b6f69" }
        },
        series: [
          {
            name: "收藏热度",
            type: "bar",
            data: yData,
            barWidth: "38%",
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "#D4A5FF" },
                { offset: 1, color: "#B784F7" }
              ]),
              borderRadius: [10, 10, 0, 0]
            }
          },
          {
            name: "趋势线",
            type: "line",
            data: yData,
            smooth: true,
            symbol: "circle",
            symbolSize: 8,
            itemStyle: {
              color: "#FF8FA3"
            },
            lineStyle: {
              width: 3,
              color: "#FF8FA3"
            }
          }
        ]
      };
      this.brandChart.setOption(option);
    }
  }
};
</script>

<style scoped>
.recommend-dashboard {
  min-height: 100%;
  padding: 24px;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

.dashboard-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
  padding: 22px 24px;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 8px 24px rgba(255, 182, 193, 0.12);
}

.page-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  font-weight: 800;
  color: #5D4037;
}

.page-title i {
  color: #FF8FA3;
}

.page-desc {
  margin-top: 8px;
  color: #A1887F;
  font-size: 14px;
}

.overview-section {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 22px;
}

.overview-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 18px;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 6px 18px rgba(255, 182, 193, 0.08);
  transition: all .25s ease;
}

.overview-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(255, 182, 193, 0.14);
}

.overview-card .icon {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.overview-card .icon i {
  color: #fff;
  font-size: 22px;
}

.overview-card .content {
  min-width: 0;
}

.overview-card .label {
  font-size: 13px;
  color: #A1887F;
}

.overview-card .value {
  margin-top: 6px;
  font-size: 24px;
  font-weight: 800;
  color: #5D4037;
}

.card-pink .icon { background: linear-gradient(135deg, #FFB6C1, #FF8FA3); }
.card-purple .icon { background: linear-gradient(135deg, #D4A5FF, #B784F7); }
.card-orange .icon { background: linear-gradient(135deg, #FFCC80, #FFB347); }
.card-mint .icon { background: linear-gradient(135deg, #98D8C8, #72C7B5); }
.card-peach .icon { background: linear-gradient(135deg, #F7B7A3, #F39C7A); }
.card-blue .icon { background: linear-gradient(135deg, #87CEEB, #69B8DA); }
.card-gold .icon { background: linear-gradient(135deg, #FFC86A, #FF9F43); }
.card-lilac .icon { background: linear-gradient(135deg, #C9A7EB, #A97BDD); }

.charts-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.chart-card {
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 6px 18px rgba(255, 182, 193, 0.08);
  overflow: hidden;
}

.wide-card {
  grid-column: span 2;
}

.chart-title {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 22px;
  border-bottom: 1px solid #FFE4E9;
  font-size: 16px;
  font-weight: 700;
  color: #5D4037;
}

.chart-title i {
  color: #FF8FA3;
}

.chart-box {
  height: 360px;
  padding: 8px 10px 8px 10px;
}

@media (max-width: 1200px) {
  .overview-section {
    grid-template-columns: repeat(2, 1fr);
  }

  .charts-grid {
    grid-template-columns: 1fr;
  }

  .wide-card {
    grid-column: span 1;
  }
}

@media (max-width: 768px) {
  .recommend-dashboard {
    padding: 16px;
  }

  .dashboard-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .overview-section {
    grid-template-columns: 1fr;
  }

  .chart-box {
    height: 320px;
  }
}
</style>
