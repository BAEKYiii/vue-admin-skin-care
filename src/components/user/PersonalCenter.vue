<!--个人中心-->
<template>
  <div class="plush-profile">
    <!-- 页面头部 -->
    <header class="profile-header">
      <div class="header-inner">
        <router-link to="/RecommendHome" class="brand-link">
          <i class="fas fa-heart"></i>
          <span class="brand-name">护肤品商城</span>
        </router-link>
        <div class="header-title">
          <h1>个人中心</h1>
          <p class="header-tip">管理您的账户信息与会员权益</p>
        </div>
        <div class="header-actions">
          <router-link to="/MyOrder" class="nav-link">
            <i class="fas fa-clipboard-list"></i>
            <span>我的订单</span>
          </router-link>
          <router-link to="/ShoppingCart" class="nav-link cart-link">
            <i class="fas fa-shopping-cart"></i>
            <span>购物车</span>
          </router-link>
        </div>
      </div>
    </header>

    <!-- 主内容区 -->
    <main class="profile-main">
      <!-- 用户封面卡片 -->
      <div class="cover-card">
        <div class="cover-bg">
          <img v-if="userForm.backgroundUrl" :src="userForm.backgroundUrl" alt="封面" class="cover-img">
          <div v-else class="cover-placeholder">
            <i class="fas fa-mountain"></i>
          </div>
          <button class="edit-cover-btn" @click="backDialogClose=true">
            <i class="fas fa-camera"></i>
            <span>编辑封面</span>
          </button>
        </div>
        <div class="user-summary">
          <div class="avatar-section">
            <div class="avatar-wrap">
              <img v-if="userForm.avatarUrl" :src="userForm.avatarUrl" alt="头像" class="avatar-img">
              <div v-else class="avatar-placeholder">
                <i class="fas fa-user"></i>
              </div>
              <span v-if="isVip" class="vip-crown">
                <i class="fas fa-crown"></i>
              </span>
            </div>
          </div>
          <div class="user-meta">
            <div class="user-name-row">
              <h2 class="user-name">{{ userForm.userName }}</h2>
              <span v-for="role in roles" :key="role" class="role-tag">{{ role }}</span>
              <button v-if="isVip" class="vip-badge" @click="vipVisible=true">
                <i class="fas fa-gem"></i>
                <span>VIP会员</span>
              </button>
            </div>
            <p class="user-bio" v-if="userForm.summary">{{ userForm.summary }}</p>
            <p class="user-bio placeholder" v-else>这个人很懒，还没有填写简介~</p>
          </div>
          <div class="user-actions">
            <button v-if="!isVip" class="vip-btn" @click="vipVisible=true">
              <i class="fas fa-crown"></i>
              <span>开通VIP</span>
            </button>
            <button class="edit-btn" @click="editFrom">
              <i class="fas fa-edit"></i>
              <span>编辑资料</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 用户信息表单卡片 -->
      <div class="info-card">
        <div class="card-header">
          <h3 class="card-title">
            <i class="fas fa-user-circle"></i>
            <span>基本信息</span>
          </h3>
        </div>
        <div class="card-body">
          <el-form :model="userForm" :disabled="isEdit" :rules="rules" class="profile-form" ref="userForm">
            <div class="form-grid">
              <!-- 头像区域 -->
              <div class="form-avatar-section">
                <div class="form-avatar-wrap">
                  <img v-if="userForm.avatarUrl" :src="userForm.avatarUrl" alt="头像" class="form-avatar">
                  <div v-else class="form-avatar-placeholder">
                    <i class="fas fa-user"></i>
                  </div>
                  <span v-if="isVip" class="form-vip-badge">VIP</span>
                </div>
                <button type="button" class="change-avatar-btn" @click="avatarDialogClose=true">
                  <i class="fas fa-camera"></i>
                  <span>更换头像</span>
                </button>
              </div>

              <!-- 表单字段 -->
              <div class="form-fields">
                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">账号</label>
                    <div class="form-value readonly">{{ userForm.accountNumber }}</div>
                  </div>
                  <div class="form-group">
                    <label class="form-label">昵称</label>
                    <el-input v-model="userForm.userName" placeholder="请输入昵称" class="-input"></el-input>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-group">
                    <label class="form-label">性别</label>
                    <el-select v-model="userForm.userSex" placeholder="请选择" class="-select" style="width: 100%">
                      <el-option v-for="item in sexOption" :key="item.value" :label="item.label" :value="item.value"></el-option>
                    </el-select>
                  </div>
                  <div class="form-group">
                    <label class="form-label">手机号</label>
                    <div class="input-with-action">
                      <div class="form-value readonly">{{ userForm.telephone || '未绑定' }}</div>
                      <button type="button" class="inline-action-btn" @click="isCheckMail">
                        <i class="fas fa-edit"></i>
                      </button>
                    </div>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-group full-width">
                    <label class="form-label">个人简介</label>
                    <el-input type="textarea" :rows="2" v-model="userForm.summary" placeholder="介绍一下自己吧~" class="-textarea"></el-input>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-group full-width">
                    <label class="form-label">收货地址</label>
                    <div class="input-with-action">
                      <div class="form-value readonly address">{{ userForm.userAddress || '未设置' }}</div>
                      <button type="button" class="inline-action-btn" @click="addressFormVisible=true">
                        <i class="fas fa-edit"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 操作按钮 -->
            <div class="form-actions" v-if="!isEdit">
              <button type="button" class="save-btn" @click="submitForm('userForm')">
                <i class="fas fa-check"></i>
                <span>保存修改</span>
              </button>
              <button type="button" class="cancel-btn" @click="cancelForm('userForm')">
                <span>取消</span>
              </button>
            </div>
          </el-form>
        </div>
      </div>

      <!-- VIP权益卡片 -->
      <div class="vip-card" v-if="isVip">
        <div class="card-header vip-header">
          <h3 class="card-title">
            <i class="fas fa-crown"></i>
            <span>VIP会员权益</span>
          </h3>
          <span class="vip-expire">{{ getDate(vip['overdueTime']) }} 到期</span>
        </div>
        <div class="card-body">
          <div class="vip-benefits">
            <div class="benefit-item" v-for="(item, index) in vipInfo" :key="index">
              <div class="benefit-discount">
                <span class="discount-value">{{ item.discount }}</span>
                <span class="discount-unit">折</span>
              </div>
              <div class="benefit-desc">{{ item.desc }}</div>
              <router-link to="/RecommendHome" class="benefit-use-btn">立即使用</router-link>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 上传背景图片弹窗 -->
    <el-dialog title="更换封面图片" class="doll-dialog uploaddoll-dialog" :visible.sync="backDialogClose" width="400px">
      <div class="upload-area">
        <el-upload
          class="-upload"
          :action="this.$VAR.http+'/uploadImage?name=background'"
          :on-success="uploadSuccess"
          :on-error="uploadError"
          :before-upload="beforeAvatarUpload"
          :drag="true"
          :show-file-list="false"
          ref="backGroundUpload">
          <div class="upload-content">
            <i class="fas fa-cloud-upload-alt"></i>
            <p>点击或拖拽图片到此处上传</p>
            <span class="upload-tip">支持 JPG、PNG、GIF，最大 5MB</span>
          </div>
        </el-upload>
      </div>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="backDialogClose = false">取消</button>
      </div>
    </el-dialog>

    <!-- 上传头像弹窗 -->
    <el-dialog title="更换头像" class="doll-dialog uploaddoll-dialog" :visible.sync="avatarDialogClose" width="400px">
      <div class="upload-area">
        <el-upload
          class="-upload"
          :action="this.$VAR.http+'/uploadImage?name=userAvatar'"
          :on-success="uploadAvaterSuccess"
          :on-error="uploadError"
          :before-upload="beforeAvatarUpload"
          :drag="true"
          :show-file-list="false"
          ref="avatarUpload">
          <div class="upload-content">
            <i class="fas fa-user-circle"></i>
            <p>点击或拖拽图片到此处上传</p>
            <span class="upload-tip">建议上传正方形图片</span>
          </div>
        </el-upload>
      </div>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="avatarDialogClose = false">取消</button>
      </div>
    </el-dialog>

    <!-- 安全验证弹窗 -->
    <el-dialog title="安全验证" class="doll-dialog verifydoll-dialog" :visible.sync="mailDialogClose" width="420px">
      <div class="verify-content">
        <div class="verify-icon">
          <i class="fas fa-shield-alt"></i>
        </div>
        <p class="verify-desc">为了保证您的账号安全，请先验证身份</p>
        <p class="verify-email">验证邮箱：{{ mailHide }}</p>
        <div class="verify-input-group">
          <el-input v-model="mailCode" placeholder="请输入验证码" class="-input">
            <i slot="prefix" class="fas fa-key"></i>
          </el-input>
          <button type="button" class="send-code-btn" :disabled="!show" @click="sendEmailCode">
            <span v-show="show">发送验证码</span>
            <span v-show="!show">{{ count }}s后重发</span>
          </button>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="mailDialogClose = false">取消</button>
        <button class="dialog-btn confirm" @click="bindingPhone" :disabled="isEditPhone">确定</button>
      </div>
    </el-dialog>

    <!-- 绑定手机号弹窗 -->
    <el-dialog title="绑定手机号" class="doll-dialog phonedoll-dialog" :visible.sync="phoneDialogClose" width="420px">
      <div class="phone-content">
        <el-input v-model="phoneInfo" placeholder="请输入手机号" class="-input phone-input">
          <i slot="prefix" class="fas fa-mobile-alt"></i>
        </el-input>
        <p class="verify-tip" style="color: #666; font-size: 12px; margin: 8px 0;">验证码将发送至您的注册邮箱</p>
        <div class="verify-input-group">
          <el-input v-model="phoneCode" placeholder="请输入邮箱验证码" class="-input">
            <i slot="prefix" class="fas fa-key"></i>
          </el-input>
          <button type="button" class="send-code-btn" :disabled="!show" @click="sendEmailCodeForPhone">
            <span v-show="show">发送验证码</span>
            <span v-show="!show">{{ count }}s后重发</span>
          </button>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="phoneDialogClose = false">取消</button>
        <button v-if="userForm.telephone" class="dialog-btn danger" @click="unbindPhone">解绑</button>
        <button class="dialog-btn confirm" @click="submitPhone" :disabled="editPhone">
          {{ userForm.telephone ? '更换' : '确定' }}
        </button>
      </div>
    </el-dialog>

    <!-- 收货地址弹窗 -->
    <el-dialog title="收货地址" class="doll-dialog addressdoll-dialog" :visible.sync="addressFormVisible" width="480px">
      <el-form :model="addressForm" :rules="addressRules" ref="addressForm" label-position="top">
        <el-form-item label="所在地区" prop="selectedOptions">
          <el-cascader :options="options" separator=" " v-model="addressForm.selectedOptions" placeholder="请选择省/市/区" style="width: 100%"></el-cascader>
        </el-form-item>
        <el-form-item label="详细地址" prop="detailAddress">
          <el-input v-model="addressForm.detailAddress" placeholder="请输入详细地址"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <button class="dialog-btn cancel" @click="addressFormVisible = false">取消</button>
        <button class="dialog-btn confirm" @click="submitAddress('addressForm')">确定</button>
      </div>
    </el-dialog>

    <!-- VIP弹窗 -->
    <el-dialog title="VIP会员" class="doll-dialog vipdoll-dialog" :visible.sync="vipVisible" :show-close="isVip" width="520px">
      <div class="vip-modal-content">
        <div class="vip-modal-header">
          <i class="fas fa-crown"></i>
          <span v-if="isVip">您已是尊贵的VIP会员</span>
          <span v-else>开通VIP，享专属权益</span>
        </div>
        <p class="vip-modal-price" v-if="!isVip">
          <span class="price-symbol">¥</span>
          <span class="price-value">88</span>
          <span class="price-unit">/年</span>
        </p>
        <p class="vip-modal-expire" v-else>{{ getDate(vip['overdueTime']) }} 到期</p>
        <div class="vip-modal-benefits">
          <div class="modal-benefit-item" v-for="(item, index) in vipInfo" :key="index">
            <div class="modal-benefit-icon">
              <i class="fas fa-tag"></i>
            </div>
            <div class="modal-benefit-info">
              <span class="modal-benefit-discount">{{ item.discount }}折优惠</span>
              <span class="modal-benefit-desc">{{ item.desc }}</span>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer" v-if="!isVip">
        <button class="dialog-btn cancel" @click="vipVisible = false">取消</button>
        <button class="dialog-btn balance-confirm" @click="balancePayVip">
          <i class="fas fa-wallet"></i>
          <span>余额支付</span>
        </button>
        <button class="dialog-btn vip-confirm" @click="openVip">
          <i class="fas fa-crown"></i>
          <span>立即开通</span>
        </button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {regionData, CodeToText} from 'element-china-area-data'
import APP_MODE from '../../config/app-mode';
import { validateCaptcha } from '../util/captcha-helper';
import { sendEmailCodeByMode } from '../util/email-code-service';

export default {
  name: "PersonalCenter",
  data() {
    let validateOption = (rule, value, callback) => {
      if (value === '' || value.length === 0) {
        callback(new Error('请选择收货地址'));
      } else {
        callback();
      }
    };
    let validaddress = (rule, value, callback) => {
      if (value === '' || value.trim().length === 0) {
        callback(new Error('请填写详细地址'));
      } else {
        callback();
      }
    };
    return {
      APP_MODE,
      isEdit: true,
      isVip: this.$store.state.user['isVip'],
      vipVisible: false,
      vip: {overdueTime: ''},
      vipInfo: [{discount: 98, desc: '全场美妆享受'}, {discount: 95, desc: '满1000可用'}, {discount: 90, desc: '满5000可用'}],
      roles: this.$store.state.roleInfo,
      backDialogClose: false,
      avatarDialogClose: false,
      phoneDialogClose: false,
      mailDialogClose: false,
      mailHide: '',    //加密后的邮箱
      mailCode: '',  //绑定手机时，用于暂时存放向邮箱发送的验证码
      phoneCode: '', //绑定手机号，发给用户的手机验证码
      phoneInfo: '', //临时存储手机号
      isEditPhone: true,
      editPhone: true,

      // EmailJS 配置（新增）
      emailJsConfig: {
        serviceId: 'service_xz2p1oi',     // Service ID
        templateId: 'template_2dczxqa',   // Template ID
        publicKey: 'e0smIhwQ2pf2ywA90',   // Public Key
      },

      //发送验证码倒计时
      show: true,
      count: null,
      timer: null,
      options: regionData,
      addressFormVisible: false,
      addressForm: {
        selectedOptions: [],
        detailAddress: ''     //详细地址
      },
      addressRules: {
        selectedOptions: [{validator: validateOption, trigger: 'blur'}],
        detailAddress: [{validator: validaddress, trigger: 'blur'}]
      },
      order: {
        orderNo: '',
        productNo: '',
        userAccount: '',
        userName: '',
        contactWay: '',
        payPrice: '',
        productSpecs: null,
        payAmount: 1,
        payType: '',
        orderFrom: '',
        orderState: '',
        returnState: false,
        acceptAddress: this.$store.state.user['userAddress'],
      },
      //用户信息
      userForm: {
        userId: this.$store.state.user['userId'],               /*id*/
        accountNumber: this.$store.state.user['accountNumber'],    /*账号*/
        userName: this.$store.state.user['userName'],              /*昵称*/
        userSex: this.$store.state.user['userSex'],                /*性别*/
        telephone: this.$store.state.user['telephone'],           /*手机号*/
        summary: this.$store.state.user['summary'],                /*简介*/
        userAddress: this.$store.state.user['userAddress'],          /*地址信息*/
        backgroundUrl: this.$store.state.user['backgroundUrl'],   /*背景图片链接*/
        avatarUrl: this.$store.state.user['avatarUrl']             /*头像图片链接*/
      },
      sexOption: [{
        value: '男',
        label: '男'
      }, {
        value: '女',
        label: '女'
      }, {
        value: '保密',
        label: '保密'
      }],
      rules: {
        userName: [
          {required: true, message: '请输入昵称', trigger: 'blur'},
          {min: 1, max: 20, message: '长度在 1 到 20 个字符', trigger: 'blur'}
        ]
      }
    }
  },
  created() {
    let serialNumber = this.$route.query.serialNumber;
    let vipSerialNumber = this.$store.state.vipSerialNumber;
    if (serialNumber === 'ERROR') {
      this.$msg.error('非常抱歉，未检查到VIP序列号，请联系客服人员协助解决');
    } else if (vipSerialNumber === serialNumber) {
      this.$store.commit('setVipSerialNumber', '');
      this.$http.post('/vip/existsVip?accountNumber=' + this.$store.state.user['accountNumber']).then((rep) => {
        if (rep.data.code === 200) {
          if (rep.data.data) {
            this.isVip = true;
            this.$store.state.user['isVip'] = true;
            localStorage.setItem("store", JSON.stringify(this.$store.state));
            this.$notify({
              title: '开通成功',
              message: '尊贵的用户，欢迎加入VIP',
              type: 'success'
            });
            this.vipVisible = false;
            this.vip = rep.data.data;
          } else {
            this.$http.post('/vip/addVip?accountNumber=' + this.$store.state.user['accountNumber']).then((rep) => {
              if (rep.data.code === 200) {
                this.isVip = true;
                this.$store.state.user['isVip'] = true;
                localStorage.setItem("store", JSON.stringify(this.$store.state));
                this.$notify({
                  title: '开通成功',
                  message: '尊贵的用户，欢迎加入VIP',
                  type: 'success'
                });
                this.vipVisible = false;
                this.vip = rep.data.data;
              }
            }).catch((err) => {
              this.$msg.error(err);
            })
          }
        }
      }).catch((err) => {
        this.$msg.error(err);
      })
    }
    //对帐号信息进行加密
    let str = this.$store.state.user['accountNumber'];
    this.mailHide = str.substr(0, 3) + '****' + str.substr(7);
    if (this.isVip) {
      this.$http.post('/vip/findVipByKey?accountNumber=' + this.$store.state.user['accountNumber']).then((rep) => {
        if (rep.data.code === 200) {
          this.vip = rep.data.data;
        }
      }).catch((err) => {
        this.$msg.error(err);
      })
    }
  },
  methods: {
    getDate(time) {
      let date = new Date(time);
      let yy = date.getFullYear();
      let mm = date.getMonth() + 1;
      let dd = date.getDate();
      return yy + '-' + mm + '-' + dd;
    },
    openVip() {
      this.$confirm('是否开通VIP?', '温馨提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.pay()
      }).catch(() => {
      });
    },
    // 余额支付开通VIP
    balancePayVip() {
      this.$confirm('确认使用余额支付开通VIP?', '余额支付', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }).then(() => {
        this.getDateNow();  //获得订单编号
        this.order.productNo = 'Vip0001';
        this.order.userAccount = this.$store.state.user['accountNumber'];
        this.order.userName = this.$store.state.user['userName'];
        if (this.$store.state.user['telephone'] !== null) {
          this.order.contactWay = this.$store.state.user['telephone'];
        } else {
          this.order.contactWay = '暂无信息';
        }
        this.order.payPrice = 88;
        this.order.payType = '余额支付';
        this.order.orderFrom = '网页商城';
        this.order.orderState = '待付款';
        this.order.returnState = false;
        if (this.$store.state.user['userAddress'] !== null) {
          this.order.acceptAddress = this.$store.state.user['userAddress']
        } else {
          this.order.acceptAddress = '暂无信息';
        }

        let loading = this.$loading({lock: true, text: "支付中", background: "rgba(255,255,255,0.2)"});
        // 先创建订单
        this.$http.post('/order/add', this.$qs.stringify(this.order, {skipNulls: true})).then((rep) => {
          if (rep.data.code === 200) {
            // 直接余额支付
            this.$http.post('/order/balancePay?orderNo=' + this.order.orderNo).then((res) => {
              loading.close();
              if (res.data.code === 200) {
                // 开通VIP - 直接添加VIP记录
                this.$http.post('/vip/addVip?accountNumber=' + this.$store.state.user['accountNumber']).then((rep) => {
                  if (rep.data.code === 200) {
                    this.isVip = true;
                    this.$store.state.user['isVip'] = true;
                    localStorage.setItem("store", JSON.stringify(this.$store.state));
                    this.$notify({title: '开通成功', message: '尊贵的用户，欢迎加入VIP', type: 'success'});
                    this.vipVisible = false;
                    this.vip = rep.data.data;
                  } else {
                    // 可能已经是VIP，查询VIP信息
                    this.$http.post('/vip/findVipByKey?accountNumber=' + this.$store.state.user['accountNumber']).then((vipRep) => {
                      if (vipRep.data.code === 200) {
                        this.isVip = true;
                        this.$store.state.user['isVip'] = true;
                        localStorage.setItem("store", JSON.stringify(this.$store.state));
                        this.$notify({title: '开通成功', message: '尊贵的用户，欢迎加入VIP', type: 'success'});
                        this.vipVisible = false;
                        this.vip = vipRep.data.data;
                      }
                    }).catch((err) => {this.$msg.error(err);})
                  }
                }).catch((err) => {this.$msg.error(err);})
              } else {
                this.$notify.error({title: '错误', message: res.data.message || '支付失败'});
              }
            }).catch((err) => {loading.close();this.$msg.error(err);})
          } else {
            loading.close();
            this.$msg.error(rep.data.message || '创建订单失败');
          }
        }).catch((err) => {loading.close();this.$msg.error(err);})
      }).catch(() => {});
    },
    errorHandler() {
      return true
    },
    editFrom() {
      this.isEdit = false
    },
    submitAddress(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          let str = '';
          let ad = this.addressForm.selectedOptions;
          for (let i = 0, len = ad.length; i < len; i++) {
            str += CodeToText[ad[i]] + ' ';
          }
          str += '(' + this.addressForm.detailAddress + ')';
          this.userForm.userAddress = str;
          this.addressFormVisible = false;
        } else {
          return false;
        }
      });
    },
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.$http.post('/allow/update', this.$qs.stringify(this.userForm, {skipNulls: true})).then((res) => {
            if (res.data.code === 200) {
              this.$store.state.user = this.userForm;
              this.$store.state.user['isVip'] = this.isVip;
              localStorage.setItem("store", JSON.stringify(this.$store.state))
              this.$msg.success(res.data.message);
            } else {
              this.$msg.warning(res.data.message);
            }
          }).catch((err) => {
            console.log('提交信息时，发生错误' + err);
            this.$msg.error({message: '网络错误，请稍后再试或联系客服~', showClose: true, duration: 1500});
          })
          this.isEdit = true;
        } else {
          return false;
        }
      });
    },  //重置表单
    cancelForm(formName) {
      this.$refs[formName].resetFields();
      if (localStorage.getItem("store")) {
        this.$store.replaceState(Object.assign({}, this.$store.state, JSON.parse(localStorage.getItem("store"))))
      }
      this.userForm = this.$store.state.user;
      this.isEdit = true;
    },
    uploadSuccess(response) {
      if (response.code === 200) {
        this.$http.post('/allow/update?userId=' + this.$store.state.user['userId'] + '&backgroundUrl=' + response.data).then((res) => {
          if (res.data.code === 200) {
            this.userForm.backgroundUrl = response.data;
            this.$store.state.user['backgroundUrl'] = response.data;
            this.backDialogClose = false;
            localStorage.setItem("store", JSON.stringify(this.$store.state))
            this.$msg.success(response.message);
          } else {
            this.$msg.warning(res.data.message);
          }
        }).catch(() => {
          this.$msg.error("背景上传失败！")
        })
        this.$refs['backGroundUpload'].clearFiles();
      } else {
        this.$msg.error("背景上传失败！")
      }
    },
    uploadError() {
      this.$msg.warning("图片上传失败！")
    },
    uploadAvaterSuccess(response) {
      if (response.code === 200) {
        this.$http.post('/allow/update?userId=' + this.$store.state.user['userId'] + '&avatarUrl=' + response.data).then((res) => {
          if (res.data.code === 200) {
            this.userForm.avatarUrl = response.data;
            this.$store.state.user['avatarUrl'] = response.data;
            localStorage.setItem("store", JSON.stringify(this.$store.state))
            this.avatarDialogClose = false;
            this.$msg.success(response.message);
          } else {
            this.$msg.warning(res.data.message);
          }
        }).catch(() => {
          this.$msg.error("头像上传失败！")
        })
        this.$refs['avatarUpload'].clearFiles();
      } else {
        this.$msg.error("头像上传失败！")
      }
    },
    isCheckMail() {  //身份验证成功后，5分钟内无需再次身份验证
      let accounts = this.$store.state.user['accountNumber'];
      if (sessionStorage.getItem(accounts) !== null) {
        if (this.isExpired(accounts, 1000 * 60 * 5)) { //5分钟
          this.phoneDialogClose = true;
        } else {
          this.mailDialogClose = true;
        }
      } else {
        this.mailDialogClose = true;
      }
    },

    // 发送验证码倒计时
    getCode() {
      const TIME_COUNT = 60;
      if (!this.timer) {
        this.count = TIME_COUNT;
        this.show = false;
        this.timer = setInterval(() => {
          if (this.count > 0 && this.count <= TIME_COUNT) {
            this.count--;
          } else {
            this.show = true;
            clearInterval(this.timer);
            this.timer = null;
          }
        }, 1000)
      }
    },

    // 发送邮件验证码 - 安全验证弹窗（修改为使用EmailJS）
    // 发送邮件验证码 - 安全验证弹窗
    async sendEmailCode() {
      let loading = this.$loading({
        lock: true,
        text: APP_MODE.TEST_MODE ? "验证码生成中" : "验证码发送中",
        background: "rgba(255,255,255,0.1)"
      });

      try {
        const result = await sendEmailCodeByMode({
          email: this.$store.state.user['accountNumber'] || 'test@test.com',
          storageKey: 'latestCaptcha',
          emailJsConfig: this.emailJsConfig
        });

        loading.close();
        this.getCode();
        this.isEditPhone = false;
        this.$message.success(result.message);
      } catch (error) {
        loading.close();
        console.error('发送失败:', error);
        this.$message.error('验证码发送失败：' + error.message);
      }
    },

    // 发送邮件验证码 - 绑定手机号弹窗（修改为使用EmailJS）
    // 发送邮件验证码 - 绑定手机号弹窗
    async sendEmailCodeForPhone() {
      // 正式模式才校验手机号格式和重复绑定
      if (!APP_MODE.TEST_MODE) {
        let regex = /^1[3-9]\d{9}$/;
        if (!regex.test(this.phoneInfo)) {
          this.$msg.warning("请输入正确手机号");
          return;
        }

        try {
          const checkRes = await this.$http.post('/allow/existPhone?telephone=' + this.phoneInfo.trim());
          if (checkRes.data.code === 200) {
            if (checkRes.data.data === true) {
              this.$msg.warning("手机号已被绑定，请更换");
              return;
            }
          } else {
            this.$msg.error({message: checkRes.data.message, showClose: true, duration: 1500});
            return;
          }
        } catch (err) {
          console.log("验证此手机号是否已被绑定" + err);
          this.$msg.error({message: '网络错误，请稍后再试或联系客服 ' + err, showClose: true, duration: 1500});
          return;
        }
      } else {
        // 测试模式下没填手机号就给一个默认值
        if (!this.phoneInfo || !this.phoneInfo.trim()) {
          this.phoneInfo = '13800138000';
        }
      }

      let loading = this.$loading({
        lock: true,
        text: APP_MODE.TEST_MODE ? "验证码生成中" : "验证码发送中",
        background: "rgba(255,255,255,0.1)"
      });

      try {
        const result = await sendEmailCodeByMode({
          email: this.$store.state.user['accountNumber'] || 'test@test.com',
          storageKey: 'latestCaptcha',
          emailJsConfig: this.emailJsConfig
        });

        loading.close();
        this.getCode();
        this.editPhone = false;
        this.$message.success(result.message);
      } catch (error) {
        loading.close();
        console.error('发送失败:', error);
        this.$message.error('验证码发送失败：' + error.message);
      }
    },

    // 安全验证弹窗 - 验证验证码
    bindingPhone() {
      if (this.mailCode.trim().length === 0) {
        this.$msg.warning("验证码不能为空");
        return;
      }

      const checkRes = validateCaptcha({
        storageKey: 'latestCaptcha',
        email: this.$store.state.user['accountNumber'] || 'test@test.com',
        inputCode: this.mailCode.trim(),
        checkEmailMatch: !APP_MODE.TEST_MODE
      });

      if (!checkRes.ok) {
        this.$msg.warning({message: checkRes.message, duration: 1500});
        return;
      }

      // 验证通过
      this.mailDialogClose = false;
      this.mailCode = '';
      this.show = true;
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.isEditPhone = true;
      this.phoneDialogClose = true;

      // 设置sessionStorage，5分钟内无需再次验证
      this.setKey(this.$store.state.user['accountNumber'], '身份验证成功');
      this.$msg.success('身份验证成功，五分钟内无需再次验证');
    },

    // ========== 关键修复：绑定手机号 - 验证验证码 ==========
    // 绑定手机号 - 验证验证码并提交
    submitPhone() {
      if (this.phoneCode.trim().length === 0) {
        this.$msg.warning("验证码不能为空");
        return;
      }

      const checkRes = validateCaptcha({
        storageKey: 'latestCaptcha',
        email: this.$store.state.user['accountNumber'] || 'test@test.com',
        inputCode: this.phoneCode.trim(),
        checkEmailMatch: !APP_MODE.TEST_MODE
      });

      if (!checkRes.ok) {
        this.$msg.warning({message: checkRes.message, duration: 1500});
        return;
      }

      const updateParams = `userId=${this.$store.state.user['userId']}&telephone=${this.phoneInfo}`;

      this.$http.post('/allow/update?' + updateParams)
        .then((res) => {
          if (res.data.code === 200) {
            this.userForm.telephone = this.phoneInfo;
            this.$store.state.user['telephone'] = this.phoneInfo;
            localStorage.setItem("store", JSON.stringify(this.$store.state));

            this.phoneDialogClose = false;
            this.phoneInfo = '';
            this.phoneCode = '';

            this.show = true;
            if (this.timer) {
              clearInterval(this.timer);
              this.timer = null;
            }
            this.editPhone = true;

            this.$msg.success(res.data.message || "手机号绑定成功");
          } else {
            this.$msg.warning(res.data.message || "手机号绑定失败");
          }
        })
        .catch((err) => {
          console.error("绑定请求失败:", err);
          this.$msg.error('网络错误，请稍后再试或联系客服~');
        });
    },

    // ========== 关键修复：解绑手机号 ==========
    unbindPhone() {
      this.$confirm('将要解除绑定的手机号, 是否继续?', '提示', {
        cancelButtonText: '取消',
        confirmButtonText: '确定',
        type: 'warning'
      }).then(() => {
        // 发送解绑请求
        this.$http.post(`/allow/update?userId=${this.$store.state.user['userId']}&telephone=`)
          .then((res) => {
            // 严格判断响应码
            if (res.data.code === 200) {
              // === 成功：再更新前端状态 ===
              this.$store.state.user['telephone'] = null;
              this.userForm.telephone = null;
              localStorage.setItem("store", JSON.stringify(this.$store.state));

              // 关闭弹窗
              this.phoneDialogClose = false;

              // 显示成功提示
              this.$msg.success(res.data.message || "已解除手机号绑定");
            } else {
              // === 失败：不更新状态 ===
              this.$msg.warning(res.data.message || "手机号解绑失败");
            }
          })
          .catch((err) => {
            console.error("解绑请求失败:", err);
            this.$msg.error('网络错误，请稍后再试或联系客服~');
          });
      }).catch(() => {
        // 用户点击取消，什么也不做
      });
    },
    // 设置sessionStorage的过期时间
    //封装过期控制代码
    setKey(key, value) {
      let curTime = new Date().getTime();
      sessionStorage.setItem(key, JSON.stringify({data: value, time: curTime}));
    },
    //封装过期时间代码   false  代表 过期  true 未过期
    isExpired(key, exp) { //exp 毫秒级别  1000 为 1秒
      let data = sessionStorage.getItem(key);
      let dataObj = JSON.parse(data);
      if (new Date().getTime() - dataObj.time > exp) {
        sessionStorage.removeItem(key)
        return false;
      } else {
        return true;
      }
    },
    getDateNow() {
      let time = new Date(); // 时间戳
      let year = String(time.getFullYear()); // 年
      year = year.substring(2);
      let mouth = String(time.getMonth() + 1); // 月
      let day = String(time.getDate()); // 日
      let hours = String(time.getHours()); // 时
      if (hours.length < 2) {
        hours = '0' + hours
      }
      let seconds = String(time.getSeconds()); // 秒
      if (seconds.length < 2) {
        seconds = '0' + seconds
      }
      let max = 90;
      let min = 10;
      let random = Math.floor((Math.random() * max + min) + 1); //随机数
      this.order.orderNo = 'Vip' + year + mouth + day + hours + random + seconds
    },
    pay() {
      this.getDateNow();  //获得订单编号
      this.order.productNo = 'Vip0001';
      this.order.userAccount = this.$store.state.user['accountNumber'];
      this.order.userName = this.$store.state.user['userName'];
      if (this.$store.state.user['telephone'] !== null) {
        this.order.contactWay = this.$store.state.user['telephone'];
      } else {
        this.order.contactWay = '暂无信息';
      }
      this.order.payPrice = 88;
      this.order.payType = '支付宝';
      this.order.orderFrom = '网页商城';
      this.order.orderState = '待付款';
      this.order.returnState = false;   //未退货
      if (this.$store.state.user['userAddress'] !== null) {
        this.order.acceptAddress = this.$store.state.user['userAddress']
      } else {
        this.order.acceptAddress = '暂无信息';
      }
      this.createOrder();
      this.orderFormVisible = true;
    },
    beforeAvatarUpload(file) {
      const isJPG = file.type === 'image/jpeg';
      const isGIF = file.type === 'image/gif';
      const isPNG = file.type === 'image/png';
      const isBMP = file.type === 'image/bmp';
      const isWEBP = file.type === 'image/webp';
      const isLt5M = file.size / 1024 / 1024 < 5;

      if (!(isJPG || isGIF || isPNG || isBMP || isWEBP)) {
        this.$msg.error('仅支持上传 JPG、JPEG、PNG、GIF、BMP、WEBP 格式文件');
      } else {
        if (!isLt5M) {
          this.$msg.error('上传图片大小不能超过 5MB!');
        }
      }
      return (isJPG || isGIF || isPNG || isBMP || isWEBP) && isLt5M;
    },
    createOrder() {
      let max = 900;
      let min = 100;
      let random = Math.floor((Math.random() * max + min) + 1); //随机数
      let vipSerialNumber = random.toString();
      this.$store.commit('setVipSerialNumber', vipSerialNumber)
      let loading = this.$loading({lock: true, text: "订单提交中", background: "rgba(255,255,255,0.1)"});
      this.$http.post('/order/add', this.$qs.stringify(this.order, {skipNulls: true})).then((rep) => {
        loading.close();
        if (rep.data.code === 200) {
          let orderNo = this.order.orderNo;
          let orderName = '商城-开通Vip支付订单';
          let payPrice = this.order.payPrice;
          let loading = this.$loading({lock: true, text: "正在跳转支付页面", background: "rgba(255,255,255,0.1)"});
          this.$http.post('/alipay/vip?orderNo=' + orderNo + '&orderName=' + orderName + '&payPrice=' + payPrice + '&serialNumber=' + vipSerialNumber).then((response) => {
            loading.close();
            const div = document.createElement('div');
            div.innerHTML = response.data;
            document.body.appendChild(div);
            document.forms[document.forms.length - 1].submit();
          }).catch((err) => {
            this.$msg.error(err)
          })
        }
      }).catch((err) => {
        loading.close();
        this.$msg.error(err)
      })
      this.orderFormVisible = false;
    },
  }
}
</script>

<style scoped>
/* ========================================
   美妆商城个人中心 - 软萌治愈风格
   配色：樱花粉 #FFB6C1 / 奶油白 #FFFAF5 / 薄荷绿 #98D8C8 / 暖杏橙 #FFCC80
   ======================================== */

@import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap');

/* 页面容器 */
.plush-profile {
  min-height: 100vh;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* ========== 页面头部 ========== */
.profile-header {
  background: #fff;
  box-shadow: 0 4px 20px rgba(255, 182, 193, 0.12);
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
  gap: 10px;
  text-decoration: none;
  transition: opacity 0.3s ease;
}

.brand-link:hover {
  opacity: 0.85;
}

.brand-link i {
  font-size: 26px;
  color: #FF8FA3;
}

.brand-name {
  font-size: 22px;
  font-weight: 700;
  color: #FF8FA3;
  letter-spacing: 2px;
}

.header-title {
  flex: 1;
}

.header-title h1 {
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

.header-actions {
  display: flex;
  gap: 12px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #FFF5F7;
  border: 2px solid #FFE4E9;
  border-radius: 25px;
  text-decoration: none;
  color: #FF8FA3;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.nav-link:hover {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-color: transparent;
  color: #fff;
}

.nav-link.cart-link {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-color: transparent;
  color: #fff;
}

.nav-link.cart-link:hover {
  box-shadow: 0 6px 20px rgba(255, 143, 163, 0.4);
}

.nav-link i {
  font-size: 15px;
}

/* ========== 主内容区 ========== */
.profile-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 48px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* ========== 封面卡片 ========== */
.cover-card {
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.1);
  overflow: hidden;
}

.cover-bg {
  height: 200px;
  position: relative;
  background: linear-gradient(135deg, #FFF5F7 0%, #FFE4E9 50%, #FFECD2 100%);
}

.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFB6C1;
  font-size: 56px;
}

.edit-cover-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.95);
  border: none;
  border-radius: 25px;
  color: #FF8FA3;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.edit-cover-btn:hover {
  background: #fff;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.3);
}

.user-summary {
  display: flex;
  align-items: flex-end;
  gap: 24px;
  padding: 0 32px 28px;
  margin-top: -60px;
  position: relative;
}

.avatar-section {
  flex-shrink: 0;
}

.avatar-wrap {
  width: 120px;
  height: 120px;
  border-radius: 24px;
  overflow: hidden;
  border: 5px solid #fff;
  box-shadow: 0 8px 24px rgba(255, 143, 163, 0.25);
  position: relative;
  background: #FFF9FA;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFB6C1;
  font-size: 48px;
}

.vip-crown {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  box-shadow: 0 4px 12px rgba(255, 165, 0, 0.5);
}

.user-meta {
  flex: 1;
  padding-bottom: 8px;
}

.user-name-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.user-name {
  font-size: 26px;
  font-weight: 700;
  color: #5D4037;
  margin: 0;
}

.role-tag {
  padding: 5px 14px;
  background: linear-gradient(135deg, #FFF5F7, #FFE4E9);
  border-radius: 14px;
  font-size: 12px;
  font-weight: 600;
  color: #FF8FA3;
}

.vip-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 14px;
  background: linear-gradient(135deg, #5D4037 0%, #3E2723 100%);
  border: none;
  border-radius: 14px;
  color: #FFCC80;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
}

.vip-badge:hover {
  box-shadow: 0 4px 12px rgba(93, 64, 55, 0.4);
}

.user-bio {
  font-size: 14px;
  color: #A1887F;
  margin: 10px 0 0 0;
  line-height: 1.6;
}

.user-bio.placeholder {
  color: #D7CCC8;
  font-style: italic;
}

.user-actions {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}

.vip-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  border: none;
  border-radius: 25px;
  color: #5D4037;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
}

.vip-btn:hover {
  box-shadow: 0 6px 20px rgba(255, 165, 0, 0.5);
}

.edit-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  background: #FFF5F7;
  border: 2px solid #FFE4E9;
  border-radius: 25px;
  color: #FF8FA3;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.edit-btn:hover {
  border-color: #FFB6C1;
  background: #FFE4E9;
}

/* ========== 信息卡片 ========== */
.info-card,
.vip-card {
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(255, 182, 193, 0.1);
  overflow: hidden;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 32px;
  border-bottom: 1px solid #FFE4E9;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 18px;
  font-weight: 700;
  color: #5D4037;
  margin: 0;
}

.card-title i {
  color: #FF8FA3;
}

.card-body {
  padding: 32px;
}

/* 表单样式 */
.form-grid {
  display: flex;
  gap: 48px;
}

.form-avatar-section {
  flex-shrink: 0;
  text-align: center;
}

.form-avatar-wrap {
  width: 100px;
  height: 100px;
  border-radius: 20px;
  overflow: hidden;
  background: #FFF9FA;
  margin-bottom: 14px;
  position: relative;
  box-shadow: 0 4px 16px rgba(255, 143, 163, 0.15);
}

.form-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.form-avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #FFB6C1;
  font-size: 36px;
}

.form-vip-badge {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 5px;
  background: linear-gradient(135deg, #5D4037 0%, #3E2723 100%);
  color: #FFCC80;
  font-size: 11px;
  font-weight: 700;
}

.change-avatar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  background: #FFF5F7;
  border: 2px solid #FFE4E9;
  border-radius: 25px;
  color: #FF8FA3;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.change-avatar-btn:hover {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-color: transparent;
  color: #fff;
}

.form-fields {
  flex: 1;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.form-row:last-child {
  margin-bottom: 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-label {
  font-size: 14px;
  color: #5D4037;
  font-weight: 600;
}

.form-value {
  padding: 12px 18px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  border-radius: 14px;
  font-size: 14px;
  color: #5D4037;
  min-height: 44px;
  display: flex;
  align-items: center;
}

.form-value.readonly {
  color: #A1887F;
}

.form-value.address {
  min-height: auto;
  padding: 14px 18px;
  line-height: 1.6;
}

.input-with-action {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.input-with-action .form-value {
  flex: 1;
}

.inline-action-btn {
  width: 44px;
  height: 44px;
  border: 2px solid #FFE4E9;
  border-radius: 14px;
  background: #FFF9FA;
  color: #FF8FA3;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.inline-action-btn:hover {
  border-color: #FFB6C1;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  color: #fff;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 32px;
  padding-top: 32px;
  border-top: 1px solid #FFE4E9;
}

.save-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 48px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  border-radius: 28px;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.save-btn:hover {
  box-shadow: 0 8px 24px rgba(255, 143, 163, 0.45);
}

.cancel-btn {
  padding: 14px 48px;
  background: #FFF9FA;
  border: 2px solid #FFE4E9;
  border-radius: 28px;
  color: #A1887F;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  border-color: #FFB6C1;
  color: #FF8FA3;
}

/* ========== VIP权益卡片 ========== */
.vip-header {
  background: linear-gradient(135deg, #5D4037 0%, #3E2723 100%);
}

.vip-header .card-title {
  color: #FFCC80;
}

.vip-header .card-title i {
  color: #FFD700;
}

.vip-expire {
  font-size: 13px;
  color: #FFCC80;
  font-weight: 600;
}

.vip-benefits {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.benefit-item {
  text-align: center;
  padding: 28px 18px;
  background: linear-gradient(135deg, #FFF9FA, #FFF5F7);
  border-radius: 20px;
  border: 2px solid #FFE4E9;
  transition: all 0.3s ease;
}

.benefit-item:hover {
  box-shadow: 0 8px 24px rgba(255, 143, 163, 0.15);
}

.benefit-discount {
  margin-bottom: 10px;
}

.discount-value {
  font-size: 40px;
  font-weight: 700;
  color: #FF8FA3;
  font-family: "Nunito Sans", sans-serif;
}

.discount-unit {
  font-size: 18px;
  color: #FF8FA3;
  font-weight: 600;
}

.benefit-desc {
  font-size: 14px;
  color: #A1887F;
  margin-bottom: 18px;
}

.benefit-use-btn {
  display: inline-block;
  padding: 8px 24px;
  background: transparent;
  border: 2px solid #FF8FA3;
  border-radius: 20px;
  color: #FF8FA3;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
}

.benefit-use-btn:hover {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-color: transparent;
  color: #fff;
}

/* ========== 弹窗样式 ========== */
.doll-dialog >>> .el-dialog {
  border-radius: 24px;
  overflow: hidden;
}

.doll-dialog >>> .el-dialog__header {
  padding: 24px 32px 18px;
  background: linear-gradient(135deg, #FFF9FA, #FFF5F7);
  border-bottom: 1px solid #FFE4E9;
}

.doll-dialog >>> .el-dialog__title {
  font-size: 18px;
  font-weight: 700;
  color: #5D4037;
}

.doll-dialog >>> .el-dialog__body {
  padding: 28px 32px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 12px;
}

.dialog-btn {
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

.dialog-btn.confirm:disabled {
  background: #D7CCC8;
  cursor: not-allowed;
}

.dialog-btn.danger {
  background: transparent;
  border: 2px solid #FF8FA3;
  color: #FF8FA3;
}

.dialog-btn.danger:hover {
  background: #FFF5F7;
}

.dialog-btn.balance-confirm {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #98D8C8 0%, #7FC8B8 100%);
  border: none;
  color: #fff;
  font-weight: 600;
}

.dialog-btn.balance-confirm:hover {
  box-shadow: 0 6px 20px rgba(152, 216, 200, 0.5);
}

.dialog-btn.vip-confirm {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  border: none;
  color: #5D4037;
  font-weight: 700;
}

.dialog-btn.vip-confirm:hover {
  box-shadow: 0 6px 20px rgba(255, 165, 0, 0.5);
}

/* 上传弹窗 */
.upload-area {
  text-align: center;
}

.-upload >>> .el-upload-dragger {
  width: 100%;
  height: 200px;
  border: 2px dashed #FFE4E9;
  border-radius: 20px;
  background: #FFF9FA;
  transition: all 0.3s ease;
}

.-upload >>> .el-upload-dragger:hover {
  border-color: #FFB6C1;
  background: #FFF5F7;
}

.upload-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #A1887F;
}

.upload-content i {
  font-size: 52px;
  color: #FFB6C1;
  margin-bottom: 18px;
}

.upload-content p {
  font-size: 14px;
  font-weight: 600;
  color: #5D4037;
  margin: 0 0 8px 0;
}

.upload-tip {
  font-size: 12px;
  color: #BCAAA4;
}

/* 验证弹窗 */
.verify-content {
  text-align: center;
}

.verify-icon {
  width: 72px;
  height: 72px;
  margin: 0 auto 18px;
  background: linear-gradient(135deg, #FFF5F7, #FFE4E9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.verify-icon i {
  font-size: 32px;
  color: #FF8FA3;
}

.verify-desc {
  font-size: 14px;
  color: #A1887F;
  margin: 0 0 10px 0;
}

.verify-email {
  font-size: 16px;
  color: #5D4037;
  font-weight: 700;
  margin: 0 0 24px 0;
}

.verify-input-group {
  display: flex;
  gap: 12px;
}

.verify-input-group .-input {
  flex: 1;
}

.send-code-btn {
  padding: 0 24px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border: none;
  border-radius: 14px;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.3s ease;
}

.send-code-btn:hover:not(:disabled) {
  box-shadow: 0 6px 20px rgba(255, 143, 163, 0.4);
}

.send-code-btn:disabled {
  background: #D7CCC8;
  cursor: not-allowed;
}

/* 手机弹窗 */
.phone-content {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* VIP弹窗 */
.vip-modal-content {
  text-align: center;
}

.vip-modal-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 22px;
  font-weight: 700;
  color: #5D4037;
  margin-bottom: 18px;
}

.vip-modal-header i {
  font-size: 30px;
  color: #FFD700;
}

.vip-modal-price {
  margin: 0 0 28px 0;
}

.price-symbol {
  font-size: 22px;
  color: #FF8FA3;
}

.price-value {
  font-size: 52px;
  font-weight: 700;
  color: #FF8FA3;
  font-family: "Nunito Sans", sans-serif;
}

.price-unit {
  font-size: 16px;
  color: #A1887F;
}

.vip-modal-expire {
  font-size: 15px;
  color: #FFCC80;
  background: linear-gradient(135deg, #5D4037, #3E2723);
  padding: 10px 24px;
  border-radius: 20px;
  display: inline-block;
  margin: 0 0 28px 0;
}

.vip-modal-benefits {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.modal-benefit-item {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px;
  background: linear-gradient(135deg, #FFF9FA, #FFF5F7);
  border: 2px solid #FFE4E9;
  border-radius: 18px;
  text-align: left;
}

.modal-benefit-icon {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  flex-shrink: 0;
}

.modal-benefit-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.modal-benefit-discount {
  font-size: 16px;
  font-weight: 700;
  color: #5D4037;
}

.modal-benefit-desc {
  font-size: 13px;
  color: #A1887F;
}

/* 输入框样式 */
.-input >>> .el-input__inner {
  border-radius: 14px;
  border: 2px solid #FFE4E9;
  transition: all 0.3s ease;
}

.-input >>> .el-input__inner:focus {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 4px rgba(255, 182, 193, 0.15);
}

.-select >>> .el-input__inner {
  border-radius: 14px;
  border: 2px solid #FFE4E9;
}

.-textarea >>> .el-textarea__inner {
  border-radius: 14px;
  border: 2px solid #FFE4E9;
  transition: all 0.3s ease;
}

.-textarea >>> .el-textarea__inner:focus {
  border-color: #FFB6C1;
  box-shadow: 0 0 0 4px rgba(255, 182, 193, 0.15);
}

/* ========== 响应式适配 ========== */
@media (max-width: 992px) {
  .header-inner {
    flex-wrap: wrap;
    gap: 16px;
  }

  .header-actions {
    order: 3;
    width: 100%;
    justify-content: center;
  }

  .user-summary {
    flex-direction: column;
    align-items: center;
    text-align: center;
    margin-top: -80px;
    padding: 0 24px 24px;
  }

  .user-meta {
    padding-bottom: 0;
  }

  .user-name-row {
    justify-content: center;
  }

  .form-grid {
    flex-direction: column;
    gap: 24px;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .vip-benefits {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 576px) {
  .cover-bg {
    height: 150px;
  }

  .avatar-wrap {
    width: 100px;
    height: 100px;
  }

  .user-actions {
    flex-direction: column;
    width: 100%;
  }

  .vip-btn,
  .edit-btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
