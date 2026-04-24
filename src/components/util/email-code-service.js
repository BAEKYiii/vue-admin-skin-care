// src/utils/email-code-service.js
import APP_MODE from '../../config/app-mode';
import { generateCaptchaCode, saveCaptcha } from '../util/captcha-helper';

export async function sendEmailCodeByMode({
                                              email,
                                              storageKey,
                                              emailJsConfig
                                          }) {
    const targetEmail = email || 'test@test.com';
    const code = generateCaptchaCode();

    saveCaptcha(storageKey, targetEmail, code);

    // 测试模式：不真实发送
    if (APP_MODE.TEST_MODE) {
        console.log(`[测试模式] 邮箱：${targetEmail}，验证码：${code}`);
        return {
            success: true,
            code,
            isMock: true,
            message: `测试验证码已生成：${code}`
        };
    }

    // 正式模式：真实发送
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            service_id: emailJsConfig.serviceId,
            template_id: emailJsConfig.templateId,
            user_id: emailJsConfig.publicKey,
            template_params: {
                code,
                to_email: targetEmail,
                _random: Date.now().toString()
            }
        })
    });

    if (!response.ok) {
        let errText = '';
        try {
            errText = await response.text();
        } catch (e) {
            errText = `状态码：${response.status}`;
        }
        throw new Error(errText || `发送失败，状态码：${response.status}`);
    }

    return {
        success: true,
        code,
        isMock: false,
        message: '验证码发送成功！请查收您的邮箱。'
    };
}
