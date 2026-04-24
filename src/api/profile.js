// vue/src/api/profile.js
import request from "@/api/request";

// 获取用户的数字userId（从邮箱中提取数字部分）
export function fetchUserSkinProfile(userId) {
  // 通过正则提取邮箱中的数字部分作为userId
  const userIdNumber = parseInt(userId.split('@')[0], 10); // 获取"3200620590"这一部分作为数字
  return request({
    url: "/api/recommend/profile/get",
    method: "get",
    params: { userId: userIdNumber } // 传递数字类型的userId
  });
}

// 可选：你如果要判断是否填写画像
export function hasUserSkinProfile(userId) {
  const userIdNumber = parseInt(userId.split('@')[0], 10); // 获取"3200620590"这一部分作为数字
  return request({
    url: "/api/recommend/profile/exists",
    method: "get",
    params: { userId: userIdNumber } // 传递数字类型的userId
  });
}
