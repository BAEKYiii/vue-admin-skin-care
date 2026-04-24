<template>
  <div class="plush-order">
    <!-- 页面头部 -->
    <header class="order-header">
      <div class="header-inner">
        <router-link to="/RecommendHome" class="brand-link">
<!--          <i class="fas fa-heart"></i>-->
<!--          <span class="brand-name">护肤品商城</span>-->
        </router-link>
        <div class="header-title">
          <h1>我的订单</h1>
          <p class="header-tip">查看您的护肤品妆订单，追踪物流状态</p>
        </div>
        <div class="header-search">
          <div class="search-box">
            <select v-model="select" class="search-select">
              <option value="1">护肤品名称</option>
              <option value="2">护肤品分类</option>
              <option value="3">护肤品品牌</option>
            </select>
            <input type="text" v-model="queryProductInfo" @keyup.enter="queryProduct(queryProductInfo)" placeholder="搜索护肤品..." class="search-input">
            <button class="search-btn" @click="queryProduct(queryProductInfo)">
              <i class="fas fa-search"></i>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="order-main">
      <!-- 有订单时 -->
      <div class="order-content" v-if="orderData.length !== 0">
        <!-- 订单状态标签页 -->
        <div class="order-tabs">
          <button
            v-for="(tab, index) in tabs"
            :key="index"
            :class="['tab-btn', { active: activeName === tab.name }]"
            @click="switchTab(tab.name)">
            <i :class="tab.icon"></i>
            <span>{{ tab.label }}</span>
            <em v-if="getTabCount(tab.name) > 0" class="tab-count">{{ getTabCount(tab.name) }}</em>
          </button>
        </div>

        <!-- 订单列表 -->
        <div class="order-list">
          <div class="order-card" v-for="(order, index) in currentOrderList" :key="order.orderId || index">
            <!-- 订单头部 -->
            <div class="order-card-header">
              <div class="order-info">
                <span class="order-no">订单号：{{ order.orderNo }}</span>
                <span class="order-time">{{ order.orderTime }}</span>
              </div>
              <div :class="['order-status', getStatusClass(order.orderState)]">
                <i :class="getStatusIcon(order.orderState)"></i>
                <span>{{ order.orderState }}</span>
              </div>
            </div>

            <!-- 订单内容 -->
            <div class="order-card-body">
              <div class="product-section">
                <div class="product-img-wrap">
                  <img v-if="order.productUrl" :src="order.productUrl" :alt="order.productName" class="product-img">
                  <div v-else class="product-img-placeholder">
                    <i class="fas fa-heart"></i>
                  </div>
                </div>
                <div class="product-info">
                  <h3 class="product-name">{{ order.productName }}</h3>
                  <p class="product-specs" v-if="order.productSpecs">规格：{{ order.productSpecs }}</p>
                  <p class="product-type">分类：{{ order.productType }}</p>
                  <p class="product-qty">数量：{{ order.payAmount }} 件</p>
                </div>
              </div>
              <div class="price-section">
                <div class="price-label">实付款</div>
                <div class="price-value">¥{{ order.payPrice }}</div>
                <div class="pay-type">{{ order.payType }}</div>
              </div>
            </div>

            <!-- 待付款倒计时 -->
            <div class="countdown-bar" v-if="order.orderState === '待付款'">
              <i class="fas fa-clock"></i>
              <span>{{ changeTime(order.orderTime) }}</span>
            </div>

            <!-- 订单操作 -->
            <div class="order-card-footer">
              <div class="shipping-info" v-if="order.acceptAddress">
                <i class="fas fa-map-marker-alt"></i>
                <span>{{ order.userName }} · {{ order.contactWay }}</span>
              </div>
              <div class="order-actions">
                <!-- 待付款 -->
                <button v-if="order.orderState === '待付款'" class="action-btn primary" @click="payment(order.orderNo, order.orderTime, order.productName, order.payPrice, order.productType)">
                  <i class="fas fa-credit-card"></i>
                  <span>立即付款</span>
                </button>
                <button v-if="order.orderState === '待付款'" class="action-btn success" @click="balancePay(order.orderNo)">
                  <i class="fas fa-wallet"></i>
                  <span>余额支付</span>
                </button>
                <button v-if="order.orderState === '待付款'" class="action-btn danger" @click="cancelOrder(order.orderId, order.orderTime)">
                  <span>取消订单</span>
                </button>

                <!-- 待发货 -->
                <button v-if="order.orderState === '待发货'" class="action-btn warning" @click="applyReturn(order.orderId, order.orderNo, order.payPrice, order.orderState)">
                  <span>申请退款</span>
                </button>

                <!-- 已发货 -->
                <button v-if="order.orderState === '已发货'" class="action-btn primary" @click="receiveGoods(order.orderId)">
                  <i class="fas fa-check"></i>
                  <span>确认收货</span>
                </button>
                <button v-if="order.orderState === '已发货'" class="action-btn danger" @click="applyReturn(order.orderId, order.orderNo, order.payPrice, order.orderState)">
                  <span>申请退货</span>
                </button>

                <!-- 已收货 -->
                <button v-if="order.orderState === '已收货'" class="action-btn primary" @click="review(order.orderNo, order.productNo, order.productName, order.productSpecs)">
                  <i class="fas fa-star"></i>
                  <span>评价</span>
                </button>
                <button v-if="order.orderState === '已收货'" class="action-btn danger" @click="applyReturn(order.orderId, order.orderNo, order.payPrice, order.orderState)">
                  <span>申请退货</span>
                </button>

                <!-- 已评价 -->
                <button v-if="order.orderState === '已评价'" class="action-btn danger" @click="applyReturn(order.orderId, order.orderNo, order.payPrice, order.orderState)">
                  <span>申请退货</span>
                </button>
                <button v-if="order.orderState === '已评价'" class="action-btn ghost" @click="delOrder(order.orderId)">
                  <span>隐藏订单</span>
                </button>

                <!-- 已拒绝 -->
                <button v-if="order.orderState === '已拒绝'" class="action-btn primary" @click="service()">
                  <i class="fas fa-headset"></i>
                  <span>联系客服</span>
                </button>

                <!-- 待处理 -->
                <button v-if="order.orderState === '待处理'" class="action-btn disabled" disabled>
                  <i class="fas fa-hourglass-half"></i>
                  <span>等待处理</span>
                </button>

                <!-- 允许退货 -->
                <button v-if="order.orderState === '允许退货'" class="action-btn primary" @click="sendBack(index)">
                  <i class="fas fa-truck"></i>
                  <span>上门取件</span>
                </button>

                <!-- 待收货(退货中) -->
                <button v-if="order.orderState === '待收货'" class="action-btn disabled" disabled>
                  <i class="fas fa-undo"></i>
                  <span>退货中</span>
                </button>

                <!-- 退货完成 -->
                <button v-if="order.orderState === '退货完成'" class="action-btn success disabled" disabled>
                  <i class="fas fa-check-circle"></i>
                  <span>退货完成</span>
                </button>
                <button v-if="order.orderState === '退货完成'" class="action-btn ghost" @click="delOrder(order.orderId)">
                  <span>隐藏订单</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空订单 -->
      <div v-else class="empty-order">
        <div class="empty-icon">
          <i class="fas fa-heart"></i>
        </div>
        <h2 class="empty-title">暂无订单记录</h2>
        <p class="empty-desc">去挑选一些喜欢的护肤品商品吧，让护肤变成快乐小事</p>
        <router-link to="/RecommendHome" class="shop-btn">
          <i class="fas fa-heart"></i>
          <span>去选购护肤品</span>
        </router-link>
      </div>
    </main>

    <!-- 退货原因弹窗 -->
    <el-dialog title="申请退货" class="plush-dialog returndoll-dialog" :visible.sync="returnFormVisible" width="450px">
      <el-form :model="returnFrom" :rules="returnRules" ref="returnFrom" label-position="top">
        <el-form-item label="退货原因" prop="returnReason">
          <el-select v-model="returnFrom.returnReason" placeholder="请选择退货原因" style="width: 100%">
            <el-option v-for="(item, index) in returnReasonName" :key="index" :label="item" :value="item"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="returnFormVisible = false">取消</button>
        <button class="dialog-btn confirm" @click="submitReturnInfo('returnFrom')">确定</button>
      </div>
    </el-dialog>

    <!-- 物流信息弹窗 -->
    <el-dialog title="物流信息" class="plush-dialog logisticsdoll-dialog" :close-on-click-modal="false" :visible.sync="dialogFormVisible" width="640px">
      <el-form class="logistics-form" :rules="alterRules" :model="alterForm" ref="changeFrom" label-position="top">
        <div class="form-row">
          <el-form-item label="订单编号" prop="orderNo">
            <el-input v-model="alterForm.orderNo" readonly></el-input>
          </el-form-item>
          <el-form-item label="快递公司" prop="parcelName">
            <el-select v-model="alterForm.parcelName" filterable placeholder="请选择" style="width: 100%">
              <el-option v-for="(item, index) in Parcel" :key="index" :label="item" :value="item"></el-option>
            </el-select>
          </el-form-item>
        </div>
        <div class="form-section">
          <h4 class="section-title"><i class="fas fa-user"></i> 收货信息</h4>
          <div class="form-row">
            <el-form-item label="收货人" prop="receiver">
              <el-input v-model="alterForm.receiver"></el-input>
            </el-form-item>
            <el-form-item label="联系方式" prop="receiverTel">
              <el-input v-model="alterForm.receiverTel" readonly></el-input>
            </el-form-item>
          </div>
          <el-form-item label="收货地址" prop="receiverAdd">
            <el-input v-model="alterForm.receiverAdd" readonly></el-input>
          </el-form-item>
        </div>
        <div class="form-section">
          <h4 class="section-title"><i class="fas fa-store"></i> 发货信息</h4>
          <div class="form-row">
            <el-form-item label="发货人" prop="sender">
              <el-input v-model="alterForm.sender"></el-input>
            </el-form-item>
            <el-form-item label="联系方式" prop="senderTel">
              <el-input v-model="alterForm.senderTel"></el-input>
            </el-form-item>
          </div>
          <el-form-item label="发货地址" prop="senderAdd">
            <el-input v-model="alterForm.senderAdd"></el-input>
          </el-form-item>
        </div>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="cancelChange('changeFrom')">取消</button>
        <button class="dialog-btn confirm" @click="submitInfo('changeFrom')">确定</button>
      </div>
    </el-dialog>

    <!-- 客服弹窗 -->
    <el-dialog title="联系客服" class="plush-dialog servicedoll-dialog" :visible.sync="serviceVisible" width="400px">
      <div class="service-content">
        <el-image :src="require('@/assets/img/weixin.jpg')" class="qr-code"></el-image>
        <p class="service-tip">扫码添加客服微信</p>
      </div>
    </el-dialog>

    <!-- 评价弹窗 -->
    <el-dialog title="护肤品评价" class="plush-dialog reviewdoll-dialog" :visible.sync="reviewFormVisible" width="520px">
      <el-form :model="reviewFrom" :rules="reviewRules" ref="reviewFrom" label-position="top">
        <el-form-item label="护肤品名称" prop="productName">
          <el-input v-model="reviewFrom.productName" readonly></el-input>
        </el-form-item>
        <el-form-item v-if="reviewFrom.productSpecs" label="护肤品规格" prop="productSpecs">
          <el-input v-model="reviewFrom.productSpecs" readonly></el-input>
        </el-form-item>
        <el-form-item label="描述相符" prop="starLevel" class="star-item">
          <div class="star-rating">
            <el-rate v-model="reviewFrom.starLevel" :colors="colors" show-text :texts="['很差', '较差', '一般', '满意', '非常满意']"></el-rate>
          </div>
        </el-form-item>
        <el-form-item label="评价内容" prop="productReview">
          <el-input type="textarea" :rows="4" placeholder="从多个角度评价护肤品，可以帮助更多想买的人" v-model="reviewFrom.productReview"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="cancelReview('reviewFrom')">取消</button>
        <button class="dialog-btn confirm" @click="submitReview('reviewFrom')">提交评价</button>
      </div>
    </el-dialog>

    <!-- 底部 -->
    <MallFooter></MallFooter>
  </div>
</template>

<script>
  import MallFooter from "../mall/MallFooter";
  export default {
    name: "MyOrder",
    components: {
      MallFooter
    },
    data() {
      let checkStar = (rule, value, callback) => {
        if (value === null || value === 0) {
          callback(new Error('请选择评分'));
        } else {
          callback();
        }
      };
      return{
        receiver: null,
        receiverTel: "400-626-1123",
        receiverAdd: "xxx大学",
        serviceVisible:false,
        Parcel: ['物流','邮政快递','中通快递','圆通快递','百世快递'],
        activeIndex:'',  //当前激活菜单的 index
        queryProductInfo: '',
        returnReasonName:'',  //退货原因
        returnFormVisible:false,
        dialogFormVisible:false,
        reviewFormVisible:false,
        select: "1",
        activeName: 'first',
        productType:[],
        productBrand:[],
        orderData: [],
        unpaidData: [], //待支付订单
        unshippedData: [], //待发货订单
        unreceivedData:[],  //未收货订单
        // 标签页配置
        tabs: [
          { name: 'first', label: '全部订单', icon: 'fas fa-list' },
          { name: 'second', label: '待付款', icon: 'fas fa-credit-card' },
          { name: 'third', label: '待发货', icon: 'fas fa-box' },
          { name: 'fourth', label: '待收货', icon: 'fas fa-truck' }
        ],
        returnGoods:{
          userNumber:'',
          userName:'',
          returnPrice:'',
          orderNo:'',
          operatorNumber:'N/A',
          operatorName:'N/A',
          returnReason:''
        },
        returnFrom:{
          returnReason:''
        },
        returnRules:{
          returnReason: [{ required: true, message: '请选择退货原因', trigger: 'blur' }]
        },
        reviewFrom:{
          productNo:'',
          orderNo:'',
          productName:'',
          productSpecs:null,
          starLevel:null,
          productReview:'',
        },
        reviewRules:{
          starLevel: [{ validator: checkStar, trigger: 'blur' }],
          productReview: [{ required: true, message: '请填写护肤品评价', trigger: 'blur' },
            { min: 1, max: 300, message: '评价内容在 1~300 个字以内', trigger: 'blur' }]
        },
        colors: ['#FFB6C1', '#FF8FA3', '#FF6F92'],
        // 美妆评价
        productReview:{
          accountNumber:'',
          productNo:'',
          productSpecs:'',
          orderNo:'',
          starLevel:0,
          productReview:'',
        },
        // 修改物流信息表单
        alterForm:{
          orderNo:'',
          receiver:'',
          receiverTel:'',
          receiverAdd:'',
          sender:'',
          senderTel:'',
          senderAdd:'',
          parcelName:'物流',    //快递公司
        },
        alterRules: {
          parcelName:[{required: true, message: '请选择物流公司', trigger: 'blur'}],
          receiver: [{ required: true, message: '请填写收货人', trigger: 'blur' },
            { min: 1, max: 30, message: '名称长度不允许超过 30 个字符', trigger: 'blur' }],
          receiverTel:[{ required: true, message: '请填写收货人联系方式', trigger: 'blur' },
            {min: 1, max: 12, message: '请填写正确的联系方式', trigger: 'blur' }],
          receiverAdd:[{ required: true, message: '请填写收货人地址', trigger: 'blur' },
            {min: 1, max: 30, message: '地址不允许超过30个字符', trigger: 'blur' }],
          sender: [{ required: true, message: '请填写收货人', trigger: 'blur' },
            { min: 1, max: 30, message: '名称长度不允许超过 30 个字符', trigger: 'blur' }],
          senderTel:[{ required: true, message: '请填写收货人联系方式', trigger: 'blur' },
            {min: 1, max: 11, message: '请填写正确的联系方式', trigger: 'blur' }],
          senderAdd:[{ required: true, message: '请填写收货人地址', trigger: 'blur' },
            {min: 1, max: 30, message: '地址不允许超过30个字符', trigger: 'blur' }],
        },
      }
    },
    computed: {
      // 当前显示的订单列表
      currentOrderList() {
        switch (this.activeName) {
          case 'second':
            return this.unpaidData;
          case 'third':
            return this.unshippedData;
          case 'fourth':
            return this.unreceivedData;
          default:
            return this.orderData;
        }
      }
    },
    methods:{
      // 切换标签页
      switchTab(name) {
        this.activeName = name;
      },
      // 获取标签页数量
      getTabCount(name) {
        switch (name) {
          case 'second':
            return this.unpaidData.length;
          case 'third':
            return this.unshippedData.length;
          case 'fourth':
            return this.unreceivedData.length;
          default:
            return 0;
        }
      },
      // 获取状态样式类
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
      },
      // 获取状态图标
      getStatusIcon(state) {
        const iconMap = {
          '待付款': 'fas fa-clock',
          '待发货': 'fas fa-box',
          '已发货': 'fas fa-truck',
          '已收货': 'fas fa-check',
          '已评价': 'fas fa-star',
          '待处理': 'fas fa-hourglass-half',
          '允许退货': 'fas fa-undo',
          '待收货': 'fas fa-undo',
          '退货完成': 'fas fa-check-circle',
          '已拒绝': 'fas fa-times-circle'
        };
        return iconMap[state] || 'fas fa-info-circle';
      },
      isTimeOut(time){    //判断未支付的订单是否超过24小时，超过则返回true, 否则返回 false
        let timestamp = (new Date(time).getTime()+24*60*60*1000);
        let currentTime = (new Date());
        return timestamp - currentTime <= 0;
      },
      changeTime(time){ //将下单时间转为 剩余支付时间
        let timestamp = (new Date(time).getTime()+24*60*60*1000);
        let currentTime = (new Date());
        let ms = timestamp - currentTime;
        if(ms<=0){
          return "订单24小时内未支付,稍后将被系统自动回收";
        }
        let ss = 1000;
        let mi = ss * 60;
        let hh = mi * 60;
        let hour = Math.floor(ms / hh);
        let minute = Math.floor((ms - hh * hour)/mi);
        let leftText = "等待买家付款，剩余";
        let rightText = "后自动取消订单";
        if (hour > 0) {
          return leftText + hour + "小时" + minute + "分钟"+rightText;
        } else if (minute > 0) {
          return leftText + minute + "分钟"+rightText;
        }
      },
      handleSelect(key, keyPath) {
        // console.log(key, keyPath);
      },
      handleClick(tab, event) {
        // console.log(tab, event);
      },
      //搜索框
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
          }
        }
        this.$router.push({path:'/MallProduct',query:{keyword:productInfo,by:by}})
      },
      //取消订单
      cancelOrder(orderId,orderTime){
        if(this.isTimeOut(orderTime)){
            this.$alert('订单已超时，系统后续将会自动回收，无法操作', '提示', {
              confirmButtonText: '确认',
              type:'info',
            });
        }else{
          this.$confirm('订单将被取消, 是否继续?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            let loading = this.$loading({lock: true, text: "数据提交中",background:"rgba(255,255,255,0.2)"});
            this.$http.get('/order/delete?orderId='+orderId).then((res)=>{
              loading.close();
              if(res.data.code===200){
                this.$notify({title: '成功', message: '订单已取消', type: 'success'});
              }else{
                this.$notify.error({title: '错误', message: '订单取消失败'});
              }
              this.reqInfo();
            }).catch((err)=>{loading.close();this.$msg.error(err)})
          }).catch(() => {});
        }
      },
      //支付金额
      payment(orderNo,orderTime,productName,payPrice,productType){
        if(this.isTimeOut(orderTime)){
          this.$alert('订单已超时，系统后续将会自动回收，无法操作', '提示', {
            confirmButtonText: '确认',
            type:'info',
          });
        }else{
          let orderName = '商城-'+productType+'-'+productName+'支付订单';
          let loading = this.$loading({lock: true, text: "正在跳转支付页面",background:"rgba(255,255,255,0.1)"});
          this.$http.post('/alipay/create?orderNo='+orderNo+'&orderName='+orderName+'&payPrice='+payPrice).then((response)=>{
            loading.close();
            const div = document.createElement('div');
            div.innerHTML = response.data;
            document.body.appendChild(div);
            document.forms[document.forms.length-1].submit();
          }).catch((err)=>{loading.close();this.$msg.error(err)})
        }
      },
      //余额支付
      balancePay(orderNo){
        this.$confirm('确认使用余额支付该订单?', '余额支付', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'success'
        }).then(() => {
          let loading = this.$loading({lock: true, text: "支付中",background:"rgba(255,255,255,0.2)"});
          this.$http.post('/order/balancePay?orderNo='+orderNo).then((res)=>{
            loading.close();
            if(res.data.code===200){
              this.$notify({title: '成功', message: '余额支付成功', type: 'success'});
              this.reqInfo();
            }else{
              this.$notify.error({title: '错误', message: res.data.message || '支付失败'});
            }
          }).catch((err)=>{loading.close();this.$msg.error(err)})
        }).catch(() => {});
      },
      //美妆评价
      review(orderNo,productNo,productName,productSpecs){
        this.reviewFrom.productName = productName;
        this.reviewFrom.productNo = productNo;
        this.reviewFrom.orderNo = orderNo;
        this.reviewFrom.productSpecs = null;
        this.reviewFrom.starLevel = null;
        this.reviewFrom.productReview ='';
        if(productSpecs!==undefined){
          this.reviewFrom.productSpecs = productSpecs;
        }
        this.reviewFormVisible=true;
      },
      cancelReview(formName){
        this.reviewFormVisible = false;
        this.$refs[formName].resetFields();
      },
      //申请退货 或 退款
      applyReturn(orderId,orderNo,payPrice,orderState){
        this.$http.post('/returnReason/findReasonName').then((rep)=>{
          if(rep.data.code===200){
            this.returnReasonName = rep.data.data;
          }
        }).catch((err)=>{this.$msg.error(err)})
        this.returnGoods.userNumber = this.$store.state.user['accountNumber'];
        this.returnGoods.userName = this.$store.state.user['userName'];
        this.returnGoods.returnPrice = payPrice;
        if(orderState==="待发货"){
          this.returnGoods.returnState = "待退款";
        }else{
          this.returnGoods.returnState = "待处理";
        }
        this.returnGoods.orderNo = orderNo;
        this.returnFormVisible = true;
      },
      submitReview(formName){
        this.$refs[formName].validate((valid) => {
            if (valid) {
              this.productReview.accountNumber = this.$store.state.user.accountNumber;
              this.productReview.productNo = this.reviewFrom.productNo
              this.productReview.productSpecs = this.reviewFrom.productSpecs
              this.productReview.orderNo = this.reviewFrom.orderNo
              this.productReview.starLevel = this.reviewFrom.starLevel
              this.productReview.productReview = this.reviewFrom.productReview
              let loading = this.$loading({lock: true, text: "数据提交中",background:"rgba(255,255,255,0.2)"});
              this.$http.post('/productReview/add',this.$qs.stringify(this.productReview,{skipNulls: true})).then((rep)=>{
                loading.close();
                if(rep.data.code===200){
                  this.reqInfo();
                  this.$notify({title: '成功', message: '护肤品评价提交成功', type: 'success'});
                  this.reviewFormVisible=false;
                  this.$refs[formName].resetFields();
                }else{
                  this.$notify.error({title: '失败', message: "护肤品评价失败"});
                }
              }).catch((err)=>{loading.close();this.$msg.error(err)})
            } else {
              return false;
            }
        });
      },
      submitReturnInfo(formName){
        this.$refs[formName].validate((valid) => {
          if (valid) {
            this.returnGoods.returnReason = this.returnFrom.returnReason;
            let loading = this.$loading({lock: true, text: "数据提交中",background:"rgba(255,255,255,0.2)"});
            this.$http.post('/returnGoods/addReturn',this.$qs.stringify(this.returnGoods,{skipNulls: true})).then((rep)=>{
              loading.close();
              if(rep.data.code===200){
                this.reqInfo();
                this.$notify({title: '成功', message: '退货申请提交成功', type: 'success'});
                this.returnFormVisible = false;
                this.$refs[formName].resetFields();
              }else{
                this.$notify.error({title: '失败', message: "退货申请提交失败"});
              }
            }).catch((err)=>{loading.close();this.$msg.error(err)})
          } else {
            return false;
          }
        });
      },
      //收货
      receiveGoods(orderId){
        this.$confirm('请收到护肤品并检查无误后，再确认收货', '提示', {
          confirmButtonText: '已收到货',
          cancelButtonText: '未收到货',
          type: 'success'
        }).then(() => {
          let loading = this.$loading({lock: true, text: "数据提交中",background:"rgba(255,255,255,0.2)"});
          this.$http.post('/order/receipt?orderId='+orderId).then((rep)=>{
            loading.close();
            if(rep.data.code===200){
              this.reqInfo();
              this.$notify({title: '成功', message: '收货成功', type: 'success'});
            }
          }).catch((err)=>{loading.close();this.$msg.error(err)})
        }).catch(() => {});
      },
      reqInfo(){
        let loading = this.$loading({lock: true, text: "数据加载中",background:"rgba(255,255,255,1)"});
        this.orderData.length=0;
        this.$http.post('/productType/findAllName').then((rep)=>{
          if(rep.data.code===200){
            this.productType = rep.data.data;
          }
        }).catch((err)=>{this.$msg.error(err)})
        this.$http.post('/productBrand/findAllName').then((rep)=>{
          if(rep.data.code===200){
            this.productBrand = rep.data.data;
          }
        }).catch((err)=>{this.$msg.error(err)})
        this.$http.post('/order/findOrderInfo?userAccount='+this.$store.state.user['accountNumber']).then((rep)=>{
          loading.close();
          if(rep.data.code===200){
            this.unpaidData=[];
            this.unshippedData=[];
            this.unreceivedData=[];
            this.orderData = this.orderData.concat(rep.data.data);
            for(let i=0,len=this.orderData.length;i<len;i++){
              switch (this.orderData[i]['orderState']){
                case '待付款':
                  this.unpaidData.push(this.orderData[i])
                  break;
                case '待发货':
                  this.unshippedData.push(this.orderData[i])
                  break;
                case '已发货':
                  this.unreceivedData.push(this.orderData[i])
                  break;
              }
            }
          }
        }).catch((err)=>{loading.close();this.$msg.error(err)})
        this.$http.post('/returnGoods/findReturnInfo?userNumber='+this.$store.state.user['accountNumber']).then((rep)=>{
          if(rep.data.code===200){
            this.orderData = this.orderData.concat(rep.data.data);
          }
        }).catch((err)=>{this.$msg.error(err)})
      },
      sendBack(index){
        this.alterForm.orderNo = this.orderData[index].orderNo;
        this.alterForm.sender = this.orderData[index].userName;
        this.alterForm.senderTel = this.orderData[index].contactWay;
        this.alterForm.senderAdd = this.orderData[index].acceptAddress;
        this.alterForm.receiver = this.receiver
        debugger
        this.alterForm.receiverTel=this.receiverTel;
        this.alterForm.receiverAdd=this.receiverAdd;
        this.handleIndex = index;
        this.dialogFormVisible = true;
      },
      service(){
        this.serviceVisible=true;
      },
      delOrder(orderId){
        if(orderId){
          let loading = this.$loading({lock: true, text: "数据提交中",background:"rgba(255,255,255,0.2)"});
          this.$http.post('/order/delete?orderId='+orderId).then((rep)=>{
            loading.close();
            if(rep.data.code===200){
              this.reqInfo();
            }else{
              this.$msg.error(rep.data.message)
            }
          }).catch((err)=>{this.$msg.error(err)})
        }
      },
      submitInfo(formName){
        this.$refs[formName].validate((valid) => {
          if (valid) {
            let loading = this.$loading({lock: true, text: "数据提交中",background:"rgba(255,255,255,0.2)"});
            this.$http.post('/logistics/addInfo',this.$qs.stringify(this.alterForm)).then((rep)=>{
              if(rep.data.code===200){
                let returnId = this.orderData[this.handleIndex].returnId;
                this.$http.post('/returnGoods/sendBack?returnId='+returnId).then((rep)=>{
                  loading.close();
                  if(rep.data.code===200){
                    this.reqInfo();
                    this.dialogFormVisible=false;
                    this.$notify({title: '成功', message: '物流信息更新成功', type: 'success'});
                  }else{
                    this.$msg.error(rep.data.message)
                  }
                }).catch((err)=>{loading.close();this.$msg.error(err)})
              }else{
                this.$msg.error(rep.data.message)
              }
            }).catch((err)=>{this.$msg.error(err)})
          } else {
            return false;
          }
        });
      },
      cancelChange(formName){
        this.$refs[formName].resetFields();
        this.dialogFormVisible=false;
      },
    },
    created() {
      this.reqInfo();
    }
  }
</script>

<style scoped>
/* ========================================
   美妆商城订单页 - 软萌治愈风格
   配色：樱花粉 #FFB6C1 / 奶油白 #FFFAF5 / 薄荷绿 #98D8C8 / 暖杏橙 #FFCC80 / 浅紫丁香 #D4A5FF
   ======================================== */

/* 字体引入 - 圆润可爱字体 */
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

/* 页面容器 */
.plush-order {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* ========== 页面头部 ========== */
.order-header {
  background: #fff;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.15);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  gap: 32px;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  transition: opacity 0.3s ease;
}

.brand-link:hover {
  opacity: 0.8;
}

.brand-link i {
  font-size: 24px;
  color: #FF8FA3;
}

.brand-name {
  font-family: "Nunito Sans", sans-serif;
  font-size: 20px;
  font-weight: 700;
  color: #FF8FA3;
  letter-spacing: 2px;
}

.header-title {
  flex: 1;
}

.header-title h1 {
  font-family: "Nunito Sans", sans-serif;
  font-size: 22px;
  font-weight: 700;
  color: #5D4037;
  margin: 0 0 4px 0;
  letter-spacing: 2px;
}

.header-tip {
  font-size: 13px;
  color: #A1887F;
  margin: 0;
}

/* 搜索框 */
.header-search {
  flex-shrink: 0;
}

.search-box {
  display: flex;
  align-items: center;
  background: #FFF9FA;
  border-radius: 24px;
  overflow: hidden;
  border: 2px solid #FFE4E9;
  transition: all 0.3s ease;
}

.search-box:focus-within {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 4px rgba(255, 182, 193, 0.15);
}

.search-select {
  padding: 10px 12px;
  border: none;
  background: transparent;
  font-size: 13px;
  color: #A1887F;
  outline: none;
  cursor: pointer;
  border-right: 1px solid #FFE4E9;
}

.search-input {
  padding: 10px 16px;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #5D4037;
  outline: none;
  width: 180px;
}

.search-input::placeholder {
  color: #BCAAA4;
}

.search-btn {
  padding: 10px 16px;
  border: none;
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  color: #fff;
  cursor: pointer;
  transition: all 0.3s ease;
}

.search-btn:hover {
  background: linear-gradient(135deg, #FF8FA3 0%, #FF6F92 100%);
}

/* ========== 主内容区 ========== */
.order-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 48px;
  min-height: calc(100vh - 200px);
}

/* ========== 订单标签页 ========== */
.order-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  background: #fff;
  padding: 10px;
  border-radius: 20px;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.1);
}

.tab-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px 20px;
  border: none;
  background: transparent;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
  color: #A1887F;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.tab-btn:hover {
  background: #FFF9FA;
  color: #FF8FA3;
}

.tab-btn.active {
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  color: #fff;
}

.tab-btn i {
  font-size: 14px;
}

.tab-count {
  position: absolute;
  top: 6px;
  right: 12px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #FF6F92;
  border-radius: 9px;
  font-size: 11px;
  font-style: normal;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tab-btn.active .tab-count {
  background: #fff;
  color: #FF8FA3;
}

/* ========== 订单列表 ========== */
.order-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 订单卡片 */
.order-card {
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 6px 24px rgba(255, 182, 193, 0.1);
  overflow: hidden;
  transition: box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.order-card:hover {
  box-shadow: 0 12px 40px rgba(255, 182, 193, 0.15);
}

/* 订单头部 */
.order-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background: #FFF9FA;
  border-bottom: 1px solid #FFE4E9;
}

.order-info {
  display: flex;
  align-items: center;
  gap: 24px;
}

.order-no {
  font-size: 14px;
  color: #5D4037;
  font-weight: 600;
}

.order-time {
  font-size: 13px;
  color: #A1887F;
}

.order-status {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
}

.order-status i {
  font-size: 12px;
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

.status-shipped {
  background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
  color: #67C23A;
}

.status-received {
  background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
  color: #67C23A;
}

.status-completed {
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

/* 订单内容 */
.order-card-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
}

.product-section {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
}

.product-img-wrap {
  width: 100px;
  height: 100px;
  border-radius: 16px;
  overflow: hidden;
  background: #FFF9FA;
  flex-shrink: 0;
}

.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-img-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFB6C1;
  font-size: 32px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #5D4037;
  margin: 0 0 8px 0;
  line-height: 1.4;
}

.product-specs,
.product-type,
.product-qty {
  font-size: 13px;
  color: #A1887F;
  margin: 0 0 4px 0;
}

.price-section {
  text-align: right;
  flex-shrink: 0;
  padding-left: 32px;
}

.price-label {
  font-size: 13px;
  color: #A1887F;
  margin-bottom: 4px;
}

.price-value {
  font-size: 24px;
  font-weight: 700;
  color: #FF8FA3;
  font-family: "Nunito Sans", sans-serif;
}

.pay-type {
  font-size: 12px;
  color: #BCAAA4;
  margin-top: 4px;
}

/* 倒计时条 */
.countdown-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #FFF5E6 0%, #FFECCC 100%);
  color: #E6A23C;
  font-size: 13px;
  font-weight: 500;
}

.countdown-bar i {
  font-size: 14px;
}

/* 订单底部 */
.order-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-top: 1px solid #FFE4E9;
}

.shipping-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #A1887F;
}

.shipping-info i {
  color: #FF8FA3;
}

.order-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 操作按钮 */
.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 22px;
  border: none;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.action-btn.primary {
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  color: #fff;
}

.action-btn.primary:hover {
  box-shadow: 0 6px 16px rgba(255, 143, 163, 0.4);
}

.action-btn.danger {
  background: transparent;
  border: 2px solid #FF8FA3;
  color: #FF8FA3;
}

.action-btn.danger:hover {
  background: #FFF5F7;
}

.action-btn.warning {
  background: transparent;
  border: 2px solid #E6A23C;
  color: #E6A23C;
}

.action-btn.warning:hover {
  background: #FFF5E6;
}

.action-btn.success {
  background: linear-gradient(135deg, #98D8C8 0%, #67C23A 100%);
  color: #fff;
}

.action-btn.success:hover {
  box-shadow: 0 6px 16px rgba(103, 194, 58, 0.4);
}

.action-btn.ghost {
  background: transparent;
  border: 2px solid #BCAAA4;
  color: #A1887F;
}

.action-btn.ghost:hover {
  border-color: #A1887F;
  color: #5D4037;
}

.action-btn.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ========== 空订单 ========== */
.empty-order {
  text-align: center;
  padding: 80px 24px;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.1);
}

.empty-icon {
  width: 120px;
  height: 120px;
  margin: 0 auto 32px;
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4E9 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-icon i {
  font-size: 48px;
  color: #FF8FA3;
}

.empty-title {
  font-family: "Nunito Sans", sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: #5D4037;
  margin: 0 0 12px 0;
}

.empty-desc {
  font-size: 14px;
  color: #A1887F;
  margin: 0 0 32px 0;
}

.shop-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  border: none;
  border-radius: 25px;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.3);
}

.shop-btn:hover {
  box-shadow: 0 8px 24px rgba(255, 143, 163, 0.4);
}

/* ========== 弹窗样式 ========== */
.plush-dialog >>> .el-dialog {
  border-radius: 24px;
  overflow: hidden;
}

.plush-dialog >>> .el-dialog__header {
  padding: 24px 32px 16px;
  border-bottom: 1px solid #FFE4E9;
}

.plush-dialog >>> .el-dialog__title {
  font-family: "Nunito Sans", sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #5D4037;
}

.plush-dialog >>> .el-dialog__body {
  padding: 24px 32px;
}

.plush-dialog >>> .el-form-item__label {
  font-size: 14px;
  color: #A1887F;
  padding-bottom: 8px;
}

.plush-dialog >>> .el-input__inner {
  border-radius: 12px;
  border-color: #FFE4E9;
  transition: all 0.3s ease;
}

.plush-dialog >>> .el-input__inner:focus {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 3px rgba(255, 182, 193, 0.2);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 8px;
}

.dialog-btn {
  padding: 12px 28px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.dialog-btn.cancel {
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  color: #A1887F;
}

.dialog-btn.cancel:hover {
  border-color: #FFB6C1;
  color: #FF8FA3;
}

.dialog-btn.confirm {
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  border: none;
  color: #fff;
}

.dialog-btn.confirm:hover {
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.3);
}

/* 物流弹窗 */
.logistics-form .form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.logistics-form .form-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #FFE4E9;
}

.logistics-form .section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #5D4037;
  margin: 0 0 16px 0;
}

.logistics-form .section-title i {
  color: #FF8FA3;
}

/* 客服弹窗 */
.service-content {
  text-align: center;
  padding: 20px 0;
}

.service-content .qr-code {
  width: 200px;
  height: 200px;
  border-radius: 16px;
}

.service-tip {
  font-size: 14px;
  color: #A1887F;
  margin: 16px 0 0 0;
}

/* 评价弹窗 */
.star-rating {
  padding: 8px 0;
}

.star-rating >>> .el-rate {
  height: auto;
}

.star-rating >>> .el-rate__icon {
  font-size: 28px;
}

/* ========== 响应式适配 ========== */
@media (max-width: 992px) {
  .header-inner {
    flex-wrap: wrap;
    gap: 16px;
  }

  .header-search {
    width: 100%;
    order: 3;
  }

  .search-box {
    width: 100%;
  }

  .search-input {
    flex: 1;
    width: auto;
  }

  .order-tabs {
    flex-wrap: wrap;
  }

  .tab-btn {
    flex: 1 1 calc(50% - 4px);
  }

  .order-card-body {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .price-section {
    text-align: left;
    padding-left: 0;
    padding-top: 16px;
    border-top: 1px dashed #FFE4E9;
    width: 100%;
  }

  .order-card-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .order-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .action-btn {
    flex: 1;
    justify-content: center;
  }
}

@media (max-width: 576px) {
  .order-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .product-section {
    flex-direction: column;
    align-items: flex-start;
  }

  .product-img-wrap {
    width: 80px;
    height: 80px;
  }
}
</style>
