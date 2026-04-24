<!-- 商品详情页埋点设计：
  1.从推荐进入商品详情：product_detail_view
  2.加入购物车：add_to_cart
  3.点击立即购买：buy_now_click
  4.创建订单：submit_order
  5.猜你喜欢模块曝光：guess_you_like_expose
-->
<template>
  <div class="plush-purchase">
    <!-- 页面头部 -->
    <header class="purchase-header">
      <div class="header-inner">
        <router-link to="/RecommendHome" class="brand-link">
          <!--          <i class="fas fa-heart"></i>-->
          <!--          <span class="brand-name">护肤品商城</span>-->
        </router-link>
        <div class="product-nav" v-if="productInfo">
          <el-image class="product-thumb" :src="productInfo.productUrl"></el-image>
          <div class="product-nav-info">
            <span class="nav-name">{{ productInfo.productName }}</span>
            <span class="nav-type">{{ productInfo.productType }}</span>
          </div>
        </div>
        <button class="review-btn" @click="toReview">
          <i class="fas fa-star"></i>
          <span>护肤品评价</span>
        </button>
      </div>
    </header>

    <!-- 商品详情区 -->
    <main class="purchase-main">
      <div class="product-detail">
        <!-- 商品图片 -->
        <div class="product-gallery">
          <div class="main-image">
            <el-image :src="productInfo.productUrl" fit="contain"></el-image>
          </div>
        </div>

        <!-- 商品信息 -->
        <div class="product-content">
          <h1 class="product-title">{{ productInfo.productName }}</h1>
          <p class="product-desc">{{ productInfo.productDescribe }}</p>

          <!-- 价格与库存 -->
          <div class="price-stock">
            <div class="price-box">
              <span class="price-symbol">¥</span>
              <span class="price-value">{{ displayPrice(productInfo) }}</span>
            </div>
            <div class="stock-info">
              <i class="fas fa-box"></i>
              <span v-if="productInfo.productStock === 0">暂时缺货</span>
              <span v-else>库存 {{ productInfo.productStock }} 件</span>
            </div>
          </div>

          <!-- 收货地址 -->
          <div class="address-section">
            <div class="section-label">
              <i class="fas fa-map-marker-alt"></i>
              <span>收货地址</span>
            </div>
            <div class="address-content">
              <span class="address-text" v-if="order.acceptAddress">{{ order.acceptAddress }}</span>
              <span class="address-text empty" v-else>请设置收货地址</span>
              <button class="edit-btn" @click="addressFormVisible = true">
                <i class="fas fa-edit"></i>
                <span>修改</span>
              </button>
            </div>
          </div>

          <!-- 规格选择 -->
          <div class="specs-section" v-if="productSpec && productSpec.length !== 0">
            <div class="section-label">
              <i class="fas fa-tags"></i>
              <span>选择规格</span>
            </div>
            <div class="specs-list">
              <label
                v-for="(option, index) in productSpec"
                :key="index"
                :class="['spec-item', { active: order.productSpecs === option }]"
                @click="order.productSpecs = option"
              >
                {{ option }}
              </label>
            </div>
          </div>

          <!-- 数量选择 -->
          <div class="quantity-section">
            <div class="section-label">
              <i class="fas fa-sort-numeric-up"></i>
              <span>购买数量</span>
            </div>
            <div class="quantity-control">
              <el-input-number
                :min="1"
                :max="productInfo.productStock"
                v-model="order.payAmount"
                @change="calculationPrice"
              ></el-input-number>
            </div>
          </div>

          <!-- 购买操作 -->
          <div class="purchase-actions">
            <div class="total-info">
              <span class="total-label">合计：</span>
              <span class="total-price">¥{{ totalPrice }}</span>
            </div>
            <div class="action-buttons">
              <button class="btn-cart" @click="joinCart">
                <i class="fas fa-shopping-cart"></i>
                <span>加入购物车</span>
              </button>
              <button class="btn-buy" @click="buy">
                <i class="fas fa-bolt"></i>
                <span>立即购买</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ✅ 猜你想看（推荐系统接入，不改主体风格） -->
      <div class="recommend-zone" v-if="buyId">
        <GuessYouLikeRow
          :productId="buyId"
          :profile="recoProfile"
          :topK="12"
        />
      </div>
    </main>

    <!-- 收货地址弹窗 -->
    <el-dialog title="收货地址" class="plush-dialog" width="480px" :visible.sync="addressFormVisible">
      <el-form :model="addressForm" :rules="addressRules" ref="addressForm" label-position="top">
        <el-form-item label="所在地区" prop="selectedOptions">
          <el-cascader
            size="large"
            :options="options"
            separator=" "
            v-model="addressForm.selectedOptions"
            @change="handleChange"
            style="width: 100%"
          ></el-cascader>
        </el-form-item>
        <el-form-item label="详细地址" prop="detailAddress">
          <el-input v-model="addressForm.detailAddress" placeholder="请输入详细地址"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="addressFormVisible = false">取消</button>
        <button class="dialog-btn confirm" @click="submitForm('addressForm')">确定</button>
      </div>
    </el-dialog>

    <!-- 订单信息弹窗 -->
    <el-dialog title="确认订单" class="plush-dialog orderdoll-dialog" :visible.sync="orderFormVisible" width="560px">
      <el-form :model="order" class="order-form" :rules="orderRules" ref="order" label-position="top">
        <el-form-item label="护肤品名称">
          <el-input v-model="productInfo.productName" disabled></el-input>
        </el-form-item>
        <el-form-item v-if="order.productSpecs" label="护肤品规格">
          <el-input v-model="order.productSpecs" disabled></el-input>
        </el-form-item>
        <div class="form-row">
          <el-form-item label="购买数量">
            <el-input v-model="order.payAmount" disabled></el-input>
          </el-form-item>
          <el-form-item label="支付金额">
            <el-input v-if="isVip" v-model="order.payPrice" class="delete-line" disabled></el-input>
            <el-input v-else v-model="order.payPrice" disabled></el-input>
          </el-form-item>
        </div>
        <el-form-item v-if="isVip" label="会员折扣" class="vip-discount">
          <el-input v-model="order.discountPrice" class="discount-price" disabled></el-input>
          <span class="vip-badge">VIP {{ discountStrength }}折</span>
        </el-form-item>
        <div class="form-row">
          <el-form-item label="收货人" prop="userName">
            <el-input v-model="order.userName" placeholder="请输入收货人姓名"></el-input>
          </el-form-item>
          <el-form-item label="联系方式" prop="contactWay">
            <el-input v-model="order.contactWay" placeholder="请输入联系电话"></el-input>
          </el-form-item>
        </div>
        <el-form-item label="收货地址" prop="acceptAddress" class="address-field">
          <el-input v-model="order.acceptAddress" readonly placeholder="请选择收货地址"></el-input>
          <button type="button" class="inline-edit-btn" @click="addressFormVisible = true">修改</button>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="orderFormVisible = false">取消</button>
        <button class="dialog-btn confirm" @click="createOrder('order')">
          <i class="fas fa-credit-card"></i>
          <span>确认付款</span>
        </button>
      </div>
    </el-dialog>

    <!-- 底部 -->
    <MallFooter></MallFooter>
  </div>
</template>

<script>
import {regionData, CodeToText} from 'element-china-area-data'
import MallFooter from "./MallFooter";
import GuessYouLikeRow from "../recommend/GuessYouLikeRow.vue";
import { trackRecommendEvent } from "../util/recommend-track";

export default {
  name: "MallPurchase",
  components: {
    MallFooter,
    GuessYouLikeRow
  },
  watch: {
    // 🔥 关键：同一个页面切换不同商品时
    "$route.query.id"(newId) {
      this.loadProductDetail(newId);
    }
  },
  data() {
    let validateOption = (rule, value, callback) => {
      if (value === null || value.length===0) callback(new Error('请选择收货地址'));
      else callback();
    };
    let validaddress = (rule, value, callback) => {
      if (value === null || value.trim().length===0) callback(new Error('请填写详细地址'));
      else callback();
    };
    let validateUserName = (rule, value, callback) => {
      if (value === null || value.trim().length===0) callback(new Error('请填写收货人'));
      else callback();
    };
    let validateContactWay = (rule, value, callback) => {
      let regex= /^1[3-9]\d{9}$/;
      if (value === null || value.trim().length===0) callback(new Error('请填写联系方式'));
      else if(!regex.test(value)) callback(new Error('请填写正确的手机号'));
      else callback();
    };
    let validacceptAddress = (rule, value, callback) => {
      if (value === null || value.trim().length===0) callback(new Error('请填写收货地址'));
      else callback();
    };
    return {
      isVip:null,
      buyId:null,
      totalPrice:0,
      productSpec:null,
      options: regionData,
      username:'',
      discountStrength:98,
      addressForm:{
        selectedOptions: [],
        detailAddress:''
      },
      addressRules:{
        selectedOptions:[{ validator: validateOption, trigger: 'blur' }],
        detailAddress:[{ validator: validaddress, trigger: 'blur' }]
      },
      addressFormVisible:false,
      orderFormVisible:false,
      productInfo:{
        productName:'',
        outPrice:'',
        productDescribe:'',
        productUrl:'',
      },
      order:{
        orderNo:'',
        productNo:'',
        userAccount:'',
        userName:'',
        contactWay:'',
        payPrice:'',
        discountPrice:'',
        productSpecs:null,
        payAmount:1,
        payType:'',
        orderFrom:'',
        orderState:'',
        returnState:false,
        acceptAddress:'',
      },
      shoppingCart:{
        accountNumber:'',
        productId:null,
        payAmount:1,
        productSpecs:null
      },
      orderRules:{
        userName:[{ validator: validateUserName, trigger: 'blur' }],
        contactWay:[{ validator: validateContactWay, trigger: 'blur' }],
        acceptAddress:[{ validator: validacceptAddress, trigger: 'blur' }]
      }
    }
  },

  computed: {
    // 推荐画像：优先用 store 里已有画像（如果没有就空，不影响“同类推荐”）
    recoProfile() {
      const user = (this.$store && this.$store.state && this.$store.state.user) ? this.$store.state.user : null;

      // 你项目里画像字段不确定，我用“存在则用”的方式，不乱假设
      const skin = (this.$store && this.$store.state) ? (this.$store.state.userSkinProfile || this.$store.state.skinProfile || this.$store.state.profile) : null;

      const profile = {
        userId: user && (user.accountNumber || user.userId || user.id) ? (user.accountNumber || user.userId || user.id) : "",
        skinType: skin && skin.skinType ? skin.skinType : "",
        sensitivityLevel: skin && skin.sensitivityLevel ? skin.sensitivityLevel : 3,
        preferredEffects: skin && Array.isArray(skin.preferredEffects) ? skin.preferredEffects : [],
        avoidedIngredients: skin && skin.avoidedIngredients ? skin.avoidedIngredients : ""
      };

      return profile;
    }
  },
  methods:{
    // ========= 推荐埋点公共方法 =========
    async trackEvent(payload) {
      await trackRecommendEvent(this, payload);
    },

    // ========= 解析当前来源 =========
    getRecommendSource() {
      return this.$route.query.sourceSection || '';
    },

    getRecommendMode() {
      return this.$route.query.recoMode || '';
    },

    isFromRecommend() {
      return String(this.$route.query.fromRecommend || '') === '1';
    },

    // 解析价格区间字符串，返回 { min, max }
    parsePriceRange(priceRange) {
      if (!priceRange) return { min: null, max: null };
      const cleaned = String(priceRange)
        .replace(/\s/g, "")
        .replace(/起/g, "")
        .replace(/￥/g, "¥")
        .replace(/~/g, "-")
        .replace(/—/g, "-");
      const nums = cleaned.match(/\d+(\.\d+)?/g);
      if (!nums || nums.length === 0) return { min: null, max: null };
      const n1 = parseFloat(nums[0]);
      const n2 = nums.length > 1 ? parseFloat(nums[1]) : null;
      return { min: isNaN(n1) ? null : n1, max: n2 !== null && !isNaN(n2) ? n2 : null };
    },

    // 从商品对象中提取展示价格（纯数字）
    displayPrice(item) {
      if (!item) return null;
      // 优先使用 priceRange
      const pr = item.priceRange != null ? String(item.priceRange) : "";
      const { min } = this.parsePriceRange(pr);
      if (min !== null) return min;

      // 降级到 outPrice / inPrice（如果有）
      const outP = item.outPrice != null ? Number(item.outPrice) : null;
      if (outP != null && isFinite(outP) && outP > 0) return outP;
      const inP = item.inPrice != null ? Number(item.inPrice) : null;
      if (inP != null && isFinite(inP) && inP > 0) return inP;

      return null;
    },
    // 🔥 新增：统一加载商品详情的方法
    async loadProductDetail(id) {
      console.log("[MallPurchase] loadProductDetail called, id=", id);
      if (!id) return;

      this.buyId = id;

      const loading = this.$loading({
        lock: true,
        text: "数据加载中",
        background: "rgba(255,255,255,0.2)"
      });

      // 1️⃣ 商品详情
      try {
        const rep = await this.$http.post("/product/findById?productId=" + id);
        if (rep.data.code === 200) {
          this.productInfo = rep.data.data;
          this.totalPrice = Number(this.displayPrice(this.productInfo) || 0).toFixed(2);

          // ========= 从推荐进入详情页埋点 =========
          if (this.isFromRecommend()) {
            await this.trackEvent({
              eventType: "product_detail_view",
              pageName: "MallPurchase",
              sourceSection: this.getRecommendSource() || "recommend_unknown",
              recoMode: this.getRecommendMode(),
              productId: Number(id),
              productName: this.productInfo.productName || "",
              extra: {
                productType: this.productInfo.productType || ''
              }
            });
          }
        } else {
          this.$msg.error(rep.data.message);
        }
      } finally {
        loading.close();
      }

      // 2️⃣ 商品规格
      this.$http.post("/productSpecs/findAllByProId?productId=" + id)
        .then(rep => {
          if (rep.data.code === 200) {
            this.productSpec = rep.data.data || [];
            this.order.productSpecs = this.productSpec[0] || null;
          }
        });

      // ========= 猜你想看曝光埋点 =========
      if (this.isFromRecommend()) {
        await this.trackEvent({
          eventType: "guess_you_like_expose",
          pageName: "MallPurchase",
          sourceSection: "guess_you_like",
          recoMode: this.getRecommendMode(),
          productId: Number(id),
          productName: this.productInfo.productName || "",
          extra: {}
        });
      }
    },

    handleChange (value) {},
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          let str='';
          let ad = this.addressForm.selectedOptions;
          for (let i=0,len=ad.length;i<len;i++){
            str +=CodeToText[ad[i]]+' ';
          }
          str+='('+this.addressForm.detailAddress+')';
          this.order.acceptAddress=str;
          this.addressFormVisible=false;
        } else return false;
      });
    },
    async buy(){
      // ========= 立即购买点击埋点 =========
      if (this.isFromRecommend()) {
        await this.trackEvent({
          eventType: "buy_now_click",
          pageName: "MallPurchase",
          sourceSection: this.getRecommendSource() || "recommend_unknown",
          recoMode: this.getRecommendMode(),
          productId: Number(this.buyId),
          productName: this.productInfo.productName || "",
          extra: {
            payAmount: this.order.payAmount,
            productSpecs: this.order.productSpecs || ''
          }
        });
      }

      this.getDateNow();
      this.order.productNo = this.productInfo.productNo;
      this.order.userAccount = this.$store.state.user['accountNumber'];
      if(this.order.userName!==null && this.order.userName.length===0){
        this.order.userName = this.$store.state.user['userName'];
      }
      this.order.payPrice = this.totalPrice;
      this.order.payType='支付宝';
      this.order.orderFrom='网页商城';
      this.order.orderState='待付款';
      this.order.returnState=false;
      if(this.isVip){
        this.discountStrength = 9.8;
        if(this.order.payPrice>=1000 && this.order.payPrice<5000){
          this.discountStrength=9.5;
        }else if(this.order.payPrice>=5000){
          this.discountStrength=9;
        }
        this.order.discountPrice = Math.floor(this.order.payPrice * this.discountStrength /10);
      }
      if(this.order.contactWay!==null && this.order.contactWay.length===0){
        if(this.$store.state.user['telephone']===null || this.$store.state.user['telephone'].length===0){
          this.$confirm('检测到您未绑定手机号，快递小哥哥将无法找到您', '提示', {
            confirmButtonText: '现在绑定',
            cancelButtonText: '临时填写',
            type: 'warning'
          }).then(() => {this.$router.push('/personalCenter')}).catch(() => {
            this.orderFormVisible=true;
          });
        }else{
          this.order.contactWay = this.$store.state.user['telephone']
          this.orderFormVisible=true;
        }
      }else{
        this.orderFormVisible=true;
      }
    },
    async createOrder(formName){
      this.$refs[formName].validate(async (valid) => {
        if (valid) {
          if(this.isVip){
            this.order.payPrice = this.order.discountPrice;
          }

          // ========= 提交订单埋点 =========
          if (this.isFromRecommend()) {
            await this.trackEvent({
              eventType: "submit_order",
              pageName: "MallPurchase",
              sourceSection: this.getRecommendSource() || "recommend_unknown",
              recoMode: this.getRecommendMode(),
              productId: Number(this.buyId),
              productName: this.productInfo.productName || "",
              extra: {
                payAmount: this.order.payAmount,
                payPrice: this.order.payPrice,
                productSpecs: this.order.productSpecs || ''
              }
            });
          }

          let loading = this.$loading({lock: true, text: "订单提交中",background:"rgba(255,255,255,0.1)"});
          this.$http.post('/order/add',this.$qs.stringify(this.order,{skipNulls: true})).then((rep)=>{
            loading.close();
            if(rep.data.code===200){
              let orderNo = this.order.orderNo;
              let orderName = '商城-'+this.productInfo.productType+'-'+this.productInfo.productName+'支付订单';
              let payPrice = this.order.payPrice;
              let loading = this.$loading({lock: true, text: "正在跳转支付页面",background:"rgba(255,255,255,0.1)"});
              this.$http.post('/alipay/create?orderNo='+orderNo+'&orderName='+orderName+'&payPrice='+payPrice).then((response)=>{
                loading.close();
                const div = document.createElement('div');
                div.innerHTML = response.data;
                document.body.appendChild(div);
                document.forms[document.forms.length-1].submit();
              }).catch((err)=>{loading.close();this.$msg.error(err)})
            }
          }).catch((err)=>{loading.close();this.$msg.error(err);})
          this.orderFormVisible=false;
        }else{
          return false;
        }
      });
    },
    toReview(){
      this.$router.push({path:'/productReview',query:{keyword:this.productInfo.productNo}})
    },
    calculationPrice() {
      const price = this.displayPrice(this.productInfo) || 0;
      this.totalPrice = (this.order.payAmount * price).toFixed(2);
    },
    async joinCart(){
      this.$confirm('将护肤品放入到购物车中', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        // ========= 加入购物车埋点 =========
        if (this.isFromRecommend()) {
          await this.trackEvent({
            eventType: "add_to_cart",
            pageName: "MallPurchase",
            sourceSection: this.getRecommendSource() || "recommend_unknown",
            recoMode: this.getRecommendMode(),
            productId: Number(this.buyId),
            productName: this.productInfo.productName || "",
            extra: {
              payAmount: this.order.payAmount,
              productSpecs: this.order.productSpecs || ''
            }
          });
        }

        this.shoppingCart.productId = this.buyId;
        this.shoppingCart.productSpecs = this.order.productSpecs;
        this.shoppingCart.payAmount = this.order.payAmount;
        let loading = this.$loading({lock: true, text: "数据提交中",background:"rgba(255,255,255,0.1)"});
        this.$http.post('/shoppingCart/add',this.$qs.stringify(this.shoppingCart)).then((rep)=>{
          loading.close();
          if(rep.data.code===200){
            this.$message({type: 'success', message: '成功加入购物车!'});
          }
        }).catch((err)=>{loading.close();this.$msg.error(err)});
      }).catch(() => {});
    },
    getDateNow(){
      let time = new Date();
      let year= String(time.getFullYear());
      year = year.substring(2);
      let mouth= String(time.getMonth() + 1);
      let day= String(time.getDate());
      let hours= String(time.getHours());
      if(hours.length<2){
        hours='0' + hours
      }
      let seconds= String(time.getSeconds());
      if(seconds.length<2) {
        seconds='0' + seconds
      }
      let max=9000;
      let min=1000;
      let random = Math.floor((Math.random()*max+min)+1)
      this.order.orderNo = year + mouth + day + hours + seconds + random
    }
  },
  created() {
    console.log("[MallPurchase] created, fullPath=", this.$route.fullPath, "id=", this.$route.query.id);
    if (this.$store.state.user) {
      this.totalPrice = (this.order.payAmount * (this.displayPrice(this.productInfo) || 0)).toFixed(2);
      this.isVip = this.$store.state.user.isVip;
      this.order.acceptAddress = this.$store.state.user.userAddress;
      this.shoppingCart.accountNumber = this.$store.state.user.accountNumber;
    }

    const id = this.$route.query.id;
    this.loadProductDetail(id);
  },
  mounted() {
    console.log("[MallPurchase] mounted");
  }
}
</script>

<style scoped>
/* ========================================
   美妆商城商品购买页 - 软萌治愈风格
   ======================================== */
@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

.plush-purchase {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* ========== 页面头部 ========== */
.purchase-header {
  background: #fff;
  padding: 16px 0;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.12);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 32px;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  transition: opacity 0.3s ease;
}

.brand-link:hover {
  opacity: 0.85;
}

.brand-link i {
  font-size: 28px;
  color: #FF8FA3;
}

.brand-name {
  font-size: 22px;
  font-weight: 700;
  color: #FF8FA3;
  letter-spacing: 2px;
}

.product-nav {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 14px;
}

.product-thumb {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(255, 182, 193, 0.2);
}

.product-nav-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-name {
  font-size: 16px;
  font-weight: 700;
  color: #5D4037;
}

.nav-type {
  font-size: 13px;
  color: #A1887F;
}

.review-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  border-radius: 25px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.review-btn:hover {
  box-shadow: 0 6px 20px rgba(255, 143, 163, 0.4);
}

/* ========== 商品详情区 ========== */
.purchase-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px 60px;
}

.product-detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  background: #fff;
  border-radius: 24px;
  padding: 40px;
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.1);
}

/* 商品图片 */
.product-gallery {
  position: sticky;
  top: 120px;
}

.main-image {
  background: #FFF9FA;
  border-radius: 20px;
  overflow: hidden;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.main-image .el-image {
  width: 85%;
  height: 85%;
}

/* 商品信息 */
.product-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.product-title {
  font-size: 28px;
  font-weight: 700;
  color: #5D4037;
  margin: 0;
  line-height: 1.4;
}

.product-desc {
  font-size: 15px;
  color: #A1887F;
  margin: 0;
  line-height: 1.8;
}

/* 价格与库存 */
.price-stock {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 20px 24px;
  background: linear-gradient(135deg, #FFF5F7, #FFE4E9);
  border-radius: 16px;
}

.price-box {
  display: flex;
  align-items: baseline;
  gap: 2px;
  color: #FF8FA3;
}

.price-symbol {
  font-size: 18px;
  font-weight: 700;
}

.price-value {
  font-size: 36px;
  font-weight: 700;
  font-family: "Nunito Sans", sans-serif;
}

.stock-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #A1887F;
}

.stock-info i {
  color: #FF8FA3;
}

/* 通用区块样式 */
.address-section,
.specs-section,
.quantity-section {
  padding: 20px 0;
  border-bottom: 1px dashed #FFE4E9;
}

.section-label {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 15px;
  font-weight: 600;
  color: #5D4037;
}

.section-label i {
  color: #FF8FA3;
  font-size: 14px;
}

/* 收货地址 */
.address-content {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  background: #FFF9FA;
  border-radius: 12px;
}

.address-text {
  flex: 1;
  font-size: 14px;
  color: #5D4037;
}

.address-text.empty {
  color: #BCAAA4;
}

.edit-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: transparent;
  border: 2px solid #FFE4E9;
  border-radius: 20px;
  color: #FF8FA3;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.edit-btn:hover {
  border-color: #FFB6C1;
  background: #FFF5F7;
}

/* 规格选择 */
.specs-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.spec-item {
  padding: 12px 28px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
  cursor: pointer;
  transition: all 0.3s ease;
}

.spec-item:hover {
  border-color: #FFB6C1;
}

.spec-item.active {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-color: transparent;
  color: #fff;
}

/* 数量选择 */
.quantity-control {
  display: flex;
  align-items: center;
}

.quantity-control >>> .el-input-number {
  width: 160px;
}

.quantity-control >>> .el-input-number__decrease,
.quantity-control >>> .el-input-number__increase {
  background: #FFF5F7;
  border-color: #FFE4E9;
  color: #FF8FA3;
}

.quantity-control >>> .el-input-number__decrease:hover,
.quantity-control >>> .el-input-number__increase:hover {
  color: #FF6F92;
}

.quantity-control >>> .el-input__inner {
  border-color: #FFE4E9;
}

/* 购买操作 */
.purchase-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  background: #FFF9FA;
  border-radius: 16px;
  margin-top: 8px;
}

.total-info {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.total-label {
  font-size: 15px;
  color: #A1887F;
}

.total-price {
  font-size: 32px;
  font-weight: 700;
  color: #FF8FA3;
  font-family: "Nunito Sans", sans-serif;
}

.action-buttons {
  display: flex;
  gap: 16px;
}

.btn-cart,
.btn-buy {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 20px;
  border-radius: 28px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-cart {
  background: #FFF5F7;
  border: 2px solid #FFE4E9;
  color: #FF8FA3;
}

.btn-cart:hover {
  border-color: #FFB6C1;
  background: #FFE4E9;
}

.btn-buy {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  color: #fff;
}

.btn-buy:hover {
  box-shadow: 0 8px 24px rgba(255, 143, 163, 0.4);
}

/* ========== 弹窗样式 ========== */
.plush-dialog >>> .el-dialog {
  border-radius: 24px;
  overflow: hidden;
}

.plush-dialog >>> .el-dialog__header {
  padding: 24px 28px;
  background: linear-gradient(135deg, #FFF9FA, #FFF5F7);
  border-bottom: 1px solid #FFE4E9;
}

.plush-dialog >>> .el-dialog__title {
  font-size: 18px;
  font-weight: 700;
  color: #5D4037;
}

.plush-dialog >>> .el-dialog__body {
  padding: 28px;
}

.plush-dialog >>> .el-form-item__label {
  font-weight: 600;
  color: #5D4037;
}

.plush-dialog >>> .el-input__inner {
  border-radius: 12px;
  border-color: #FFE4E9;
}

.plush-dialog >>> .el-input__inner:focus {
  border-color: #FFB6C1;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 28px;
  border-top: 1px solid #FFE4E9;
}

.dialog-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 28px;
  border-radius: 25px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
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
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  color: #fff;
}

.dialog-btn.confirm:hover {
  box-shadow: 0 6px 20px rgba(255, 143, 163, 0.4);
}

/* 订单弹窗特殊样式 */
.orderdoll-dialog .form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.orderdoll-dialog .address-field {
  position: relative;
}

.inline-edit-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  padding: 6px 14px;
  background: transparent;
  border: none;
  color: #FF8FA3;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.inline-edit-btn:hover {
  color: #FF6F92;
}

.vip-discount {
  position: relative;
}

.vip-badge {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  padding: 6px 12px;
  background: linear-gradient(135deg, #5D4037, #3E2723);
  border-radius: 12px;
  color: #FFCC80;
  font-size: 12px;
  font-weight: 700;
}

.discount-price >>> .el-input__inner {
  color: #FF8FA3 !important;
}

.delete-line >>> .el-input__inner {
  text-decoration: line-through;
  color: #BCAAA4 !important;
}

/* ========== 响应式适配 ========== */
@media (max-width: 1000px) {
  .product-detail {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .product-gallery {
    position: static;
  }
}

@media (max-width: 600px) {
  .header-inner {
    flex-wrap: wrap;
    gap: 16px;
  }

  .product-nav {
    order: 3;
    width: 100%;
  }

  .review-btn span {
    display: none;
  }

  .purchase-actions {
    flex-direction: column;
    gap: 16px;
  }

  .action-buttons {
    width: 100%;
  }

  .btn-cart,
  .btn-buy {
    flex: 1;
    justify-content: center;
  }
}

.recommend-zone{
  margin-top: 22px;
}
</style>
