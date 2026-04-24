<template>
  <div class="plush-cart">
    <!-- 页面头部 -->
    <header class="cart-header">
      <div class="header-inner">
        <router-link to="/RecommendHome" class="brand-link">
<!--          <i class="fas fa-heart"></i>-->
<!--          <span class="brand-name">护肤品商城</span>-->
        </router-link>
        <div class="header-title">
          <h1>我的购物车</h1>
          <p class="header-tip">温馨提示：护肤品是否购买成功，以最终下单为准，请尽快结算</p>
        </div>
        <button v-if="tableData && tableData.length !== 0" class="clear-btn" @click="clearCart" title="清空购物车">
          <i class="fas fa-trash-alt"></i>
          <span>清空</span>
        </button>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="cart-main" v-if="tableData">
      <!-- 有商品时 -->
      <div class="cart-content" v-if="tableData.length !== 0">
        <!-- 美妆列表 -->
        <div class="plush-list-card">
          <div class="list-header">
            <label class="select-all">
              <input type="checkbox" v-model="selectAll" @change="toggleSelectAll">
              <span class="checkmark"></span>
              <span class="label-text">全选</span>
            </label>
            <span class="col-name">护肤品信息</span>
            <span class="col-spec">规格</span>
            <span class="col-price">单价</span>
            <span class="col-qty">数量</span>
            <span class="col-discount">会员优惠</span>
            <span class="col-subtotal">小计</span>
            <span class="col-action">操作</span>
          </div>

          <div class="plush-item" v-for="(item, index) in tableData" :key="item.cartId">
            <label class="item-select">
              <input type="checkbox" v-model="item.selected" @change="handleItemSelect">
              <span class="checkmark"></span>
            </label>

            <router-link :to="'/MallPurchase?id=' + item.productId" class="plush-info">
              <div class="plush-img-wrap">
                <img :src="item.productUrl" :alt="item.productName" class="plush-img">
              </div>
              <span class="plush-name">{{ item.productName }}</span>
            </router-link>

            <span class="plush-spec">{{ item.productSpecs || '-' }}</span>

            <span class="plush-price">¥{{ item.productPrice }}</span>

            <div class="plush-qty">
              <button class="qty-btn" @click="decreaseQty(index)" :disabled="item.payAmount <= 1">
                <i class="fas fa-minus"></i>
              </button>
              <input type="number" v-model.number="item.payAmount" @change="calculationPrice(index)" :min="1" :max="item.productStock" class="qty-input">
              <button class="qty-btn" @click="increaseQty(index)" :disabled="item.payAmount >= item.productStock">
                <i class="fas fa-plus"></i>
              </button>
            </div>

            <span class="plush-discount">
              <span v-if="item.discount === 100" class="no-discount">-</span>
              <span v-else class="has-discount">
                <i class="fas fa-heart"></i>
                {{ item.discount }}折
              </span>
            </span>

            <span class="plush-subtotal">¥{{ item.totalPrice }}</span>

            <button class="delete-btn" @click="deleteProduct(index)" title="移除">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>

        <!-- 结算栏 -->
        <div class="settlement-bar">
          <div class="bar-left">
            <router-link to="/RecommendHome" class="continue-shop">
              <i class="fas fa-arrow-left"></i>
              <span>继续选购</span>
            </router-link>
            <span class="divider"></span>
            <span class="cart-summary">
              共 <em>{{ tableData.length }}</em> 件护肤品，已选 <em>{{ selectedData.length }}</em> 件
            </span>
          </div>
          <div class="bar-right">
            <div class="total-section">
              <span class="total-label">合计：</span>
              <span class="total-price">¥{{ summation.toFixed(2) }}</span>
            </div>
            <button class="checkout-btn" :disabled="selectedData.length === 0" @click="buy">
              <span>去结算</span>
              <i class="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- 空购物车 -->
      <div v-else class="empty-cart">
        <div class="empty-icon">
          <i class="fas fa-heart"></i>
        </div>
        <h2 class="empty-title">您的购物车空空如也</h2>
        <p class="empty-desc">去挑选一些护肤品商品吧，让生活更有仪式感</p>
        <button class="shop-btn" @click="goShopping">
          <i class="fas fa-heart"></i>
          <span>去选购护肤品</span>
        </button>
      </div>
    </main>

    <!-- 收货地址弹窗 -->
    <el-dialog title="收货地址" class="doll-dialog addressdoll-dialog" width="480px" :visible.sync="addressFormVisible">
      <el-form :model="addressForm" :rules="addressRules" ref="addressForm" label-position="top">
        <el-form-item label="所在地区" prop="selectedOptions">
          <el-cascader :options="options" separator=" " v-model="addressForm.selectedOptions" placeholder="请选择省/市/区" style="width: 100%"></el-cascader>
        </el-form-item>
        <el-form-item label="详细地址" prop="detailAddress">
          <el-input v-model="addressForm.detailAddress" placeholder="请输入详细地址" autocomplete="off"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="addressFormVisible = false">取消</button>
        <button class="dialog-btn confirm" @click="submitForm('addressForm')">确定</button>
      </div>
    </el-dialog>

    <!-- 订单信息弹窗 -->
    <el-dialog title="确认订单" class="doll-dialog orderdoll-dialog" width="560px" :visible.sync="orderFormVisible">
      <el-form :model="baseInfo" class="order-form" :rules="baseInfoRules" ref="order" label-position="top">
        <el-form-item label="收货人" prop="userName">
          <el-input v-model="baseInfo.userName" placeholder="请输入收货人姓名" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="联系方式" prop="contactWay">
          <el-input v-model="baseInfo.contactWay" placeholder="请输入手机号码" autocomplete="off"></el-input>
        </el-form-item>
        <el-form-item label="收货地址" prop="acceptAddress">
          <div class="address-input-wrap">
            <el-input v-model="baseInfo.acceptAddress" readonly placeholder="请选择收货地址"></el-input>
            <button type="button" class="edit-address-btn" @click="addressFormVisible = true">
              <i class="fas fa-edit"></i>
            </button>
          </div>
        </el-form-item>
        <el-form-item label="应付金额">
          <div class="pay-amount">
            <span class="currency">¥</span>
            <span class="amount">{{ baseInfo.payMoney }}</span>
          </div>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="orderFormVisible = false">取消</button>
        <button class="dialog-btn pay" @click="createOrder('order')">
          <i class="fas fa-credit-card"></i>
          <span>立即付款</span>
        </button>
      </div>
    </el-dialog>

    <!-- 底部 -->
    <MallFooter></MallFooter>
  </div>
</template>

<script>
import {regionData, CodeToText} from 'element-china-area-data'
import MallFooter from "../mall/MallFooter";
    export default {
      name: "ShoppingCart",
      components: {
        MallFooter
      },
      data() {
        let validateOption = (rule, value, callback) => {
          if (value === null || value.length===0) {
            callback(new Error('请选择收货地址'));
          } else {
            callback();
          }
        };
        let validaddress = (rule, value, callback) => {
          if (value === null || value.trim().length===0) {
            callback(new Error('请填写详细地址'));
          } else {
            callback();
          }
        };
        let validateUserName = (rule, value, callback) => {
          if (value === null || value.trim().length===0) {
            callback(new Error('请填写收货人'));
          } else {
            callback();
          }
        };
        let validateContactWay = (rule, value, callback) => {
          //匹配手机号正则表达式
          let regex = /^1[3-9]\d{9}$/;
          if (value === null || value.trim().length===0) {
            callback(new Error('请填写联系方式'));
          } else if(!regex.test(value)){
            callback(new Error('请填写正确的手机号'));
          } else {
            callback();
          }
        };
        let validacceptAddress = (rule, value, callback) => {
          if (value === null || value.trim().length===0) {
            callback(new Error('请填写收货地址'));
          } else {
            callback();
          }
        };
        return {
          tableData:null,
          selectedData:[],
          summation:0,
          selectAll: false,
          options: regionData,
          addressForm:{
            selectedOptions: [],
            detailAddress:''     //详细地址
          },
          addressRules:{
            selectedOptions:[{ validator: validateOption, trigger: 'blur' }],
            detailAddress:[{ validator: validaddress, trigger: 'blur' }]
          },
          addressFormVisible:false,
          orderFormVisible:false,
          orders:[],
          baseInfo:{
            userName:this.$store.state.user['userName'],
            contactWay:'',
            payMoney:0,
            acceptAddress:this.$store.state.user['userAddress'],
          },
          baseInfoRules:{
            userName:[{ validator: validateUserName, trigger: 'blur' }],
            contactWay:[{ validator: validateContactWay, trigger: 'blur' }],
            acceptAddress:[{ validator: validacceptAddress, trigger: 'blur' }]
          },
        }
      },
      methods:{
        parsePrice(priceStr) {
          if (!priceStr) return 0;
          // 提取第一个数字（包括小数）
          const match = String(priceStr).match(/\d+(\.\d+)?/);
          return match ? parseFloat(match[0]) : 0;
        },
        // 全选/取消全选
        toggleSelectAll() {
          if (this.tableData) {
            this.tableData.forEach(item => {
              this.$set(item, 'selected', this.selectAll);
            });
            this.handleItemSelect();
          }
        },
        // 处理单个商品选择
        handleItemSelect() {
          this.selectedData = this.tableData.filter(item => item.selected);
          this.selectAll = this.tableData.length > 0 && this.selectedData.length === this.tableData.length;
          this.calculateSummation();
        },
        // 计算总价（含VIP折扣）
        calculateSummation() {
          this.summation = 0;
          if (this.selectedData && this.selectedData.length > 0) {
            // 先计算原价总额
            let originalTotal = 0;
            for (let i = 0; i < this.selectedData.length; i++) {
              originalTotal += this.selectedData[i].payAmount * this.selectedData[i].productPrice;
            }

            // 根据总金额判断VIP折扣等级
            let isVip = this.$store.state.user['isVip'];
            let discountRate = 100; // 默认无折扣
            if (isVip) {
              if (originalTotal >= 5000) {
                discountRate = 90;
              } else if (originalTotal >= 1000) {
                discountRate = 95;
              } else {
                discountRate = 98;
              }
            }

            // 更新每个商品的折扣和小计
            for (let i = 0; i < this.selectedData.length; i++) {
              this.selectedData[i].discount = discountRate;
              this.selectedData[i].totalPrice = (this.selectedData[i].payAmount * this.selectedData[i].productPrice * discountRate / 100).toFixed(2);
            }

            // 同步更新tableData中对应商品的折扣显示
            if (this.tableData) {
              for (let i = 0; i < this.tableData.length; i++) {
                if (this.tableData[i].selected) {
                  this.tableData[i].discount = discountRate;
                  this.tableData[i].totalPrice = (this.tableData[i].payAmount * this.tableData[i].productPrice * discountRate / 100).toFixed(2);
                } else if (isVip) {
                  // 未选中的商品显示默认98折
                  this.tableData[i].discount = 98;
                  this.tableData[i].totalPrice = (this.tableData[i].payAmount * this.tableData[i].productPrice * 98 / 100).toFixed(2);
                } else {
                  this.tableData[i].discount = 100;
                  this.tableData[i].totalPrice = (this.tableData[i].payAmount * this.tableData[i].productPrice).toFixed(2);
                }
              }
            }

            // 计算折扣后的总价
            this.summation = Math.round(originalTotal * discountRate) / 100;
          } else {
            // 没有选中商品时，重置所有商品的折扣显示
            let isVip = this.$store.state.user['isVip'];
            if (this.tableData) {
              for (let i = 0; i < this.tableData.length; i++) {
                if (isVip) {
                  this.tableData[i].discount = 98;
                  this.tableData[i].totalPrice = (this.tableData[i].payAmount * this.tableData[i].productPrice * 98 / 100).toFixed(2);
                } else {
                  this.tableData[i].discount = 100;
                  this.tableData[i].totalPrice = (this.tableData[i].payAmount * this.tableData[i].productPrice).toFixed(2);
                }
              }
            }
          }
        },
        // 减少数量
        decreaseQty(index) {
          if (this.tableData[index].payAmount > 1) {
            this.tableData[index].payAmount--;
            this.calculationPrice(index);
          }
        },
        // 增加数量
        increaseQty(index) {
          if (this.tableData[index].payAmount < this.tableData[index].productStock) {
            this.tableData[index].payAmount++;
            this.calculationPrice(index);
          }
        },
        submitForm(formName) {
          this.$refs[formName].validate((valid) => {
            if (valid) {
              let str='';
              let ad = this.addressForm.selectedOptions;
              for (let i=0,len=ad.length;i<len;i++){
                str +=CodeToText[ad[i]]+' ';
              }
              str+='('+this.addressForm.detailAddress+')';
              this.baseInfo.acceptAddress=str;
              this.addressFormVisible=false;
            } else {
              return false;
            }
          });
        },
        buy(){
          //总支付金额
          this.baseInfo.payMoney = this.summation;
          if(this.baseInfo.userName!==null && this.baseInfo.userName.length===0){
            this.baseInfo.userName = this.$store.state.user['userName'];
          }
          if(this.baseInfo.contactWay!==null && this.baseInfo.contactWay.length===0){
            if(this.$store.state.user['telephone']===null || this.$store.state.user['telephone'].length===0){
              this.$confirm('检测到您未绑定手机号，快递小哥哥将无法找到您', '提示', {
                confirmButtonText: '现在绑定',
                cancelButtonText: '临时填写',
                type: 'warning'
              }).then(() => {this.$router.push('/personalCenter')}).catch(() => {
                this.orderFormVisible=true;
              });
            }else{
              this.baseInfo.contactWay = this.$store.state.user['telephone'];
              this.orderFormVisible=true;
            }
          }else{
            this.orderFormVisible=true;
          }



        },
        async createOrder() {
          // 1. 检查收货地址
          if (!this.baseInfo.acceptAddress) {
            this.$message({ type: 'error', message: '请填写收货地址' });
            return;
          }

          // 2. 准备数据
          this.orders = [];
          let cartIds = [];

          // 3. 逐个验证选中的商品，确保商品存在、上架且库存充足
          for (let index = 0; index < this.selectedData.length; index++) {
            const item = this.selectedData[index];

            // 3.1 根据 productId 获取最新商品信息
            const product = await this.fetchProductDetail(item.productId);
            if (!product) {
              // 商品不存在，仅弹出提示，不自动移除
              this.$message.error(`商品“${item.productName}”不存在，无法购买`);
              return; // 中断下单流程
            }

            // 3.2 检查商品是否上架（根据后端实际字段调整，可能是 isSale 或 is_sale）
            if (product.isSale !== true && product.isSale !== 1) {
              this.$message.error(`商品“${item.productName}”已下架，无法购买`);
              return;
            }

            // 3.3 检查库存
            if (product.productStock < item.payAmount) {
              this.$message.error(`商品“${item.productName}”库存不足（当前库存：${product.productStock}）`);
              return;
            }

            // 3.4 构建单个订单对象（使用最新 productNo）
            let order = {
              orderNo: this.getDateNow(),               // 子订单号（已改进为毫秒+随机数，确保唯一）
              userAccount: this.$store.state.user['accountNumber'], // 用户账户
              productNo: product.productNo,              // ✅ 使用从数据库查出的最新 productNo
              payPrice: Number(item.totalPrice),         // 支付金额（小计）
              payAmount: Number(item.payAmount),         // 购买数量
              userName: this.baseInfo.userName || '',    // 收货人
              contactWay: this.baseInfo.contactWay || '', // 联系方式
              acceptAddress: this.baseInfo.acceptAddress, // 收货地址
              orderTime: new Date().toISOString().slice(0, 19).replace('T', ' '), // 下单时间
              productSpecs: item.productSpecs || '默认规格', // 规格
              payType: '支付宝',                          // 支付方式
              orderFrom: '网页商城',                       // 订单来源
              orderState: '待付款',                        // 订单状态
              returnState: false                          // 未退货
            };

            cartIds.push(item.cartId); // 收集购物车ID，用于下单后删除
            this.orders.push(order);   // 加入订单列表
          }

          // 4. 生成主订单号（随机数）
          let orderNo = String(Math.floor(Math.random() * 90000 + 10000));

          // 5. 准备发送给后端的参数
          let send = {
            orderNo: orderNo,
            ordersInfo: JSON.stringify(this.orders),
            cartIds: JSON.stringify(cartIds)
          };

          // 6. 显示加载中
          let loading = this.$loading({ lock: true, text: "订单处理中", background: "rgba(255,255,255,0.1)" });

          // 7. 发送请求
          try {
            const rep = await this.$http.post('/order/cartOrder', this.$qs.stringify(send));
            loading.close();

            if (rep.data.code === 200) {
              // 下单成功，刷新购物车（此时已删除购物车中的商品）
              this.reqInfo();

              // 弹出成功提示，并跳转支付
              this.$alert('下单成功，正在为您创建订单，请及时付款！', '下单成功', {
                confirmButtonText: '确定',
                type: 'success',
                callback: () => {
                  let orderName = this.getCurrentDate() + '商城-' + this.baseInfo.userName + '购物车支付订单';
                  let payPrice = this.baseInfo.payMoney; // 总支付金额
                  let loading = this.$loading({ lock: true, text: "正在跳转支付页面", background: "rgba(255,255,255,0.1)" });

                  this.$http.post('/alipay/create?orderNo=' + orderNo + '&orderName=' + orderName + '&payPrice=' + payPrice)
                    .then((response) => {
                      loading.close();
                      const div = document.createElement('div');
                      div.innerHTML = response.data;
                      document.body.appendChild(div);
                      document.forms[document.forms.length - 1].submit();
                    })
                    .catch((err) => {
                      loading.close();
                      this.$msg.error(err);
                    });
                }
              });
            } else {
              this.$message.warning(rep.data.message || '下单失败');
            }
          } catch (err) {
            loading.close();
            console.error('订单失败详情：', err.response);
            if (err.response && err.response.data) {
              console.error('后端返回错误信息：', err.response.data);
              this.$message.error('下单失败：' + (err.response.data.message || err.message));
            } else {
              this.$msg.error(err);
            }
          }
        },
        getCurrentDate(){
          let time = new Date(); // 时间戳
          let year= String(time.getFullYear()); // 年
          let mouth= String(time.getMonth() + 1); // 月
          let day= String(time.getDate()); // 日
          let hours= String(time.getHours()); // 时
          let minute= String(time.getMinutes()); // 分
          return year+'-'+mouth+'-'+day+' '+hours+':'+minute+' ';
        },
        getDateNow() {
          const time = new Date();
          const year = String(time.getFullYear()).slice(-2);                // 后两位年份
          const month = String(time.getMonth() + 1).padStart(2, '0');       // 月份补零
          const day = String(time.getDate()).padStart(2, '0');              // 日期补零
          const hours = String(time.getHours()).padStart(2, '0');           // 小时补零
          const minutes = String(time.getMinutes()).padStart(2, '0');       // 分钟补零
          const seconds = String(time.getSeconds()).padStart(2, '0');       // 秒补零
          const milliseconds = String(time.getMilliseconds()).padStart(3, '0'); // 毫秒补零
          const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0'); // 随机3位
          return year + month + day + hours + minutes + seconds + milliseconds+ random; // 总共 17 位
        },
        calculationPrice(index) {
          // 更新selectedData中对应商品的数量
          if (this.tableData[index].selected) {
            // 找到selectedData中对应的商品并更新
            for (let i = 0; i < this.selectedData.length; i++) {
              if (this.selectedData[i].cartId === this.tableData[index].cartId) {
                this.selectedData[i].payAmount = this.tableData[index].payAmount;
                break;
              }
            }
          }
          // 重新计算总价和折扣
          this.calculateSummation();
        },
        deleteProduct(index){
          this.$confirm('此护肤品将从购物车中移除?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            let loading = this.$loading({lock: true, text: "数据提交中",background:"rgba(255,255,255,0.1)"});
            this.$http.post('/shoppingCart/deleteById?cartId='+this.tableData[index].cartId).then((rep)=>{
              loading.close();
              if(rep.data.code===200){
                this.reqInfo();
                this.$message({type: 'success', message: '移除成功!'});
              }
            }).catch((err)=>{loading.close();this.$msg.error(err)})
          }).catch(() => {});
        },
        handleSelectionChange(val){
          this.summation=0;
          this.selectedData=val;
          for(let i=0,len=this.selectedData.length;i<len;i++){
            this.summation+=Number(this.selectedData[i].totalPrice);
          }
        },
        goShopping(){
          this.$router.push({path:'/RecommendHome'})
        },
        clearCart(){
          this.$confirm('是否清空购物车？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            let loading = this.$loading({lock: true, text: "数据处理中",background:"rgba(255,255,255,0.1)"});
            this.$http.post('/shoppingCart/deleteByUser?accountNumber='+this.$store.state.user['accountNumber']).then((rep)=>{
              loading.close();
              if(rep.data.code===200){
                this.reqInfo();
                this.$message({type: 'success', message: '购物车已清空!'});
              }
            }).catch((err)=>{loading.close();this.$msg.error(err)})
          }).catch(() => {});
        },
        async fetchProductPrice(productId) {
          try {
            const rep = await this.$http.post(`/product/findById?productId=${productId}`);
            if (rep.data.code === 200) {
              const product = rep.data.data;
              // 优先使用 priceRange，若没有则降级使用 outPrice/inPrice
              const priceStr = product.priceRange || product.outPrice || product.inPrice || 0;
              return this.parsePrice(priceStr);
            }
          } catch (e) {
            console.error('获取商品价格失败', e);
          }
          return 0;
        },

        // 根据 productId 获取商品完整信息
        async fetchProductDetail(productId) {
          try {
            const rep = await this.$http.post(`/product/findById?productId=${productId}`);
            if (rep.data.code === 200 && rep.data.data) {
              return rep.data.data;
            }
          } catch (e) {
            console.error('获取商品详情失败', e);
          }
          return null;
        },

        async reqInfo() {
          let loading = this.$loading({ lock: true, text: "数据加载中", background: "rgba(255,255,255,0.1)" });
          try {
            const rep = await this.$http.post('/shoppingCart/findAll?account=' + this.$store.state.user['accountNumber']);
            if (rep.data.code === 200) {
              this.tableData = rep.data.data;

              // 找出需要补全价格的商品（productPrice 为 0 或 null）
              const needFetch = this.tableData.filter(item => !item.productPrice || item.productPrice === 0);
              if (needFetch.length > 0) {
                // 并发请求价格，并更新到对应项
                await Promise.all(needFetch.map(async (item) => {
                  const price = await this.fetchProductPrice(item.productId);
                  item.productPrice = price; // 直接修改原对象
                }));
              }

              const isVip = this.$store.state.user['isVip'];
              for (let i = 0; i < this.tableData.length; i++) {
                const item = this.tableData[i];
                // 确保 productPrice 为数字
                if (typeof item.productPrice !== 'number') {
                  item.productPrice = this.parsePrice(item.productPrice) || 0;
                }
                // 添加选中状态
                this.$set(item, 'selected', false);
                // 初始化折扣和总价
                if (isVip) {
                  item.discount = 98;
                  item.totalPrice = (item.payAmount * item.productPrice * 98 / 100).toFixed(2);
                } else {
                  item.discount = 100;
                  item.totalPrice = (item.payAmount * item.productPrice).toFixed(2);
                }
              }

              // 重置选中状态和合计
              this.selectedData = [];
              this.selectAll = false;
              this.summation = 0;
            }
          } catch (err) {
            this.$msg.error(err);
          } finally {
            loading.close();
          }
        }
      },
      created() {
        this.reqInfo();
      }
    }
</script>

<style scoped>
/* ========================================
   美妆商城购物车 - 软萌治愈风格
   配色：樱花粉 #FFB6C1 / 奶油白 #FFFAF5 / 薄荷绿 #98D8C8 / 暖杏橙 #FFCC80 / 浅紫丁香 #D4A5FF
   ======================================== */

/* 字体引入 - 圆润可爱字体 */
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

/* 页面容器 */
.plush-cart {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* ========== 页面头部 ========== */
.cart-header {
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
  justify-content: space-between;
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
  text-align: center;
  flex: 1;
}

.header-title h1 {
  font-family: "Nunito Sans", sans-serif;
  font-size: 24px;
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

.clear-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  border-radius: 20px;
  color: #FF8FA3;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.clear-btn:hover {
  border-color: #FF8FA3;
  background: #FFF5F7;
}

/* ========== 主内容区 ========== */
.cart-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 48px;
  min-height: calc(100vh - 200px);
}

.cart-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ========== 美妆列表卡片 ========== */
.plush-list-card {
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.1);
  overflow: hidden;
}

/* 列表头部 */
.list-header {
  display: grid;
  grid-template-columns: 50px 1fr 100px 100px 140px 100px 100px 60px;
  align-items: center;
  padding: 16px 24px;
  background: #FFF9FA;
  border-bottom: 1px solid #FFE4E9;
  font-size: 14px;
  color: #A1887F;
}

.list-header span {
  text-align: center;
}

.col-name {
  text-align: left !important;
  padding-left: 16px;
}

/* 全选复选框 */
.select-all,
.item-select {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  position: relative;
}

.select-all input,
.item-select input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

.checkmark {
  width: 20px;
  height: 20px;
  border: 2px solid #FFE4E9;
  border-radius: 6px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkmark::after {
  content: '';
  width: 5px;
  height: 9px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg) scale(0);
  transition: transform 0.2s ease;
}

.select-all input:checked ~ .checkmark,
.item-select input:checked ~ .checkmark {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-color: transparent;
}

.select-all input:checked ~ .checkmark::after,
.item-select input:checked ~ .checkmark::after {
  transform: rotate(45deg) scale(1);
}

.label-text {
  font-size: 14px;
  color: #A1887F;
}

/* 美妆项 */
.plush-item {
  display: grid;
  grid-template-columns: 50px 1fr 100px 100px 140px 100px 100px 60px;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #FFF5F7;
  transition: background 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.plush-item:last-child {
  border-bottom: none;
}

.plush-item:hover {
  background: #FFF9FA;
}

/* 美妆信息 */
.plush-info {
  display: flex;
  align-items: center;
  gap: 16px;
  text-decoration: none;
  padding-left: 16px;
}

.plush-img-wrap {
  width: 80px;
  height: 80px;
  border-radius: 16px;
  overflow: hidden;
  background: #FFF9FA;
  flex-shrink: 0;
}

.plush-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.plush-info:hover .plush-img {
  transform: scale(1.05);
}

.plush-name {
  font-size: 15px;
  color: #5D4037;
  font-weight: 600;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  transition: color 0.3s ease;
}

.plush-info:hover .plush-name {
  color: #FF8FA3;
}

/* 规格、单价、小计 */
.plush-spec,
.plush-price,
.plush-subtotal {
  text-align: center;
  font-size: 14px;
  color: #A1887F;
}

.plush-subtotal {
  font-size: 18px;
  font-weight: 700;
  color: #FF8FA3;
}

/* 数量控制 */
.plush-qty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.qty-btn {
  width: 30px;
  height: 30px;
  border: 2px solid #FFE4E9;
  border-radius: 10px;
  background: #fff;
  color: #FF8FA3;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.qty-btn:hover:not(:disabled) {
  border-color: #FFB6C1;
  background: #FFF5F7;
}

.qty-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.qty-btn i {
  font-size: 10px;
}

.qty-input {
  width: 50px;
  height: 30px;
  border: 2px solid #FFE4E9;
  border-radius: 10px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
  outline: none;
  transition: all 0.3s ease;
  -moz-appearance: textfield;
  appearance: textfield;
}

.qty-input::-webkit-outer-spin-button,
.qty-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.qty-input:focus {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 3px rgba(255, 182, 193, 0.2);
}

/* 会员折扣 */
.plush-discount {
  text-align: center;
}

.no-discount {
  color: #BCAAA4;
}

.has-discount {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4E9 100%);
  border-radius: 14px;
  font-size: 12px;
  font-weight: 600;
  color: #FF8FA3;
}

.has-discount i {
  font-size: 10px;
}

/* 删除按钮 */
.delete-btn {
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: transparent;
  color: #BCAAA4;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  margin: 0 auto;
}

.delete-btn:hover {
  background: #FFF5F7;
  color: #FF8FA3;
}

/* ========== 结算栏 ========== */
.settlement-bar {
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.1);
  padding: 20px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  bottom: 24px;
}

.bar-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.continue-shop {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #FF8FA3;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  transition: opacity 0.3s ease;
}

.continue-shop:hover {
  opacity: 0.7;
}

.divider {
  width: 1px;
  height: 16px;
  background: #FFE4E9;
}

.cart-summary {
  font-size: 14px;
  color: #A1887F;
}

.cart-summary em {
  font-style: normal;
  color: #FF8FA3;
  font-weight: 600;
}

.bar-right {
  display: flex;
  align-items: center;
  gap: 32px;
}

.total-section {
  text-align: right;
}

.total-label {
  font-size: 14px;
  color: #A1887F;
}

.total-price {
  font-size: 28px;
  font-weight: 700;
  color: #FF8FA3;
  font-family: "Nunito Sans", sans-serif;
}

.checkout-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 40px;
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  border: none;
  border-radius: 25px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.3);
}

.checkout-btn:hover:not(:disabled) {
  box-shadow: 0 8px 24px rgba(255, 143, 163, 0.4);
}

.checkout-btn:disabled {
  background: #BCAAA4;
  cursor: not-allowed;
  box-shadow: none;
}

/* ========== 空购物车 ========== */
.empty-cart {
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
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.3);
}

.shop-btn:hover {
  box-shadow: 0 8px 24px rgba(255, 143, 163, 0.4);
}

/* ========== 弹窗样式 ========== */
.doll-dialog .el-dialog {
  border-radius: 24px;
  overflow: hidden;
}

.doll-dialog .el-dialog__header {
  padding: 24px 32px 16px;
  border-bottom: 1px solid #FFE4E9;
}

.doll-dialog .el-dialog__title {
  font-family: "Nunito Sans", sans-serif;
  font-size: 18px;
  font-weight: 700;
  color: #5D4037;
}

.doll-dialog .el-dialog__body {
  padding: 24px 32px;
}

.doll-dialog .el-form-item__label {
  font-size: 14px;
  color: #A1887F;
  padding-bottom: 8px;
}

.doll-dialog .el-input__inner {
  border-radius: 12px;
  border-color: #FFE4E9;
  transition: all 0.3s ease;
}

.doll-dialog .el-input__inner:focus {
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

.dialog-btn.pay {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #FF8FA3 0%, #FF6F92 100%);
  border: none;
  color: #fff;
}

.dialog-btn.pay:hover {
  box-shadow: 0 4px 16px rgba(255, 111, 146, 0.4);
}

/* 订单弹窗地址输入 */
.address-input-wrap {
  position: relative;
}

.edit-address-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #FF8FA3;
  cursor: pointer;
  transition: all 0.3s ease;
}

.edit-address-btn:hover {
  background: #FFF5F7;
}

/* 支付金额展示 */
.pay-amount {
  display: flex;
  align-items: baseline;
  gap: 4px;
  padding: 14px 18px;
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4E9 100%);
  border-radius: 16px;
}

.pay-amount .currency {
  font-size: 16px;
  color: #FF8FA3;
}

.pay-amount .amount {
  font-size: 28px;
  font-weight: 700;
  color: #FF8FA3;
  font-family: "Nunito Sans", sans-serif;
}

/* ========== 响应式适配 ========== */
@media (max-width: 1200px) {
  .list-header,
  .plush-item {
    grid-template-columns: 40px 1fr 80px 80px 120px 80px 80px 50px;
  }

  .plush-img-wrap {
    width: 64px;
    height: 64px;
  }
}

@media (max-width: 992px) {
  .header-inner {
    flex-wrap: wrap;
    gap: 16px;
  }

  .header-title {
    order: 3;
    width: 100%;
  }

  .list-header {
    display: none;
  }

  .plush-item {
    grid-template-columns: 40px 1fr;
    grid-template-rows: auto auto;
    gap: 12px;
    padding: 16px;
  }

  .plush-info {
    grid-column: 2;
    padding-left: 0;
  }

  .plush-spec,
  .plush-price,
  .plush-qty,
  .plush-discount,
  .plush-subtotal,
  .delete-btn {
    grid-column: 2;
    justify-self: start;
  }

  .settlement-bar {
    flex-direction: column;
    gap: 16px;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    border-radius: 24px 24px 0 0;
    z-index: 100;
  }

  .bar-left,
  .bar-right {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
