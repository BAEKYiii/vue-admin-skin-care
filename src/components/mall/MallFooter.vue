<template>
  <footer class="site-footer">
    <!-- 服务保障区 -->
    <div class="footer-services">
      <div class="service-item">
        <div class="service-icon">
          <i class="fas fa-vial"></i> <!-- 更换为试剂瓶图标，贴合成分分析 -->
        </div>
        <div class="service-text">
          <span class="service-title">成分精准分析</span>
          <span class="service-desc">深度解析护肤成分功效</span>
        </div>
      </div>
      <div class="service-item">
        <div class="service-icon">
          <i class="fas fa-user-check"></i> <!-- 更换为用户验证图标，贴合个性化 -->
        </div>
        <div class="service-text">
          <span class="service-title">个性化推荐</span>
          <span class="service-desc">匹配专属护肤方案</span>
        </div>
      </div>
      <div class="service-item">
        <div class="service-icon">
          <i class="fas fa-shield-alt"></i> <!-- 更换为盾牌图标，贴合安全 -->
        </div>
        <div class="service-text">
          <span class="service-title">成分安全筛查</span>
          <span class="service-desc">规避致敏风险成分</span>
        </div>
      </div>
      <div class="service-item">
        <div class="service-icon">
          <i class="fas fa-chart-line"></i> <!-- 更换为趋势图图标，贴合数据 -->
        </div>
        <div class="service-text">
          <span class="service-title">数据驱动决策</span>
          <span class="service-desc">科学推荐不盲目</span>
        </div>
      </div>
    </div>

    <!-- 底部信息区 -->
    <div class="footer-bottom">
      <div class="footer-brand">
        <img src="../../assets/img/678.png" alt="Logo" class="footer-logo">
        <span class="footer-name">肤语智研</span>
      </div>

      <p class="footer-copyright">© 2026 肤语智研  All Rights Reserved</p>
    </div>
  </footer>
</template>

<script>
export default {
  name: "MallFooter"
}
</script>

<style scoped>
/* 页脚主容器 */
.site-footer {
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
  padding: 48px 0 36px;
  margin-top: 60px;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 服务保障区 */
.footer-services {
  display: flex;
  justify-content: center;
  align-items: stretch;
  gap: 48px;
  padding: 0 48px;
  max-width: 1100px;
  margin: 0 auto 40px;
}

.service-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 24px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(212, 165, 116, 0.1);
  cursor: default;
  transition: all 0.25s ease;
}

.service-item:hover {
  box-shadow: 0 6px 24px rgba(212, 165, 116, 0.18);
}

.service-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #FFECD2 0%, #FCB69F 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.service-icon i {
  font-size: 20px;
  color: #5D4037;
}

.service-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.service-title {
  font-size: 15px;
  font-weight: 600;
  color: #5D4037;
}

.service-desc {
  font-size: 12px;
  color: #A1887F;
}

/* 底部信息区 */
.footer-bottom {
  text-align: center;
  padding-top: 32px;
  border-top: 1px solid rgba(212, 165, 116, 0.2);
  max-width: 1100px;
  margin: 0 auto;
}

.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.footer-logo {
  width: 75px;
  height: 75px;
}

.footer-name {
  font-size: 18px;
  font-weight: 700;
  color: #5D4037;
  letter-spacing: 2px;
}

.footer-slogan {
  font-size: 13px;
  color: #A1887F;
  margin: 0 0 16px 0;
  letter-spacing: 2px;
}

.footer-copyright {
  font-size: 12px;
  color: #BCAAA4;
  margin: 0;
}

/* 响应式适配 */
@media (max-width: 900px) {
  .footer-services {
    flex-wrap: wrap;
    gap: 20px;
  }

  .service-item {
    flex: 1 1 calc(50% - 20px);
    min-width: 200px;
  }
}

@media (max-width: 500px) {
  .service-item {
    flex: 1 1 100%;
  }
}
</style>
