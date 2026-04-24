<!--后台首页组件 - 美妆商城后台管理-->
<template>
  <div class="plush-dashboard">
    <!-- 欢迎区域 -->
    <section class="welcome-section">
      <div class="welcome-card">
        <div class="welcome-avatar">
          <el-avatar :size="72" :src="user.avatarUrl">
            <img src="http://cdn.code51.cn/code51.jpg" alt="默认头像"/>
          </el-avatar>
          <div class="avatar-badge" v-if="currentRole.indexOf($VAR.adminRole) !== -1">
            <i class="fas fa-star"></i>
          </div>
        </div>
        <div class="welcome-info">
          <h2 class="welcome-title">{{ user.greetings }}</h2>
          <p class="welcome-desc" v-if="user.sendWord && user.sendWord.length !== 0">
            <i class="fas fa-heart"></i>
            {{ user.sendWord }}
          </p>
          <p class="welcome-desc" v-else>
            <i class="fas fa-heart"></i>
            肤语轻诉，智研呵护
          </p>
        </div>
        <div class="welcome-time">
          <div class="time-display">{{ currentTime }}</div>
          <div class="date-display">{{ currentDate }}</div>
        </div>
      </div>
    </section>

    <!-- 数据概览卡片 -->
    <section class="stats-section">
      <div class="stats-card today-orders">
        <div class="stats-icon">
          <i class="fas fa-shopping-bag"></i>
        </div>
        <div class="stats-content">
          <span class="stats-label">今日订单</span>
          <countTo class="stats-value" :startVal='0' useEasing :endVal='dataInfo.todayOrderCount' :duration='3000'></countTo>
        </div>
        <div class="stats-trend up">
          <i class="fas fa-arrow-up"></i>
        </div>
      </div>
      <div class="stats-card today-sales">
        <div class="stats-icon">
          <i class="fas fa-yen-sign"></i>
        </div>
        <div class="stats-content">
          <span class="stats-label">今日销售额</span>
          <countTo class="stats-value" :startVal='0' :endVal='dataInfo.todayOrderMoney' :duration='3000' prefix="¥"></countTo>
        </div>
        <div class="stats-trend up">
          <i class="fas fa-arrow-up"></i>
        </div>
      </div>
      <div class="stats-card yesterday-sales">
        <div class="stats-icon">
          <i class="fas fa-chart-line"></i>
        </div>
        <div class="stats-content">
          <span class="stats-label">昨日销售额</span>
          <countTo class="stats-value" :startVal='0' useEasing :endVal='dataInfo.yesterdayOrderMoney' :duration='3000' prefix="¥"></countTo>
        </div>
        <div class="stats-trend">
          <i class="fas fa-minus"></i>
        </div>
      </div>
      <div class="stats-card total-products">
        <div class="stats-icon">
          <i class="fas fa-vial"></i>
        </div>
        <div class="stats-content">
          <span class="stats-label">护肤品总数</span>
          <countTo class="stats-value" :startVal='0' useEasing :endVal='dataInfo.productCount' :duration='3000'></countTo>
        </div>
        <div class="stats-trend">
          <i class="fas fa-heart"></i>
        </div>
      </div>
    </section>

    <!-- 图表区域 -->
    <section class="charts-section">
      <!-- 销售趋势图 -->
      <div class="chart-card sales-trend">
        <div class="chart-header">
          <div class="chart-title">
            <i class="fas fa-chart-area"></i>
            <span>销售趋势</span>
          </div>
          <div class="chart-filter">
            <el-date-picker
              v-model="dateTime"
              type="daterange"
              size="small"
              value-format="yyyy-MM-dd"
              @change="dealData"
              unlink-panels
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :picker-options="pickerOptions">
            </el-date-picker>
          </div>
        </div>
        <div class="chart-body">
          <div ref="lineChart" class="echarts-container"></div>
          <div v-if="lineEmpty" class="chart-empty">
            <i class="fas fa-box-open"></i>
            <span>暂无数据</span>
          </div>
        </div>
      </div>

      <!-- 美妆分类销售占比 -->
      <div class="chart-card category-pie">
        <div class="chart-header">
          <div class="chart-title">
            <i class="fas fa-chart-pie"></i>
            <span>分类销售占比</span>
          </div>
        </div>
        <div class="chart-body">
          <div class="chart-summary">
            <div class="summary-item">
              <span class="summary-label">订单总数</span>
              <countTo class="summary-value" :startVal='0' useEasing :endVal='phaseOrderCount' :duration='3000'></countTo>
            </div>
            <div class="summary-item">
              <span class="summary-label">销售总额</span>
              <countTo class="summary-value" :startVal='0' useEasing :endVal='phaseOrderAmount' prefix="¥" :duration='3000'></countTo>
            </div>
          </div>
          <div ref="pieChart" class="echarts-container pie-container"></div>
          <div v-if="ringEmpty" class="chart-empty">
            <i class="fas fa-box-open"></i>
            <span>暂无数据</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 订单状态概览 -->
    <section class="orders-section" v-if="currentRole.indexOf($VAR.adminRole) !== -1 || currentRole.indexOf($VAR.orderRole) !== -1">
      <div class="section-card">
        <div class="section-header">
          <div class="section-title">
            <i class="fas fa-clipboard-list"></i>
            <span>订单状态概览</span>
          </div>
          <router-link to="/OrderList" class="section-link">
            查看全部 <i class="fas fa-arrow-right"></i>
          </router-link>
        </div>
        <div class="order-status-grid">
          <div class="status-item">
            <div class="status-icon all">
              <i class="fas fa-layer-group"></i>
            </div>
            <div class="status-info">
              <span class="status-count">{{ dataInfo.orderCount }}</span>
              <span class="status-label">全部订单</span>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon pending">
              <i class="fas fa-clock"></i>
            </div>
            <div class="status-info">
              <span class="status-count">{{ dataInfo.noPayCount }}</span>
              <span class="status-label">待付款</span>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon shipping">
              <i class="fas fa-box"></i>
            </div>
            <div class="status-info">
              <span class="status-count">{{ dataInfo.noSendGoodsCount }}</span>
              <span class="status-label">待发货</span>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon transit">
              <i class="fas fa-truck"></i>
            </div>
            <div class="status-info">
              <span class="status-count">{{ dataInfo.sendGoodsCount }}</span>
              <span class="status-label">已发货</span>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon completed">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="status-info">
              <span class="status-count">{{ dataInfo.finishOrderCount }}</span>
              <span class="status-label">已完成</span>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon refund">
              <i class="fas fa-undo-alt"></i>
            </div>
            <div class="status-info">
              <span class="status-count">{{ dataInfo.noDealCount }}</span>
              <span class="status-label">待处理退货</span>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon vip">
              <i class="fas fa-crown"></i>
            </div>
            <div class="status-info">
              <span class="status-count">{{ dataInfo.VIPCount }}</span>
              <span class="status-label">VIP订单</span>
            </div>
          </div>
          <div class="status-item">
            <div class="status-icon rejected">
              <i class="fas fa-times-circle"></i>
            </div>
            <div class="status-info">
              <span class="status-count">{{ dataInfo.refusalCount }}</span>
              <span class="status-label">拒绝退货</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 美妆库存概览 -->
    <section class="inventory-section" v-if="currentRole.indexOf($VAR.adminRole) !== -1 || currentRole.indexOf($VAR.productRole) !== -1">
      <div class="section-card">
        <div class="section-header">
          <div class="section-title">
            <i class="fas fa-warehouse"></i>
            <span>美妆库存概览</span>
          </div>
          <router-link to="/ProductList" class="section-link">
            查看全部 <i class="fas fa-arrow-right"></i>
          </router-link>
        </div>
        <div class="inventory-grid">
          <div class="inventory-item total">
            <div class="inventory-icon">
              <i class="fas fa-boxes"></i>
            </div>
            <div class="inventory-value">{{ dataInfo.productCount }}</div>
            <div class="inventory-label">全部美妆</div>
          </div>
          <div class="inventory-item online">
            <div class="inventory-icon">
              <i class="fas fa-check"></i>
            </div>
            <div class="inventory-value">{{ dataInfo.saleCount }}</div>
            <div class="inventory-label">已上架</div>
          </div>
          <div class="inventory-item offline">
            <div class="inventory-icon">
              <i class="fas fa-pause"></i>
            </div>
            <div class="inventory-value">{{ dataInfo.noSaleCount }}</div>
            <div class="inventory-label">已下架</div>
          </div>
          <div class="inventory-item warning">
            <div class="inventory-icon">
              <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div class="inventory-value">{{ dataInfo.stockOutCount }}</div>
            <div class="inventory-label">库存紧张</div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
  import countTo from 'vue-count-to';
  import * as echarts from 'echarts';

  export default {
    name: "HomePage",
    components: { countTo },
    data() {
      return {
        currentRole: this.$store.state.role,
        currentTime: '',
        currentDate: '',
        timeTimer: null,
        user: {
          greetings: '',
          userName: '',
          sendWord: '',
          avatarUrl: '',
          hope: '',
        },
        dataInfo: {
          VIPCount: 0,
          finishOrderCount: 0,
          noDealCount: 0,
          noPayCount: 0,
          noRefundCount: 0,
          noSaleCount: 0,
          noSendGoodsCount: 0,
          orderCount: 0,
          productCount: 0,
          refusalCount: 0,
          saleCount: 0,
          sendGoodsCount: 0,
          stockOutCount: 0,
          todayOrderCount: 0,
          todayOrderMoney: 0,
          yesterdayOrderMoney: 0,
        },
        pickerOptions: {
          shortcuts: [{
            text: '最近一周',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit('pick', [start, end]);
            }
          }, {
            text: '最近一个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit('pick', [start, end]);
            }
          }, {
            text: '最近三个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit('pick', [start, end]);
            }
          }]
        },
        lineEmpty: false,
        ringEmpty: false,
        dateTime: '',
        lineChartData: [],
        pieChartData: [],
        phaseOrderCount: 0,
        phaseOrderAmount: 0,
        lineChart: null,
        pieChart: null,
      }
    },
    methods: {
      // 更新时间显示
      updateTime() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        this.currentTime = `${hours}:${minutes}:${seconds}`;

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        this.currentDate = `${year}年${month}月${day}日 ${weekDays[now.getDay()]}`;
      },

      // 初始化折线图
      initLineChart() {
        if (this.$refs.lineChart) {
          this.lineChart = echarts.init(this.$refs.lineChart);
          this.updateLineChart();
        }
      },

      // 更新折线图
      updateLineChart() {
        if (!this.lineChart) return;

        const dates = this.lineChartData.map(item => item.date);
        const orderCounts = this.lineChartData.map(item => item.orderCount);
        const orderAmounts = this.lineChartData.map(item => item.orderAmount);

        const option = {
          tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#FFE4E9',
            borderWidth: 1,
            textStyle: {
              color: '#5D4037'
            },
            axisPointer: {
              type: 'cross',
              crossStyle: {
                color: '#FF8FA3'
              }
            }
          },
          legend: {
            data: ['订单数量', '销售金额'],
            top: 10,
            textStyle: {
              color: '#A1887F'
            }
          },
          grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
          },
          xAxis: {
            type: 'category',
            data: dates,
            axisLine: {
              lineStyle: {
                color: '#FFE4E9'
              }
            },
            axisLabel: {
              color: '#A1887F'
            }
          },
          yAxis: [
            {
              type: 'value',
              name: '订单数量',
              nameTextStyle: {
                color: '#FF8FA3'
              },
              axisLine: {
                show: true,
                lineStyle: {
                  color: '#FFE4E9'
                }
              },
              axisLabel: {
                color: '#A1887F'
              },
              splitLine: {
                lineStyle: {
                  color: '#FFF5F7',
                  type: 'dashed'
                }
              }
            },
            {
              type: 'value',
              name: '销售金额',
              nameTextStyle: {
                color: '#FFCC80'
              },
              axisLine: {
                show: true,
                lineStyle: {
                  color: '#FFE4E9'
                }
              },
              axisLabel: {
                color: '#A1887F',
                formatter: '¥{value}'
              },
              splitLine: {
                show: false
              }
            }
          ],
          series: [
            {
              name: '订单数量',
              type: 'line',
              smooth: true,
              symbol: 'circle',
              symbolSize: 8,
              itemStyle: {
                color: '#FF8FA3'
              },
              lineStyle: {
                width: 3,
                color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                  { offset: 0, color: '#FFB6C1' },
                  { offset: 1, color: '#FF8FA3' }
                ])
              },
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: 'rgba(255, 182, 193, 0.3)' },
                  { offset: 1, color: 'rgba(255, 182, 193, 0.05)' }
                ])
              },
              data: orderCounts
            },
            {
              name: '销售金额',
              type: 'bar',
              yAxisIndex: 1,
              barWidth: '40%',
              itemStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: '#FFCC80' },
                  { offset: 1, color: '#FFB347' }
                ]),
                borderRadius: [8, 8, 0, 0]
              },
              data: orderAmounts
            }
          ]
        };

        this.lineChart.setOption(option);
      },

      // 初始化饼图
      initPieChart() {
        if (this.$refs.pieChart) {
          this.pieChart = echarts.init(this.$refs.pieChart);
          this.updatePieChart();
        }
      },

      // 更新饼图
      updatePieChart() {
        if (!this.pieChart) return;

        const data = this.pieChartData.map(item => ({
          name: item.productType,
          value: item.productCount
        }));

        const option = {
          tooltip: {
            trigger: 'item',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderColor: '#FFE4E9',
            borderWidth: 1,
            textStyle: {
              color: '#5D4037'
            },
            formatter: '{b}: {c} ({d}%)'
          },
          legend: {
            orient: 'vertical',
            right: 10,
            top: 'center',
            textStyle: {
              color: '#A1887F'
            }
          },
          color: ['#FFB6C1', '#98D8C8', '#FFCC80', '#D4A5FF', '#87CEEB', '#F0B8B8', '#B8E0D2'],
          series: [
            {
              type: 'pie',
              radius: ['45%', '70%'],
              center: ['35%', '50%'],
              avoidLabelOverlap: false,
              itemStyle: {
                borderRadius: 12,
                borderColor: '#fff',
                borderWidth: 3
              },
              label: {
                show: false
              },
              emphasis: {
                label: {
                  show: true,
                  fontSize: 14,
                  fontWeight: 'bold',
                  color: '#5D4037'
                },
                itemStyle: {
                  shadowBlur: 10,
                  shadowOffsetX: 0,
                  shadowColor: 'rgba(255, 182, 193, 0.3)'
                }
              },
              labelLine: {
                show: false
              },
              data: data
            }
          ]
        };

        this.pieChart.setOption(option);
      },

      // 处理数据
      dealData() {
        if (!this.dateTime || this.dateTime.length < 2) return;

        let startTime = this.dateTime[0];
        let endTime = this.dateTime[1];

        this.$http.post('/view/order-chart-date?startTime=' + startTime + '&endTime=' + endTime).then((res) => {
          if (res.data.code === 200) {
            this.lineEmpty = false;
            this.ringEmpty = false;

            // 折线图数据
            this.lineChartData = res.data.data['lineData'] || [];
            if (this.lineChartData.length === 0) {
              this.lineEmpty = true;
            }
            this.updateLineChart();

            // 饼图数据
            this.pieChartData = res.data.data['ringData'] || [];
            if (this.pieChartData.length === 0) {
              this.ringEmpty = true;
            }
            this.updatePieChart();

            // 统计数据
            if (res.data.data['countData'] === undefined) {
              this.phaseOrderCount = 0;
              this.phaseOrderAmount = 0;
            } else {
              this.phaseOrderCount = res.data.data['countData']['orderCount'];
              this.phaseOrderAmount = res.data.data['countData']['orderAmount'];
            }
          }
        }).catch((err) => { console.log(err) });
      },

      // 获取当月数据
      getCurrentMonth() {
        let date = new Date();
        date.setDate(1);
        let month = (date.getMonth() + 1);
        let day = date.getDate();
        if (month < 10) month = '0' + month;
        if (day < 10) day = '0' + day;
        let startTime = date.getFullYear() + '-' + month + '-' + day;

        date = new Date();
        month = (date.getMonth() + 1);
        day = date.getDate();
        if (month < 10) month = '0' + month;
        if (day < 10) day = '0' + day;
        let endTime = date.getFullYear() + '-' + month + '-' + day;

        this.dateTime = [startTime, endTime];
        this.dealData();
      },

      // 处理窗口大小变化
      handleResize() {
        if (this.lineChart) {
          this.lineChart.resize();
        }
        if (this.pieChart) {
          this.pieChart.resize();
        }
      }
    },
    created() {
      // 加载数据
      let loading = this.$loading({ lock: true, text: "数据加载中", background: "rgba(255,255,255,0.1)" });
      this.$http.post('/view/dataInfo').then((res) => {
        loading.close();
        if (res.data.code === 200) {
          this.dataInfo = res.data.data;
        }
      }).catch((err) => { loading.close(); console.log(err) });

      this.getCurrentMonth();

      // 用户信息
      if (this.$store.state.user !== null) {
        this.user.userName = this.$store.state.user.userName;
        this.user.sendWord = this.$store.state.user.summary;
        this.user.avatarUrl = this.$store.state.user.avatarUrl;
      }

      // 问候语 - 美妆商城主题
      let hours = new Date().getHours();
      let str;
      if (hours > 5 && hours < 8) {
        str = '早上好';
        this.user.hope = '让肤语智研的温柔呵护，陪你开启崭新一天~ ☀️';
      } else if (hours >= 8 && hours < 12) {
        str = '上午好';
        this.user.hope = '愿你肌肤透亮，心情也闪闪发光~ ✨';
      } else if (hours >= 12 && hours < 13) {
        str = '中午咯';
        this.user.hope = '给肌肤一点呵护，下午继续元气满满~ 🔋';
      } else if (hours >= 13 && hours < 18) {
        str = '下午好';
        this.user.hope = '用温柔抵御疲惫，让美丽持续在线~ 🍵';
      } else if (hours >= 18 && hours < 23) {
        str = '晚上好';
        this.user.hope = '让肌肤在呵护中安静入眠~ 💤';
      } else {
        str = '夜深了';
        this.user.hope = '夜深静谧时刻，愿你与肌肤都有一场甜甜的梦~ 🌜';
      }
      this.user.greetings = str + ' ' + this.user.userName + '，' + this.user.hope;

      // 更新时间
      this.updateTime();
      this.timeTimer = setInterval(this.updateTime, 1000);
    },
    mounted() {
      // 初始化图表
      this.$nextTick(() => {
        this.initLineChart();
        this.initPieChart();
      });

      // 监听窗口大小变化
      window.addEventListener('resize', this.handleResize);
    },
    beforeDestroy() {
      // 清理定时器
      if (this.timeTimer) {
        clearInterval(this.timeTimer);
      }

      // 清理图表
      if (this.lineChart) {
        this.lineChart.dispose();
      }
      if (this.pieChart) {
        this.pieChart.dispose();
      }

      // 移除事件监听
      window.removeEventListener('resize', this.handleResize);
    }
  }
</script>

<style scoped>
/* ========================================
   美妆商城后台首页 - 软萌治愈风格
   配色：樱花粉 #FFB6C1 / 奶油白 #FFFAF5 / 薄荷绿 #98D8C8 / 暖杏橙 #FFCC80 / 浅紫丁香 #D4A5FF
   ======================================== */

/* 字体引入 - 圆润可爱字体 */
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

/* 页面容器 */
.plush-dashboard {
  padding: 24px;
  min-height: 100%;
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
}

/* ========== 欢迎区域 ========== */
.welcome-section {
  margin-bottom: 24px;
}

.welcome-card {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px 32px;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.15);
}

.welcome-avatar {
  position: relative;
  flex-shrink: 0;
}

.welcome-avatar >>> .el-avatar {
  border: 3px solid #FFE4E9;
  box-shadow: 0 4px 12px rgba(255, 182, 193, 0.3);
}

.avatar-badge {
  position: absolute;
  bottom: -4px;
  right: -4px;
  width: 26px;
  height: 26px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #fff;
  box-shadow: 0 2px 8px rgba(255, 143, 163, 0.4);
}

.avatar-badge i {
  font-size: 12px;
  color: #fff;
}

.welcome-info {
  flex: 1;
}

.welcome-title {
  font-family: "Nunito Sans", sans-serif;
  font-size: 22px;
  font-weight: 700;
  color: #5D4037;
  margin: 0 0 8px 0;
}

.welcome-desc {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #A1887F;
  margin: 0;
}

.welcome-desc i {
  color: #FF8FA3;
  font-size: 12px;
}

.welcome-time {
  text-align: right;
  flex-shrink: 0;
}

.time-display {
  font-family: "Nunito Sans", sans-serif;
  font-size: 36px;
  font-weight: 700;
  color: #FF8FA3;
  letter-spacing: 2px;
}

.date-display {
  font-size: 13px;
  color: #A1887F;
  margin-top: 4px;
}

/* ========== 数据概览卡片 ========== */
.stats-section {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stats-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 4px 16px rgba(255, 182, 193, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.stats-card:hover {
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.2);
}

.stats-icon {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stats-icon i {
  font-size: 22px;
  color: #fff;
}

.today-orders .stats-icon {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
}

.today-sales .stats-icon {
  background: linear-gradient(135deg, #FFCC80, #FFB347);
}

.yesterday-sales .stats-icon {
  background: linear-gradient(135deg, #98D8C8, #7BC8B8);
}

.total-products .stats-icon {
  background: linear-gradient(135deg, #D4A5FF, #C490E4);
}

.stats-content {
  flex: 1;
  min-width: 0;
}

.stats-label {
  display: block;
  font-size: 13px;
  color: #A1887F;
  margin-bottom: 4px;
}

.stats-value {
  font-family: "Nunito Sans", sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #5D4037;
}

.stats-trend {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFF5F7;
  flex-shrink: 0;
}

.stats-trend i {
  font-size: 12px;
  color: #BCAAA4;
}

.stats-trend.up {
  background: rgba(255, 182, 193, 0.2);
}

.stats-trend.up i {
  color: #FF8FA3;
}

/* ========== 图表区域 ========== */
.charts-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}

.chart-card {
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 4px 16px rgba(255, 182, 193, 0.1);
  overflow: hidden;
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #FFE4E9;
}

.chart-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 600;
  color: #5D4037;
}

.chart-title i {
  color: #FF8FA3;
}

.chart-filter >>> .el-input__inner {
  border-color: #FFE4E9;
  border-radius: 12px;
}

.chart-body {
  padding: 20px 24px;
  position: relative;
  min-height: 320px;
}

.echarts-container {
  width: 100%;
  height: 280px;
}

.pie-container {
  height: 240px;
}

.chart-summary {
  display: flex;
  gap: 32px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #FFE4E9;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-label {
  font-size: 13px;
  color: #A1887F;
}

.summary-value {
  font-family: "Nunito Sans", sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #FF8FA3;
}

.chart-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: #fff;
  color: #BCAAA4;
}

.chart-empty i {
  font-size: 48px;
  color: #FFD6DC;
}

.chart-empty span {
  font-size: 14px;
}

/* ========== 订单状态概览 ========== */
.orders-section,
.inventory-section {
  margin-bottom: 24px;
}

.section-card {
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 4px 16px rgba(255, 182, 193, 0.1);
  overflow: hidden;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #FFE4E9;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 600;
  color: #5D4037;
}

.section-title i {
  color: #FF8FA3;
}

.section-link {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #FF8FA3;
  text-decoration: none;
  transition: opacity 0.3s ease;
}

.section-link:hover {
  opacity: 0.8;
}

.order-status-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  padding: 24px;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: #FFF9FA;
  border-radius: 16px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.status-item:hover {
  background: #FFF5F7;
}

.status-icon {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.status-icon i {
  font-size: 18px;
  color: #fff;
}

.status-icon.all { background: linear-gradient(135deg, #FFB6C1, #FF8FA3); }
.status-icon.pending { background: linear-gradient(135deg, #FFCC80, #FFB347); }
.status-icon.shipping { background: linear-gradient(135deg, #98D8C8, #7BC8B8); }
.status-icon.transit { background: linear-gradient(135deg, #87CEEB, #6BB3D9); }
.status-icon.completed { background: linear-gradient(135deg, #98D8C8, #7BC8B8); }
.status-icon.refund { background: linear-gradient(135deg, #FFB6C1, #FF8FA3); }
.status-icon.vip { background: linear-gradient(135deg, #D4A5FF, #C490E4); }
.status-icon.rejected { background: linear-gradient(135deg, #BCAAA4, #A1887F); }

.status-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.status-count {
  font-family: "Nunito Sans", sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #5D4037;
}

.status-label {
  font-size: 12px;
  color: #A1887F;
}

/* ========== 库存概览 ========== */
.inventory-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  padding: 24px;
}

.inventory-item {
  text-align: center;
  padding: 24px 16px;
  background: #FFF9FA;
  border-radius: 20px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.inventory-item:hover {
  background: #FFF5F7;
}

.inventory-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.inventory-icon i {
  font-size: 24px;
}

.inventory-item.total .inventory-icon {
  background: rgba(255, 182, 193, 0.2);
}
.inventory-item.total .inventory-icon i {
  color: #FF8FA3;
}

.inventory-item.online .inventory-icon {
  background: rgba(152, 216, 200, 0.2);
}
.inventory-item.online .inventory-icon i {
  color: #7BC8B8;
}

.inventory-item.offline .inventory-icon {
  background: rgba(255, 204, 128, 0.2);
}
.inventory-item.offline .inventory-icon i {
  color: #FFB347;
}

.inventory-item.warning .inventory-icon {
  background: rgba(212, 165, 255, 0.2);
}
.inventory-item.warning .inventory-icon i {
  color: #C490E4;
}

.inventory-value {
  font-family: "Nunito Sans", sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: #5D4037;
  margin-bottom: 4px;
}

.inventory-label {
  font-size: 13px;
  color: #A1887F;
}

/* ========== 响应式适配 ========== */
@media (max-width: 1400px) {
  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }

  .charts-section {
    grid-template-columns: 1fr;
  }

  .order-status-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .inventory-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .plush-dashboard {
    padding: 16px;
  }

  .welcome-card {
    flex-direction: column;
    text-align: center;
  }

  .welcome-time {
    text-align: center;
  }

  .stats-section {
    grid-template-columns: 1fr;
  }

  .order-status-grid,
  .inventory-grid {
    grid-template-columns: 1fr;
  }
}
</style>
