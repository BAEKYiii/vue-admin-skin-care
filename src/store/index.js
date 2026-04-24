import Vue from 'vue'
import Vuex from 'vuex'
import router from "../router";
import { fetchUserSkinProfile } from "@/api/profile";

Vue.use(Vuex)
export default new Vuex.Store({
  //变量存储库
  state: {
    token:null,
    role:null,
    roleInfo:null,
    user:null,
    vipSerialNumber:null,
    userSkinProfile: null
  },
  //通过同步的方法存储
  mutations: {
    //设置vuex的token
    setToken(state,token){
      state.token=token
    },
    //设置角色
    setRole(state,role){
      state.role=role
    },
    //设置角色描述
    setRoleInfo(state,roleInfo){
      state.roleInfo=roleInfo
    },
    //设置当前用户信息
    setUser(state,user){
      state.user=user
    },
    setVipSerialNumber(state,vipSerialNumber){
      state.vipSerialNumber=vipSerialNumber
    },
    setUserSkinProfile(state, profile) {
      state.userSkinProfile = profile;
    }
  },
  //异步的方法存储，需要警告mutations
  actions: {
    async loadUserSkinProfile({state, commit}) {
      const user = state.user;
      const uid = user && (user.accountNumber || user.userId || user.id) ? (user.accountNumber || user.userId || user.id) : null;
      if (!uid) {
        commit("setUserSkinProfile", null);
        return;
      }
      try {
        const res = await fetchUserSkinProfile(uid);
        const raw = res && res.data ? res.data : res;
        // 兼容你后端返回：{code:200,data:{...}}
        const profile = raw && raw.data ? raw.data : null;
        commit("setUserSkinProfile", profile);
      } catch (e) {
        commit("setUserSkinProfile", null);
      }
    }
  }
})

