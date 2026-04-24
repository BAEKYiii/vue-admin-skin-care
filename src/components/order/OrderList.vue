<!--美妆订单列表组件 - 全新卡片式布局-->
<template>
  <div class="plush-order-list">
    <!-- 页面头部 -->
    <header class="list-header">
      <div class="header-content">
        <div class="header-title">
          <i class="fas fa-clipboard-list"></i>
          <h1>订单管理</h1>
        </div>
        <div class="header-stats">
          <div class="stat-item">
            <span class="stat-value">{{ orderTotal }}</span>
            <span class="stat-label">全部订单</span>
          </div>
        </div>
      </div>
    </header>

    <!-- 搜索筛选区 -->
    <section class="filter-section">
      <div class="filter-card">
        <div class="filter-header">
          <i class="fas fa-filter"></i>
          <span>筛选条件</span>
        </div>
        <div class="filter-body">
          <div class="filter-grid">
            <div class="filter-item">
              <label>订单编号</label>
              <el-input v-model="queryForm.orderNo" placeholder="请输入订单编号" clearable></el-input>
            </div>
            <div class="filter-item">
              <label>护肤品编号</label>
              <el-input v-model="queryForm.productNo" placeholder="请输入护肤品编号" clearable></el-input>
            </div>
            <div class="filter-item">
              <label>收货人</label>
              <el-input v-model="queryForm.user" placeholder="姓名/手机号" clearable></el-input>
            </div>
            <div class="filter-item">
              <label>订单状态</label>
              <el-select v-model="queryForm.orderState" placeholder="全部状态" clearable>
                <el-option v-for="item in orderStates" :key="item" :label="item" :value="item"></el-option>
              </el-select>
            </div>
            <div class="filter-item">
              <label>支付方式</label>
              <el-select v-model="queryForm.payType" placeholder="全部方式" clearable>
                <el-option v-for="(item,index) in payType" :key="index" :label="item" :value="item"></el-option>
              </el-select>
            </div>
            <div class="filter-item">
              <label>订单来源</label>
              <el-select v-model="queryForm.orderFrom" placeholder="全部来源" clearable>
                <el-option v-for="(item,index) in orderFrom" :key="index" :label="item" :value="item"></el-option>
              </el-select>
            </div>
          </div>
          <div class="filter-actions">
            <button class="btn-reset" @click="resetForm('queryForm')">
              <i class="fas fa-undo"></i>
              <span>重置</span>
            </button>
            <button class="btn-search" @click="queryOrder(orderSource)">
              <i class="fas fa-search"></i>
              <span>搜索</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 订单列表区 -->
    <section class="order-section">
      <div class="order-cards">
        <div class="order-card" v-for="(item, index) in tableData" :key="item.orderId">
          <!-- 订单卡片头部 -->
          <div class="card-header">
            <div class="order-no">
              <i class="fas fa-receipt"></i>
              <span>{{ item.orderNo }}</span>
            </div>
            <div class="order-status" :class="getStatusClass(item.orderState)">
              {{ item.orderState }}
            </div>
          </div>

          <!-- 订单卡片内容 -->
          <div class="card-body">
            <div class="info-row">
              <div class="info-col">
                <span class="label">护肤品编号</span>
                <span class="value">{{ item.productNo }}</span>
              </div>
              <div class="info-col">
                <span class="label">用户名称</span>
                <el-tooltip effect="dark" placement="top"
                            :content="'帐号：'+item.userAccount+', 联系方式：'+item.contactWay+', 地址：'+item.acceptAddress">
                  <span class="value link">{{ item.userName }}</span>
                </el-tooltip>
              </div>
              <div class="info-col">
                <span class="label">订单金额</span>
                <span class="value price">¥{{ item.payPrice }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-col">
                <span class="label">提交时间</span>
                <span class="value">{{ item.orderTime }}</span>
              </div>
              <div class="info-col">
                <span class="label">支付方式</span>
                <span class="value">{{ item.payType }}</span>
              </div>
              <div class="info-col">
                <span class="label">订单来源</span>
                <span class="value">{{ item.orderFrom }}</span>
              </div>
            </div>
          </div>

          <!-- 订单卡片底部 -->
          <div class="card-footer">
            <button v-if="item.orderState==='待发货'" class="btn-ship" @click="sendGoods(index)">
              <i class="fas fa-truck"></i>
              <span>确认发货</span>
            </button>
            <button v-else class="btn-detail" @click="orderInfo(index)">
              <i class="fas fa-eye"></i>
              <span>查看详情</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination-wrap">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :page-sizes="pageSizes"
          :page-size="pageSize"
          :current-page="pageIndex"
          layout="total, sizes, prev, pager, next, jumper"
          :total="orderTotal">
        </el-pagination>
      </div>
    </section>

    <!-- 物流信息弹窗 -->
    <el-dialog title="物流信息" class="plush-dialog" :close-on-click-modal="false" :visible.sync="dialogFormVisible" width="600px">
      <el-form :model="alterForm" :rules="alterRules" ref="changeFrom" label-width="0">
      <div class="dialog-form">
        <div class="form-section">
          <h4><i class="fas fa-box"></i> 订单信息</h4>
          <div class="form-grid">
            <div class="form-item">
              <label>订单编号</label>
              <el-input v-model="alterForm.orderNo" readonly></el-input>
            </div>
            <div class="form-item">
              <label>快递公司</label>
              <el-select v-model="alterForm.parcelName" filterable placeholder="请选择" style="width: 100%">
                <el-option v-for="(item,index) in Parcel" :key="index" :label="item" :value="item"></el-option>
              </el-select>
            </div>
          </div>
        </div>
        <div class="form-section">
          <h4><i class="fas fa-map-marker-alt"></i> 收货信息</h4>
          <div class="form-grid">
            <div class="form-item">
              <label>收货人</label>
              <el-input v-model="alterForm.receiver" placeholder="请输入收货人"></el-input>
            </div>
            <div class="form-item">
              <label>联系方式</label>
              <el-input v-model="alterForm.receiverTel" placeholder="请输入联系方式"></el-input>
            </div>
          </div>
          <div class="form-item full">
            <label>收货地址</label>
            <el-input v-model="alterForm.receiverAdd" placeholder="请输入收货地址"></el-input>
          </div>
        </div>
        <div class="form-section">
          <h4><i class="fas fa-store"></i> 发货信息</h4>
          <div class="form-grid">
            <div class="form-item">
              <label>发货人</label>
              <el-input v-model="alterForm.sender" placeholder="请输入发货人"></el-input>
            </div>
            <div class="form-item">
              <label>联系方式</label>
              <el-input v-model="alterForm.senderTel" placeholder="请输入联系方式"></el-input>
            </div>
          </div>
          <div class="form-item full">
            <label>发货地址</label>
            <el-input v-model="alterForm.senderAdd" placeholder="请输入发货地址"></el-input>
          </div>
        </div>
      </div>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <button class="btn-cancel" @click="cancelChange('changeFrom')">取消</button>
        <button class="btn-confirm" @click="submitInfo('changeFrom')">确认发货</button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "OrderList",
  data(){
    return{
      Sender: "",
      SenderTel: "400-626-1123",
      SenderAdd: "广州软件学院",
      Parcel: ['物流','邮政快递','中通快递','圆通快递','百世快递'],
      dialogFormVisible:false,
      handleIndex:0,
      orderTotal: 0, // 数据的总条数
      pageIndex: 1, //当前页面显示的页码
      pageSize: 10, // 每页显示的数据条数
      pageSizes:[5,10,30,60,100,200,400],
      // 存储数据的对象，获取到的数据存储到这里
      orderSource:{},
      // 查询后的数据，方便分页方法的使用
      orderTemp:{},
      //搜索表单
      queryForm:{
        orderNo:'',   /*订单编号*/
        productNo:'', /*美妆编号*/
        user: '',   /*收货人*/
        orderState:'',/*订单状态*/
        payType:'',  /*支付方式*/
        orderFrom:'',  /*订单来源*/
      },
      // 修改物流信息表单
      alterForm:{
        orderNo:'',
        receiver:undefined,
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
          {min: 1, max: 11, message: '请填写正确的联系方式', trigger: 'blur' }],
        receiverAdd:[{ required: true, message: '请填写收货人地址', trigger: 'blur' },
          {min: 1, max: 30, message: '地址不允许超过30个字符', trigger: 'blur' }],
        sender: [{ required: true, message: '请填写收货人', trigger: 'blur' },
          { min: 1, max: 30, message: '名称长度不允许超过 30 个字符', trigger: 'blur' }],
        senderTel:[{ required: true, message: '请填写收货人联系方式', trigger: 'blur' },
          {min: 1, max: 12, message: '请填写正确的联系方式', trigger: 'blur' }],
        senderAdd:[{ required: true, message: '请填写收货人地址', trigger: 'blur' },
          {min: 1, max: 30, message: '地址不允许超过30个字符', trigger: 'blur' }],
      },
      orderStates:['待付款','待发货','已发货','已收货','已评价','开通成功'],
      payType:['微信','支付宝'],
      orderFrom:['APP订单','网页商城'],
      tableData: [],
    }
  },
  created() {
    this.reqInfo();
  },
  methods: {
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
    sendGoods(index){
      this.alterForm.orderNo = this.tableData[index].orderNo;
      this.alterForm.receiver = this.tableData[index].userName;
      this.alterForm.receiverTel = this.tableData[index].contactWay;
      this.alterForm.receiverAdd = this.tableData[index].acceptAddress;
      this.alterForm.sender = this.Sender
      this.alterForm.senderTel=this.SenderTel;
      this.alterForm.senderAdd=this.SenderAdd;
      this.handleIndex = index;
      this.dialogFormVisible = true;
    },
    submitInfo(formName){
      this.$refs[formName].validate((valid) => {
        if (valid) {
          let loading = this.$loading({lock: true, text: "数据提交中",background:"rgba(255,255,255,0.2)"});
          this.$http.post('/logistics/addInfo',this.$qs.stringify(this.alterForm)).then((rep)=>{
            if(rep.data.code===200){
              let orderId = this.tableData[this.handleIndex].orderId;
              let orderState = '已发货';
              this.$http.post('/order/update?orderId='+orderId+'&orderState='+orderState).then((rep)=>{
                if(rep.data.code===200){
                  loading.close();
                  this.reqInfo();
                  this.dialogFormVisible=false;
                  this.$notify({title: '成功', message: '物流信息更新成功', type: 'success'});
                }else{
                  this.$msg.error(rep.data.message)
                }
              }).catch((err)=>{this.$msg.error(err)})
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
    orderInfo(index){
      let orderNo = this.tableData[index].orderNo;
      this.$router.push({path:'/OrderDetail',query:{orderNo:orderNo,state:'0'}})
    },
    isSaleState(index){
      this.$http.post('/product/update?productId=' + this.tableData[index].productId + '&isSale=' + this.tableData[index].isSale).then((rep) => {
        if (rep.data.code === 200) {
          if (this.tableData[index].isSale) {
            this.$notify({title: '成功', message: this.tableData[index].productName+'\t已上架', type: 'success'});
          } else {
            this.$notify({title: '成功', message: this.tableData[index].productName+'\t已下架', type: 'success'});
          }
        }
      }).catch((err) => {
        this.$msg.error(err)
      })
    },
    isNewState(index){
      this.$http.post('/product/update?productId='+this.tableData[index].productId+'&isSale='+this.tableData[index].isNew).then((rep)=>{
        if(rep.data.code===200){
          if(this.tableData[index].isNew){
            this.$notify({title: '成功', message: this.tableData[index].productName+'\t设为新品', type: 'success'});
          }else{
            this.$notify({title: '成功', message: this.tableData[index].productName+'\t设为正常', type: 'success'});
          }
        }
      }).catch((err)=>{this.$msg.error(err)})
    },
    //重置按钮调用函数
    resetForm(formName) {
      this.$refs[formName].resetFields();
    },
    //查询按钮操作
    queryOrder(data){
      this.orderTemp=[];
      let queryData = this.queryForm;
      let count =0;
      if(queryData.orderNo.length===0 &&
        queryData.productNo.length===0 &&
        queryData.user.length===0 &&
        queryData.orderState.length===0 &&
        queryData.payType.length===0 &&
        queryData.orderFrom.length===0
      ){
        this.orderTemp = this.orderSource;
        this.orderTotal = this.orderSource.length;
      }else{
        for(let i=0;i<data.length;i++){
          if(queryData.orderNo.length!==0){
            if(data[i].orderNo===queryData.orderNo){
              this.orderTemp.push(data[i]);
              count++;
            }
          }
          if(queryData.productNo.length!==0){
            if(data[i].productNo===queryData.productNo){
              this.orderTemp.push(data[i]);
              count++;
            }
          }
          if(queryData.user.length!==0){
            if(data[i].userName.indexOf(queryData.user)!==-1){
              this.orderTemp.push(data[i]);
              count++;
            } else if(data[i].contactWay.indexOf(queryData.user)!==-1){
              this.orderTemp.push(data[i]);
              count++;
            }
          }
          if(queryData.orderState.length!==0){
            if(data[i].orderState.indexOf(queryData.orderState)!==-1){
              this.orderTemp.push(data[i]);
              count++;
            }
          }
          if(queryData.payType.length!==0){
            if(data[i].payType.indexOf(queryData.payType)!==-1){
              this.orderTemp.push(data[i]);
              count++;
            }
          }
          if(queryData.orderFrom.length!==0){
            if(data[i].orderFrom.indexOf(queryData.orderFrom)!==-1){
              this.orderTemp.push(data[i]);
              count++;
            }
          }
        }
        this.orderTotal=count;
      }
      this.handleSizeChange(this.pageSize);
    },
    //表格分页操作
    handleSizeChange(pageSize) {
      this.pageSize=pageSize;
      this.handleCurrentChange(this.pageIndex);
    },
    handleCurrentChange(pageIndex) {
      this.pageIndex=pageIndex;
      this.currentChangePage(this.orderTemp, pageIndex);
    },
    currentChangePage(data, pageIndex) {
      // 分页开始的下标
      let i = (pageIndex - 1) * this.pageSize;// 当前页面选中的分页下标-1 * 展示的数据的条数
      // 分页结束的下标
      let sum = pageIndex * this.pageSize;// 当前页面选中的分页下标 * 展示的数据的条数
      if(sum > this.orderTotal){
        sum = this.orderTotal;
      }

      // 让原有的数据清空，原有的数据有一个王小虎在哪里，所以清空掉！
      this.tableData = [];

      // 这一段就是分页的核心代码，利用for循环和计算出来的下标，实现数据的分割！
      for (; i < sum; i++) {
        this.tableData.push(data[i]);
      }
    },
    reqInfo(){
      let loading = this.$loading({lock: true, text: "数据加载中",spinner: "el-icon-loading",background:"rgba(255,255,255,0.1)"});
      this.$http.post('/order/findCount').then((rep)=>{
        if(rep.data.code ===200){
          loading.close()
          this.pageSize = this.orderTotal = rep.data.data;
          this.pageSizes.push(this.orderTotal);
          this.$http.post('/order/findAll').then((rep)=>{
            if(rep.data.code ===200){
              this.tableData = rep.data.data;
              this.orderSource=this.orderTemp=this.tableData;
              this.handleSizeChange(this.pageSize);
            }else{
              this.$msg.error(rep.data.message);
            }
          }).catch((err)=>{
            loading.close()
            this.$msg.error(err);
          })
        }else{
          this.$msg.error(rep.data.message);
        }
      }).catch((err)=>{
        this.$msg.error(err);
      })
    }
  }
}
</script>

<style scoped>
/* ========================================
   美妆商城订单列表 - 全新卡片式布局
   ======================================== */
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

.plush-order-list {
  min-height: 100vh;
  background: linear-gradient(135deg, #FFFAF5 0%, #FFF0F3 50%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
  padding-bottom: 40px;
}

/* ========== 页面头部 ========== */
.list-header {
  background: #fff;
  padding: 24px 40px;
  box-shadow: 0 4px 24px rgba(255, 182, 193, 0.12);
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 14px;
}

.header-title i {
  font-size: 28px;
  color: #FF8FA3;
}

.header-title h1 {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #5D4037;
}

.header-stats {
  display: flex;
  gap: 24px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 24px;
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4E9 100%);
  border-radius: 16px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #FF8FA3;
}

.stat-label {
  font-size: 13px;
  color: #A1887F;
  margin-top: 2px;
}

/* ========== 筛选区域 ========== */
.filter-section {
  max-width: 1400px;
  margin: 24px auto 0;
  padding: 0 40px;
}

.filter-card {
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 6px 24px rgba(255, 182, 193, 0.08);
  overflow: hidden;
}

.filter-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 24px;
  background: linear-gradient(135deg, #FFF9FA 0%, #FFF5F7 100%);
  border-bottom: 1px solid #FFE4E9;
  font-size: 15px;
  font-weight: 700;
  color: #5D4037;
}

.filter-header i {
  color: #FF8FA3;
}

.filter-body {
  padding: 24px;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-item label {
  font-size: 13px;
  font-weight: 600;
  color: #A1887F;
}

.filter-item >>> .el-input__inner,
.filter-item >>> .el-select .el-input__inner {
  border-radius: 12px;
  border-color: #FFE4E9;
  transition: all 0.3s ease;
}

.filter-item >>> .el-input__inner:focus,
.filter-item >>> .el-select .el-input__inner:focus {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 3px rgba(255, 182, 193, 0.15);
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px dashed #FFE4E9;
}

.btn-reset, .btn-search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-reset {
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  color: #A1887F;
}

.btn-reset:hover {
  border-color: #FFB6C1;
  color: #FF8FA3;
}

.btn-search {
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  border: none;
  color: #fff;
}

.btn-search:hover {
  box-shadow: 0 6px 20px rgba(255, 143, 163, 0.4);
}

/* ========== 订单卡片区 ========== */
.order-section {
  max-width: 1400px;
  margin: 24px auto 0;
  padding: 0 40px;
}

.order-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.order-card {
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 6px 24px rgba(255, 182, 193, 0.08);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.order-card:hover {
  box-shadow: 0 12px 40px rgba(255, 182, 193, 0.15);
}

.order-card .card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: linear-gradient(135deg, #FFF9FA 0%, #FFF5F7 100%);
  border-bottom: 1px solid #FFE4E9;
}

.order-no {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
}

.order-no i {
  color: #FF8FA3;
}

.order-status {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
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

.order-card .card-body {
  padding: 20px;
}

.info-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-col .label {
  font-size: 12px;
  color: #A1887F;
}

.info-col .value {
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
}

.info-col .value.link {
  color: #FF8FA3;
  cursor: pointer;
}

.info-col .value.price {
  color: #FF8FA3;
  font-size: 18px;
  font-weight: 700;
}

.order-card .card-footer {
  display: flex;
  justify-content: flex-end;
  padding: 16px 20px;
  border-top: 1px dashed #FFE4E9;
}

.btn-ship, .btn-detail {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 24px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-ship {
  background: linear-gradient(135deg, #98D8C8 0%, #67C23A 100%);
  border: none;
  color: #fff;
}

.btn-ship:hover {
  box-shadow: 0 6px 16px rgba(103, 194, 58, 0.4);
}

.btn-detail {
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  border: none;
  color: #fff;
}

.btn-detail:hover {
  box-shadow: 0 6px 16px rgba(255, 143, 163, 0.4);
}

/* ========== 分页 ========== */
.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 32px;
  padding: 24px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 6px 24px rgba(255, 182, 193, 0.08);
}

/* ========== 弹窗样式 ========== */
.plush-dialog >>> .el-dialog {
  border-radius: 24px;
  overflow: hidden;
}

.plush-dialog >>> .el-dialog__header {
  padding: 20px 28px;
  background: linear-gradient(135deg, #FFF9FA 0%, #FFF5F7 100%);
  border-bottom: 1px solid #FFE4E9;
}

.plush-dialog >>> .el-dialog__title {
  font-size: 18px;
  font-weight: 700;
  color: #5D4037;
}

.plush-dialog >>> .el-dialog__body {
  padding: 0;
}

.dialog-form {
  padding: 24px 28px;
}

.form-section {
  margin-bottom: 24px;
}

.form-section:last-child {
  margin-bottom: 0;
}

.form-section h4 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px;
  font-size: 15px;
  font-weight: 700;
  color: #5D4037;
}

.form-section h4 i {
  color: #FF8FA3;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.form-item.full {
  grid-column: span 2;
}

.form-item label {
  font-size: 13px;
  font-weight: 600;
  color: #A1887F;
}

.form-item >>> .el-input__inner {
  border-radius: 12px;
  border-color: #FFE4E9;
}

.form-item >>> .el-input__inner:focus {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 3px rgba(255, 182, 193, 0.15);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 28px;
  border-top: 1px solid #FFE4E9;
}

.btn-cancel, .btn-confirm {
  padding: 12px 32px;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-cancel {
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  color: #A1887F;
}

.btn-cancel:hover {
  border-color: #FFB6C1;
  color: #FF8FA3;
}

.btn-confirm {
  background: linear-gradient(135deg, #98D8C8 0%, #67C23A 100%);
  border: none;
  color: #fff;
}

.btn-confirm:hover {
  box-shadow: 0 6px 20px rgba(103, 194, 58, 0.4);
}

/* ========== 响应式适配 ========== */
@media (max-width: 1200px) {
  .order-cards {
    grid-template-columns: 1fr;
  }

  .filter-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .list-header {
    padding: 20px;
  }

  .header-content {
    flex-direction: column;
    gap: 16px;
  }

  .filter-section, .order-section {
    padding: 0 16px;
  }

  .filter-grid {
    grid-template-columns: 1fr;
  }

  .info-row {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}
</style>

