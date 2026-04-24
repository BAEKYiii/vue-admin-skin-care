// src/utils/captcha-helper.js
import APP_MODE from '@/config/app-mode';

export function generateCaptchaCode() {
  if (APP_MODE.TEST_MODE) {
    return APP_MODE.TEST_CODE;
  }
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function saveCaptcha(storageKey, email, code) {
  const codeData = {
    email: email || '',
    code,
    expiresAt: Date.now() + APP_MODE.CAPTCHA_EXPIRE_MS
  };
  localStorage.setItem(storageKey, JSON.stringify(codeData));
  return codeData;
}

export function readCaptcha(storageKey) {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '{}');
  } catch (e) {
    return {};
  }
}

export function validateCaptcha({
                                  storageKey,
                                  email,
                                  inputCode,
                                  checkEmailMatch = true
                                }) {
  const savedCodeData = readCaptcha(storageKey);

  if (!savedCodeData.code) {
    return { ok: false, message: '请先获取验证码' };
  }

  if (checkEmailMatch && savedCodeData.email !== (email || '')) {
    return { ok: false, message: '验证码与当前邮箱不匹配' };
  }

  if (Date.now() > savedCodeData.expiresAt) {
    return { ok: false, message: '验证码已过期，请重新获取' };
  }

  if (String(savedCodeData.code) !== String(inputCode || '').trim()) {
    return { ok: false, message: '验证码错误' };
  }

  return { ok: true, message: '验证通过' };
}
