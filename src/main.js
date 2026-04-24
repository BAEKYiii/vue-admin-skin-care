import Vue from 'vue'
import App from './App'
import router from './router'
import store from './store'
import setAxios from './setAxios'
import axios from 'axios';
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import 'default-passive-events'
// Font Awesome 图标库
import '@fortawesome/fontawesome-free/css/all.min.css'
import { Notification } from 'element-ui'
import DonMessage  from "./assets/js/message"
import qs from 'qs'
import VCharts from 'v-charts'
import Es6Promise from 'es6-promise'
import './global/index.js'
import animated from 'animate.css'

Vue.prototype["$VAR"] = VAR
Vue.use(animated)
require('es6-promise').polyfill()
Es6Promise.polyfill()

//使用预防按钮多次重复点击指令
import preventReClick from './util/preventRepeatClick'
Vue.use(preventReClick);

//使用按钮60s倒计时
import countDown from './util/countDown'
Vue.prototype.$countDown = countDown;

//引入自定义工具类
import tools from "./util/tools";
Vue.prototype.$tools = tools;

Vue.prototype["$msg"] = DonMessage
const http = axios.create({
  timeout: 30000, // 请求超时时间
  baseURL: "http://localhost:9999",
})
if(localStorage.getItem("satoken")){
  http.defaults.headers['satoken'] = localStorage.getItem("satoken");
}
Vue.prototype["$axios"]=axios
Vue.prototype["$http"]=http;
Vue.prototype["$qs"]=qs;
Vue.use(VCharts)
Vue.use(ElementUI);
setAxios();
new Vue({
  el: '#app',
  router,
  store,
  components: { App },
  template: '<App/>'
})


NProgress.configure({
  easing: 'ease',  // 动画方式
  speed: 500,  // 递增进度条的速度
  showSpinner: false, // 是否显示加载ico
  trickleSpeed: 200, // 自动递增间隔
  minimum: 0.3 // 初始化时的最小百分比
})
router.beforeEach((to, from , next) => {
  // 每次切换页面时，调用进度条
  NProgress.start();
  if (to.matched.some(record => record.meta.requiresAuth)) {
    //判断当前是否有登录的权限
    if (store.state.token===null) {
      Notification({title: '警告', message: '请先登录！', type: 'warning'});
      next({
        path: '/loginForm',
      })
    }
  }

  if (to.matched.some(record => record.meta.productRole)) {
    //判断当前是否有登录的权限
    if (store.state.role && store.state.role.indexOf(VAR.adminRole)===-1 && store.state.role.indexOf(VAR.productRole)===-1) {
      next('/NoAccess')
    }
  }else if (to.matched.some(record => record.meta.orderRole)) {
    //判断当前是否有登录的权限
    if (store.state.role && store.state.role.indexOf(VAR.adminRole)===-1 && store.state.role.indexOf(VAR.orderRole)===-1) {
      next('/NoAccess')
    }
  }else if (to.matched.some(record => record.meta.userRole)) {
    //判断当前是否有登录的权限
    if (store.state.role && store.state.role.indexOf(VAR.adminRole)===-1 && store.state.role.indexOf(VAR.userRole)===-1) {
      next('/NoAccess')
    }
  }

  if(to.path==='/login'){
    next({
      path: '/loginForm',
    })
  }

  if(to.path==='/HomePage' && store.state.role && store.state.role.indexOf(VAR.ordinaryRole)!==-1){
    if(from.path!=='/RecommendHome'){
      next({
        path: '/RecommendHome',
      })
    }else{
      router.go(0)
    }
  }else if(to.path==='/RecommendHome' && store.state.role && store.state.role.indexOf(VAR.ordinaryRole)===-1){
    if(from.path!=='/HomePage'){
      next({
        path: '/HomePage',
      })
    }else{
      router.go(0)
    }
  }else{
    next() // 确保一定要调用 next()
  }
});

router.afterEach(() => {
  // 在即将进入新的页面组件前，关闭掉进度条
  NProgress.done()
})

// 价格解析函数（可从 MallHome.vue 复制）
function parsePriceRange(priceRange) {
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
}

// 显示价格函数，返回数字或 '待询'
function displayPrice(item) {
  if (!item) return '待询';
  const { min } = parsePriceRange(item.priceRange);
  if (min !== null) return min;
  if (item.outPrice && Number(item.outPrice) > 0) return Number(item.outPrice);
  return '待询';
}

// 注册全局过滤器
Vue.filter('displayPrice', displayPrice);
