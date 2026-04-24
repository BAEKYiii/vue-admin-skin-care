// vue/src/api/request.js
import axios from "axios";
import store from "@/store";
import router from "@/router";
import { Notification } from "element-ui";

// 说明：VAR 在你项目里是全局变量（main.js 里直接用 VAR.http）
// 如果这里拿不到 VAR，说明 VAR 不是全局，需要你把 VAR 的定义文件也贴我
const service = axios.create({
  baseURL: 'http://localhost:9999',
  timeout: 30000
});

// 请求拦截：带 token
service.interceptors.request.use(
  (config) => {
    if (store.state.token) config.headers.token = store.state.token;
    if (localStorage.getItem("satoken")) config.headers.satoken = localStorage.getItem("satoken");
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截：处理 401/403
service.interceptors.response.use(
  (response) => {
    if (response && response.status === 200) {
      const data = response.data || {};
      if (data.code === 401) {
        store.commit("setToken", null);
        store.commit("setRole", null);
        store.commit("setUser", null);
        store.commit("setRoleInfo", null);
        localStorage.clear();
        Notification({ title: "警告", message: data.message || "登录已过期，请重新登录", type: "warning" });
        router.replace({ path: "/loginForm" });
      } else if (data.code === 403) {
        Notification({ title: "警告", message: data.message || "暂无权限", type: "warning" });
      }
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export default service;
