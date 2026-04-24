// 前端：推荐埋点公共工具
export async function trackRecommendEvent(vm, payload) {
  try {
    const user = vm.$store && vm.$store.state ? vm.$store.state.user : null;
    const userId = user ? (user.userId || user.id || user.user_id || null) : null;

    await vm.$http.post('/api/recommend/event/track', {
      userId,
      eventType: payload.eventType || '',
      pageName: payload.pageName || '',
      sourceSection: payload.sourceSection || '',
      recoMode: payload.recoMode || '',
      productId: payload.productId || null,
      productName: payload.productName || '',
      effectName: payload.effectName || '',
      keyword: payload.keyword || '',
      extraJson: JSON.stringify(payload.extra || {})
    });
  } catch (e) {
    console.warn('埋点失败', e);
  }
}
