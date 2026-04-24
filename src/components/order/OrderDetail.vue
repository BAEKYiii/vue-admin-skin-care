<template>
  <div class="plush-order-detail">
    <!-- 页面头部 -->
    <header class="detail-header">
      <div class="header-content">
        <div class="header-left">
          <router-link to="/OrderList" class="back-btn">
            <i class="fas fa-arrow-left"></i>
          </router-link>
          <div class="header-info">
            <h1>订单详情</h1>
            <p class="order-no-text">订单号：{{ orderInfo.orderNo }}</p>
          </div>
        </div>
        <div class="order-status-badge" :class="getStatusClass(orderInfo.orderState)">
          <i class="fas fa-heart"></i>
          <span>{{ orderInfo.orderState }}</span>
        </div>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="detail-main">
      <!-- 左侧信息区 -->
      <div class="detail-left">
        <!-- 订单信息卡片 -->
        <section class="info-card">
          <div class="card-header">
            <i class="fas fa-file-alt"></i>
            <span>订单信息</span>
          </div>
          <div class="card-body">
            <div class="info-grid">
              <div class="info-item">
                <span class="label">护肤品编号</span>
                <span class="value">{{ orderInfo.productNo }}</span>
              </div>
              <div class="info-item">
                <span class="label">购买数量</span>
                <span class="value highlight">{{ orderInfo.payAmount }} 件</span>
              </div>
              <div class="info-item">
                <span class="label">下单时间</span>
                <span class="value">{{ orderInfo.orderTime }}</span>
              </div>
              <div class="info-item">
                <span class="label">订单来源</span>
                <span class="value">{{ orderInfo.orderFrom }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 用户信息卡片 -->
        <section class="info-card">
          <div class="card-header">
            <i class="fas fa-user"></i>
            <span>用户信息</span>
          </div>
          <div class="card-body">
            <div class="user-profile">
              <div class="avatar">
                <i class="fas fa-user-circle"></i>
              </div>
              <div class="user-details">
                <h3>{{ orderInfo.userName }}</h3>
                <p>{{ orderInfo.userAccount }}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- 物流信息卡片 -->
        <section class="info-card" v-if="logistics.parcelName">
          <div class="card-header">
            <i class="fas fa-truck"></i>
            <span>物流信息</span>
          </div>
          <div class="card-body">
            <div class="logistics-info">
              <div class="logistics-company">
                <i class="fas fa-shipping-fast"></i>
                <span>{{ logistics.parcelName }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- 右侧信息区 -->
      <div class="detail-right">
        <!-- 支付信息卡片 -->
        <section class="info-card payment-card">
          <div class="card-header">
            <i class="fas fa-credit-card"></i>
            <span>支付信息</span>
          </div>
          <div class="card-body">
            <div class="payment-amount">
              <span class="currency">¥</span>
              <span class="amount">{{ orderInfo.payPrice }}</span>
            </div>
            <div class="payment-method">
              <i class="fas fa-wallet"></i>
              <span>{{ orderInfo.payType }}</span>
            </div>
          </div>
        </section>

        <!-- 收货人信息卡片 -->
        <section class="info-card address-card" v-if="logistics.receiver && logistics.receiver.length !== 0">
          <div class="card-header">
            <i class="fas fa-map-marker-alt"></i>
            <span>收货信息</span>
          </div>
          <div class="card-body">
            <div class="address-info">
              <div class="address-row">
                <i class="fas fa-user"></i>
                <span>{{ logistics.receiver }}</span>
              </div>
              <div class="address-row">
                <i class="fas fa-phone"></i>
                <span>{{ logistics.receiverTel }}</span>
              </div>
              <div class="address-row full">
                <i class="fas fa-home"></i>
                <span>{{ logistics.receiverAdd }}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 发货人信息卡片 -->
        <section class="info-card address-card" v-if="logistics.sender && logistics.sender.length !== 0">
          <div class="card-header">
            <i class="fas fa-store"></i>
            <span>发货信息</span>
          </div>
          <div class="card-body">
            <div class="address-info">
              <div class="address-row">
                <i class="fas fa-user"></i>
                <span>{{ logistics.sender }}</span>
              </div>
              <div class="address-row">
                <i class="fas fa-phone"></i>
                <span>{{ logistics.senderTel }}</span>
              </div>
              <div class="address-row full">
                <i class="fas fa-warehouse"></i>
                <span>{{ logistics.senderAdd }}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script>
  export default {
    name: "OrderDetail",
    data() {
        return{
          orderInfo:{
            orderId:'',
            orderNo:'',
            orderTime:'',
            productNo:'',
            userAccount:'',
            userName:'',
            contactWay:'',
            payPrice:'',
            payAmount:'',
            payType:'',
            orderFrom:'',
            orderState:'',
          },
          logistics:{
            logisticId:'',
            orderNo:'',
            sender:'',
            senderTel:'',
            senderAdd:'',
            receiver:'',
            receiverTel:'',
            receiverAdd:'',
            parcelName:''
          }
        }
    },
    methods:{
      getStatusClass(state) {
        const statusMap = {
          '待付款': 'status-pending',
          '待发货': 'status-processing',
          '已发货': 'status-shipped',
          '已收货': 'status-received',
          '已评价': 'status-completed',
          '待处理': 'status-processing',
          '允许退货': 'status-warning',
          '待收货': 'status-warning',
          '退货完成': 'status-success',
          '已拒绝': 'status-danger'
        };
        return statusMap[state] || 'status-default';
      }
    },
    created(){
      let orderNo = this.$route.query.orderNo;
      let state = this.$route.query.state;
      if(state === '0'){
        this.$http.post('/orderDetail/orderInfo?orderNo='+orderNo).then((res)=>{
          if(res.data.code===200){
            this.orderInfo=res.data.data[0];
            if(res.data.data[1]!=null){
              this.logistics=res.data.data[1];
            }else{
              this.logistics.parcelName='暂无信息';
            }

          }
        }).catch((err)=>{console.log(err)})
      }else if(state === '1'){
        this.$http.post('/orderDetail/returnInfo?orderNo='+orderNo).then((res)=>{
          if(res.data.code===200){
            this.orderInfo=res.data.data[0];
            if(res.data.data[1]!=null){
              this.logistics=res.data.data[1];
            }else{
              this.logistics.parcelName='暂无信息';
            }

          }
        }).catch((err)=>{console.log(err)})
      }

    }
  }
</script>

<style scoped>
/* ========================================
   美妆商城订单详情 - 全新双栏卡片布局
   ======================================== */
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

.plush-order-detail {
  min-height: 100vh;
  background: linear-gradient(135deg, #FFFAF5 0%, #FFF0F3 50%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
  padding-bottom: 40px;
}

/* ========== 页面头部 ========== */
.detail-header {
  background: #fff;
  padding: 20px 40px;
  box-shadow: 0 4px 24px rgba(255, 182, 193, 0.12);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.back-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4E9 100%);
  border-radius: 14px;
  color: #FF8FA3;
  text-decoration: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.back-btn:hover {
  background: linear-gradient(135deg, #FFE4E9 0%, #FFD6DE 100%);
  box-shadow: 0 4px 12px rgba(255, 143, 163, 0.2);
}

.header-info h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #5D4037;
}

.order-no-text {
  margin: 4px 0 0;
  font-size: 14px;
  color: #A1887F;
}

.order-status-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 50px;
  font-size: 15px;
  font-weight: 700;
}

.order-status-badge i {
  font-size: 14px;
}

/* 状态颜色 */
.status-pending {
  background: linear-gradient(135deg, #FFF5E6 0%, #FFECCC 100%);
  color: #E6A23C;
}

.status-processing {
  background: linear-gradient(135deg, #E6F7FF 0%, #D6EFFF 100%);
  color: #409EFF;
}

.status-shipped, .status-received, .status-completed {
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4E9 100%);
  color: #FF8FA3;
}

.status-warning {
  background: linear-gradient(135deg, #FFF5E6 0%, #FFECCC 100%);
  color: #E6A23C;
}

.status-success {
  background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
  color: #67C23A;
}

.status-danger {
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4E9 100%);
  color: #FF6F92;
}

.status-default {
  background: #f5f5f5;
  color: #A1887F;
}

/* ========== 主内容区 ========== */
.detail-main {
  max-width: 1400px;
  margin: 32px auto 0;
  padding: 0 40px;
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 24px;
}

.detail-left {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-right {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ========== 信息卡片 ========== */
.info-card {
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 6px 24px rgba(255, 182, 193, 0.08);
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 24px;
  background: linear-gradient(135deg, #FFF9FA 0%, #FFF5F7 100%);
  border-bottom: 1px solid #FFE4E9;
  font-size: 16px;
  font-weight: 700;
  color: #5D4037;
}

.card-header i {
  color: #FF8FA3;
  font-size: 18px;
}

.card-body {
  padding: 24px;
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-item .label {
  font-size: 13px;
  color: #A1887F;
}

.info-item .value {
  font-size: 15px;
  font-weight: 600;
  color: #5D4037;
}

.info-item .value.highlight {
  color: #FF8FA3;
}

/* 用户信息 */
.user-profile {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-profile .avatar {
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FFE4E9 0%, #FFD6DE 100%);
  border-radius: 50%;
}

.user-profile .avatar i {
  font-size: 32px;
  color: #FF8FA3;
}

.user-details h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #5D4037;
}

.user-details p {
  margin: 4px 0 0;
  font-size: 14px;
  color: #A1887F;
}

/* 物流信息 */
.logistics-info {
  display: flex;
  align-items: center;
}

.logistics-company {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  background: linear-gradient(135deg, #FFF9FA 0%, #FFF5F7 100%);
  border-radius: 14px;
  font-size: 15px;
  font-weight: 600;
  color: #5D4037;
}

.logistics-company i {
  color: #FF8FA3;
  font-size: 20px;
}

/* 支付卡片 */
.payment-card .card-body {
  text-align: center;
  padding: 32px 24px;
}

.payment-amount {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  margin-bottom: 16px;
}

.payment-amount .currency {
  font-size: 24px;
  font-weight: 700;
  color: #FF8FA3;
}

.payment-amount .amount {
  font-size: 48px;
  font-weight: 700;
  color: #FF8FA3;
}

.payment-method {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4E9 100%);
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
}

.payment-method i {
  color: #FF8FA3;
}

/* 地址卡片 */
.address-info {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.address-row {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
  color: #5D4037;
}

.address-row i {
  width: 20px;
  color: #FF8FA3;
  font-size: 14px;
}

.address-row.full {
  padding-top: 10px;
  border-top: 1px dashed #FFE4E9;
}

/* ========== 响应式适配 ========== */
@media (max-width: 1200px) {
  .detail-main {
    grid-template-columns: 1fr;
    padding: 0 24px;
  }

  .detail-right {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .detail-header {
    padding: 16px 20px;
  }

  .header-info h1 {
    font-size: 20px;
  }

  .detail-main {
    padding: 0 16px;
  }

  .detail-right {
    grid-template-columns: 1fr;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
