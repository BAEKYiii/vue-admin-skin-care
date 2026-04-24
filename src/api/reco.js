// vue/src/api/reco.js
import request from "@/api/request";

function normalizeProfile(profile = {}) {
  return {
    userId: profile.userId !== undefined && profile.userId !== null ? String(profile.userId) : "",
    skinType: profile.skinType || "",
    sensitivityLevel: Number(profile.sensitivityLevel || 3),
    preferredEffects: Array.isArray(profile.preferredEffects) ? profile.preferredEffects : [],
    avoidedIngredients: profile.avoidedIngredients || "",
    // 商品详情页“猜你想看”会带这个
    seedProductId: profile.seedProductId !== undefined ? String(profile.seedProductId) : null,
    topK: Number(profile.topK || 20),
    categoryHint: profile.categoryHint || ""
  };
}

/**
 * 统一走 SpringBoot 转发接口（避免跨域直接打 8002）
 * 你已经加了 Java 5 文件 + yml，所以这里默认：
 * POST /api/reco/personalized
 * body: profile + mode
 */
export function recoPersonalized(profile = {}, mode = "hybrid") {
  const payload = normalizeProfile(profile);
  payload.mode = mode; // hybrid/content/utility/knowledge(如果你后端实现了)
  return request({
    url: "/api/reco/personalized",
    method: "post",
    data: payload
  });
}

// 下面是为了你调用更直观（页面里就用这些）
export const recoHybrid = (profile) => recoPersonalized(profile, "hybrid");
export const recoContent = (profile) => recoPersonalized(profile, "content");
export const recoUtility = (profile) => recoPersonalized(profile, "utility");
export const recoKnowledge = (profile) => recoPersonalized(profile, "knowledge");
