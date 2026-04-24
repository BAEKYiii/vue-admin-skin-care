import Vue from 'vue'
import Router from 'vue-router'
Vue.use(Router)
export default new Router({
  routes: [
    //path: '/', redirect: '/MallHome'
    {path: '/',
      redirect: () => {
        console.log("ROOT REDIRECT RUNNING ", localStorage.getItem("store"))
        try{
          let store= JSON.parse(localStorage.getItem("store"));
          let role = store['role'];
          if(role.indexOf('顾客')!==-1){
            // return '/MallHome'
            return '/RecommendHome'
          }else{
            return '/HomePage'
          }
        }catch(e){
          // return '/MallHome'
          return '/RecommendHome'
        }
      }
    },
    {path: '/login',
      name: 'Login',
      component: () => import("../components/operate/Login"),
      children: [
        {
          path:'/loginForm',
          name:'登录',
          component: () => import("../components/operate/Login_Form")
        },
        {
          path:'/registerForm',
          name:'注册',
          component: () => import("../components/operate/Register_Form")
        },
        {
          path:'/forgotPassword',
          name:'找回密码',
          component: () => import("../components/operate/Forgot_Password")
        }
      ]
    },
    {path: '/home',
      name: 'Home',
      component: () => import("../components/container/Home"),
      children: [
        {
          path: '/HomePage',
          name: '首页',
          component: () => import("../components/operate/HomePage"),
          meta:{requiresAuth:true,
          }
        },
        {
          path: '/RecommendHome',
          name: '推荐首页',
          component: () => import("../components/recommend/RecommendHome"),
          meta: { requiresAuth: false } // 不强制登录也能看冷启动
        },

        {
          path: '/PersonalReco',
          name: '我的专属推荐',
          component: () => import("../components/recommend/PersonalReco"),
          meta: { requiresAuth: false } // 不强制登录也能看冷启动
        },
        {
          path: '/GuessYouLikeRow',
          name: '猜你喜欢',
          component: () => import("../components/recommend/GuessYouLikeRow"),
          meta: { requiresAuth: false } // 不强制登录也能看冷启动
        },

        {
          path: "/RecommendList",
          name: "RecommendList",
          component: () => import("../components/recommend/RecommendList.vue"),
        },

        {
          path: '/RecommendDashboard',
          name: 'RecommendDashboard',
          component: () => import('../components/recommend/RecommendDashboard.vue'),
        },

        // ====== 推荐系统：肤质评估页（新建）======
        {
          path: '/RecommendAssess',
          name: '肤质评估',
          component: () => import("../components/recommend/SkinAssessment"),
          meta: { requiresAuth: true, headerName: [{ name: '肤质评估' }] }
        },

        {
          path: '/IngredientLibrary',
          name: '成分百科',
          component: () => import("../components/recommend/IngredientLibrary"),
          meta:{ requiresAuth:false }
        },
        // ====== 推荐系统：推荐产品详情页（先占位，后续做）======
        // {
        //   path: '/RecommendDetail',
        //   name: '推荐产品详情',
        //   component: () => import("../components/recommend/RecommendDetail"),
        //   meta: { requiresAuth: false, headerName: [{ name: '推荐产品详情' }] }
        // },

        // ====== 推荐系统：我的定制（先占位，后续做）======
        // {
        //   path: '/RecommendMe',
        //   name: '我的定制',
        //   component: () => import("../components/recommend/RecommendMe"),
        //   meta: { requiresAuth: true, headerName: [{ name: '我的定制' }] }
        // },
        {
          path: '/MallHome',
          name: '商城首页',
          component: () => import("../components/mall/MallHome")
        },
        {
          path: '/MallProduct',
          name: '商城护肤品',
          component: () => import("../components/mall/MallProduct")
        },
        {
          path: '/MallPurchase',
          name: '购买护肤品',
          component: () => import("../components/mall/MallPurchase"),
          meta:{requiresAuth:true,
            headerName:[{ name: '购买护肤品' }]
          }
        },
        {
          path: '/MyOrder',
          name: '我的订单',
          component: () => import("../components/user/MyOrder"),
          meta:{requiresAuth:true,
            headerName:[{ name: '我的订单' }]
          }
        },
        {    //美妆列表
          path: '/ProductList',
          name: '护肤品列表',
          component: () => import("../components/product/ProductList"),
          meta:{requiresAuth:true,
                productRole:true,
                headerName:[
                  { name: '护肤品', url: '/ProductList'},
                  { name: '护肤品' }]
          }
        },{ //添加美妆
          path: '/ProductAdd',
          name: '添加护肤品',
          component: () => import("../components/product/ProductAdd"),
          meta:{requiresAuth:true,
                productRole:true,
                headerName:[
                  { name: '护肤品', url: '/ProductList'},
                  { name: '添加护肤品' }]
          }
        },{ //美妆类别
          path: '/ProductType',
          name: '护肤品类别',
          component: () => import("../components/product/ProductType"),
          meta:{requiresAuth:true,
                productRole:true,
                headerName:[
                  { name: '护肤品', url: '/ProductList'},
                  { name: '护肤品类别' }]
          }
        },{ //美妆品牌
          path: '/ProductBrand',
          name: '护肤品品牌',
          component: () => import("../components/product/ProductBrand"),
          meta:{requiresAuth:true,
                productRole:true,
                headerName:[
                  { name: '护肤品', url: '/ProductList'},
                  { name: '护肤品品牌' }]
          }
        },{ //美妆规格
          path: '/ProductSpecs',
          name: '护肤品规格',
          component: () => import("../components/product/ProductSpecs"),
          meta:{requiresAuth:true,
                productRole:true,
                headerName:[
                  { name: '护肤品', url: '/ProductList'},
                  { name: '护肤品规格' }]
          }
        },{ //美妆采购
          path: '/Purchase',
          name: '护肤品采购',
          component: () => import("../components/purchase/Purchase"),
          meta:{requiresAuth:true,
                productRole:true,
                headerName:[
                  { name: '护肤品', url: '/ProductList'},
                  { name: '护肤品采购' }]
          }
        },{ //供应商
          path: '/Supplier',
          name: '供应商管理',
          component: () => import("../components/purchase/Supplier"),
          meta:{requiresAuth:true,
                productRole:true,
                headerName:[
                  { name: '护肤品', url: '/ProductList'},
                  { name: '供应商管理' }]
          }
        },{ //订单列表列表
          path: '/OrderList',
          name: '订单列表',
          component: () => import("../components/order/OrderList"),
          meta:{requiresAuth:true,
                orderRole:true,
                headerName:[
                  { name: '订单', url: '/OrderList'},
                  { name: '订单列表' }]
          }
        },{ //订单详情
          path: '/OrderDetail',
          name: '订单详情',
          component: () => import("../components/order/OrderDetail"),
          meta:{requiresAuth:true,
                orderRole:true,
                headerName:[
                  { name: '订单', url: '/OrderList'},
                  { name: '订单详情' }]
          }
        },{ //退货原因
          path: '/ReturnReason',
          name: '退货原因设置',
          component: () => import("../components/return/ReturnReason"),
          meta:{requiresAuth:true,
                orderRole:true,
                headerName:[
                  { name: '订单', url: '/OrderList'},
                  { name: '退货原因设置' }]
          }
        },{ //美妆退货
          path: '/ReturnGoods',
          name: '退货申请处理',
          component: () => import("../components/return/ReturnGoods"),
          meta:{requiresAuth:true,
                orderRole:true,
                headerName:[
                  { name: '订单', url: '/OrderList'},
                  { name: '退货申请处理' }]
          }
        },{ //美妆轮播图
          path: '/SlideShow',
          name: '轮播图',
          component: () => import("../components/marketing/SlideShow"),
          meta:{requiresAuth:true,
            orderRole:true,
            headerName:[
              { name: '营销', url: '/SlideShow'},
              { name: '轮播图' }]
          }
        }, { //管理员列表
          path: '/AdminList',
          name: '管理员列表',
          component: () => import("../components/user/AdminList"),
          meta: {
            requiresAuth: true,
            userRole: true,
            headerName: [
              {name: '权限', url: '/AdminList'},
              {name: '用户列表'}]
          }
        },{ //顾客列表
          path: '/UserList',
          name: '用户列表',
          component: () => import("../components/user/UserList"),
          meta:{requiresAuth:true,
                userRole:true,
                headerName:[
                  { name: '权限', url: '/UserList'},
                  { name: '用户列表' }]
          }
        },{ //角色列表
          path: '/RoleList',
          name: '角色列表',
          component: () => import("../components/user/RoleList"),
          meta:{requiresAuth:true,
                userRole:true,
                headerName:[
                  { name: '权限', url: '/UserList'},
                  { name: '角色列表' }]
          }
        },{ //个人中心
          path: '/personalCenter',
          name: '个人中心',
          component: () => import("../components/user/PersonalCenter"),
          meta:{requiresAuth:true,
            headerName:[{ name: '个人中心' }]
          }
        },{ //修改密码
          path: '/changePassword',
          name: '修改密码',
          component: () => import("../components/user/ChangePassword"),
          meta:{requiresAuth:true,
            headerName:[{ name: '修改密码' }]
          }
        },{ //修改密码
          path: '/shoppingCart',
          name: '购物车',
          component: () => import("../components/user/ShoppingCart"),
          meta:{requiresAuth:true,
            headerName:[{ name: '购物车' }]
          }
        },{ //美妆评价
          path: '/productReview',
          name: '护肤品评价',
          component: () => import("../components/mall/ProductReview"),
          meta:{
            headerName:[{ name: '护肤品评价' }]
          }
        },{
          path:'/NoAccess',
          name:'暂无权限访问',
          component: () => import("../components/util/NoAccess")
        }
      ],
    },

  ]
})

let originalPush = Router.prototype.push
Router.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => err)
}

