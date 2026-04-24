// src/config/app-mode.js

const APP_MODE = {
  // true = 测试模式
  // false = 正式模式
  TEST_MODE: true,

  // 测试模式固定验证码
  TEST_CODE: '123456',

  // 验证码有效期：5分钟
  CAPTCHA_EXPIRE_MS: 5 * 60 * 1000
};

export default APP_MODE;
