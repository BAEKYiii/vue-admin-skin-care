<template>
  <div class="ai-customer-service">
    <!-- 悬浮按钮 -->
    <div class="cs-float-btn" @click="toggleChat" :class="{ 'has-unread': hasUnread }">
      <i class="fas fa-comments"></i>
      <span class="btn-text">智能客服</span>
    </div>

    <!-- 聊天窗口 -->
    <transition name="slide-up">
      <div class="cs-chat-window" v-show="isOpen">
        <!-- 头部 -->
        <div class="cs-header">
          <div class="cs-header-info">
            <div class="cs-avatar">
              <i class="fas fa-heart"></i>
            </div>
            <div class="cs-title">
              <h4>小萌 · 智能客服</h4>
              <span class="cs-status">
                <i class="fas fa-circle"></i> 在线
              </span>
            </div>
          </div>
          <div class="cs-header-actions">
            <button class="cs-action-btn" @click="clearChat" title="清空聊天">
              <i class="fas fa-trash-alt"></i>
            </button>
            <button class="cs-action-btn" @click="toggleChat" title="关闭">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>

        <!-- 消息列表 -->
        <div class="cs-messages" ref="messagesContainer">
          <div
            v-for="(msg, index) in messages"
            :key="index"
            class="cs-message"
            :class="msg.type"
          >
            <div class="msg-avatar" v-if="msg.type === 'ai'">
              <i class="fas fa-robot"></i>
            </div>
            <div class="msg-content">
              <div class="msg-bubble" :class="{ 'markdown-body': msg.type === 'ai' }" v-html="formatMessage(msg.content, msg.type)"></div>
              <div class="msg-time">{{ msg.time }}</div>
            </div>
            <div class="msg-avatar" v-if="msg.type === 'user'">
              <i class="fas fa-user"></i>
            </div>
          </div>

          <!-- 加载中 -->
          <div class="cs-message ai" v-if="isLoading">
            <div class="msg-avatar">
              <i class="fas fa-robot"></i>
            </div>
            <div class="msg-content">
              <div class="msg-bubble typing">
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot"></span>
              </div>
            </div>
          </div>
        </div>

        <!-- 快捷问题 -->
        <div class="cs-quick-questions" v-if="messages.length <= 1">
          <span class="quick-label">快捷提问：</span>
          <button
            v-for="(q, i) in quickQuestions"
            :key="i"
            class="quick-btn"
            @click="sendQuickQuestion(q)"
          >
            {{ q }}
          </button>
        </div>

        <!-- 输入区域 -->
        <div class="cs-input-area">
          <input
            type="text"
            v-model="inputMessage"
            @keyup.enter="sendMessage"
            placeholder="请输入您的问题..."
            :disabled="isLoading"
            class="cs-input"
          >
          <button
            class="cs-send-btn"
            @click="sendMessage"
            :disabled="!inputMessage.trim() || isLoading"
          >
            <i class="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script>
import { marked } from 'marked'

export default {
  name: 'AiCustomerService',
  data() {
    return {
      isOpen: false,
      isLoading: false,
      hasUnread: false,
      inputMessage: '',
      conversationId: null,
      messages: [],
      quickQuestions: [
        '有什么适合的护肤品产品推荐？',
        '怎么挑选性价比高的商品？',
        '推荐一些热销护肤品',
        '有适合送礼的护肤品吗？'
      ]
    }
  },
  mounted() {
    // 添加欢迎消息
    this.addMessage('ai', '您好！我是小萌，您的专属护肤品顾问 🧸\n\n我可以帮您：\n• 推荐适合您的护肤品商品\n• 解答护肤品护理问题\n• 查询订单状态\n\n请问有什么可以帮您的吗？')
  },
  methods: {
    toggleChat() {
      this.isOpen = !this.isOpen
      this.hasUnread = false
      if (this.isOpen) {
        this.$nextTick(() => {
          this.scrollToBottom()
        })
      }
    },

    async sendMessage() {
      const message = this.inputMessage.trim()
      if (!message || this.isLoading) return

      // 添加用户消息
      this.addMessage('user', message)
      this.inputMessage = ''
      this.isLoading = true

      try {
        const response = await this.$http.post('/ai/customer-service/chat', {
          conversationId: this.conversationId,
          message: message
        })

        if (response.data.code === 200) {
          const data = response.data.data
          this.conversationId = data.conversationId
          this.addMessage('ai', data.reply)
        } else {
          this.addMessage('ai', '抱歉，我暂时无法回答您的问题，请稍后再试 🙏')
        }
      } catch (error) {
        console.error('客服请求失败:', error)
        this.addMessage('ai', '网络连接出现问题，请检查网络后重试 😅')
      } finally {
        this.isLoading = false
      }
    },

    sendQuickQuestion(question) {
      this.inputMessage = question
      this.sendMessage()
    },

    addMessage(type, content) {
      const now = new Date()
      const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`

      this.messages.push({
        type,
        content,
        time
      })

      // 如果窗口关闭且是AI消息，显示未读标记
      if (!this.isOpen && type === 'ai') {
        this.hasUnread = true
      }

      this.$nextTick(() => {
        this.scrollToBottom()
      })
    },

    scrollToBottom() {
      const container = this.$refs.messagesContainer
      if (container) {
        container.scrollTop = container.scrollHeight
      }
    },

    formatMessage(content, type) {
      if (!content) return ''
      // AI消息使用Markdown渲染，用户消息简单处理
      if (type === 'ai') {
        // 配置marked选项
        marked.setOptions({
          breaks: true,  // 支持换行
          gfm: true      // 支持GitHub风格Markdown
        })
        return marked.parse(content)
      }
      // 用户消息只转换换行符
      return content.replace(/\n/g, '<br>')
    },

    async clearChat() {
      if (this.conversationId) {
        try {
          await this.$http.delete(`/ai/customer-service/history/${this.conversationId}`)
        } catch (e) {
          console.error('清除历史失败:', e)
        }
      }

      this.messages = []
      this.conversationId = null
      this.addMessage('ai', '聊天记录已清空，有什么可以帮您的吗？ 🧸')
    }
  }
}
</script>

<style scoped>
.ai-customer-service {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 9999;
  font-family: "Nunito Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 悬浮按钮 - 软萌美妆风格 */
.cs-float-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 24px;
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  color: white;
  border-radius: 50px;
  cursor: pointer;
  box-shadow: 0 6px 24px rgba(255, 143, 163, 0.4);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.cs-float-btn:hover {
  box-shadow: 0 8px 32px rgba(255, 143, 163, 0.5);
}

.cs-float-btn.has-unread::after {
  content: '';
  position: absolute;
  top: -5px;
  right: -5px;
  width: 14px;
  height: 14px;
  background: #FF6F92;
  border-radius: 50%;
  border: 2px solid #fff;
  animation: pulse 1.5s infinite;
}

.cs-float-btn i {
  font-size: 20px;
}

.btn-text {
  font-size: 14px;
  font-weight: 600;
}

/* 聊天窗口 */
.cs-chat-window {
  position: absolute;
  bottom: 70px;
  right: 0;
  width: 400px;
  height: 540px;
  background: #fff;
  border-radius: 24px;
  box-shadow: 0 16px 48px rgba(255, 143, 163, 0.2);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 头部 */
.cs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px;
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  color: white;
}

.cs-header-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cs-avatar {
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.cs-title h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
}

.cs-status {
  font-size: 12px;
  opacity: 0.95;
}

.cs-status i {
  font-size: 8px;
  color: #98D8C8;
  margin-right: 4px;
}

.cs-header-actions {
  display: flex;
  gap: 8px;
}

.cs-action-btn {
  width: 34px;
  height: 34px;
  border: none;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.cs-action-btn:hover {
  background: rgba(255, 255, 255, 0.35);
}

/* 消息列表 */
.cs-messages {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
  background: linear-gradient(180deg, #FFFAF5 0%, #FFF5EB 100%);
}

.cs-message {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.cs-message.user {
  flex-direction: row-reverse;
}

.msg-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.cs-message.ai .msg-avatar {
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  color: white;
}

.cs-message.user .msg-avatar {
  background: #FFE4E9;
  color: #FF8FA3;
}

.msg-content {
  max-width: 70%;
}

.msg-bubble {
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
}

.cs-message.ai .msg-bubble {
  background: white;
  color: #5D4037;
  border-bottom-left-radius: 6px;
  box-shadow: 0 4px 12px rgba(255, 182, 193, 0.1);
}

.cs-message.user .msg-bubble {
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  color: white;
  border-bottom-right-radius: 6px;
}

.msg-time {
  font-size: 11px;
  color: #BCAAA4;
  margin-top: 4px;
  padding: 0 4px;
}

.cs-message.user .msg-time {
  text-align: right;
}

/* Markdown 样式 */
.msg-bubble.markdown-body {
  text-align: left;
}

.msg-bubble.markdown-body >>> p {
  margin: 0 0 8px 0;
}

.msg-bubble.markdown-body >>> p:last-child {
  margin-bottom: 0;
}

.msg-bubble.markdown-body >>> ul,
.msg-bubble.markdown-body >>> ol {
  margin: 8px 0;
  padding-left: 20px;
}

.msg-bubble.markdown-body >>> li {
  margin: 4px 0;
}

.msg-bubble.markdown-body >>> code {
  background: rgba(255, 182, 193, 0.2);
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 13px;
  color: #FF8FA3;
}

.msg-bubble.markdown-body >>> pre {
  background: #FFF9FA;
  padding: 12px;
  border-radius: 12px;
  overflow-x: auto;
  margin: 8px 0;
}

.msg-bubble.markdown-body >>> pre code {
  background: none;
  padding: 0;
  color: #5D4037;
}

.msg-bubble.markdown-body >>> strong {
  font-weight: 700;
  color: #FF8FA3;
}

.msg-bubble.markdown-body >>> h1,
.msg-bubble.markdown-body >>> h2,
.msg-bubble.markdown-body >>> h3 {
  margin: 12px 0 8px 0;
  font-weight: 700;
  color: #5D4037;
}

.msg-bubble.markdown-body >>> h1 { font-size: 18px; }
.msg-bubble.markdown-body >>> h2 { font-size: 16px; }
.msg-bubble.markdown-body >>> h3 { font-size: 15px; }

.msg-bubble.markdown-body >>> blockquote {
  margin: 8px 0;
  padding: 8px 12px;
  border-left: 3px solid #FFB6C1;
  background: rgba(255, 182, 193, 0.1);
  color: #A1887F;
  border-radius: 0 8px 8px 0;
}

.msg-bubble.markdown-body >>> a {
  color: #FF8FA3;
  text-decoration: underline;
}

.msg-bubble.markdown-body >>> table {
  border-collapse: collapse;
  margin: 8px 0;
  width: 100%;
}

.msg-bubble.markdown-body >>> th,
.msg-bubble.markdown-body >>> td {
  border: 1px solid #FFE4E9;
  padding: 6px 10px;
  text-align: left;
}

.msg-bubble.markdown-body >>> th {
  background: #FFF9FA;
  font-weight: 600;
}

/* 打字动画 */
.msg-bubble.typing {
  display: flex;
  gap: 5px;
  padding: 16px 20px;
}

.dot {
  width: 10px;
  height: 10px;
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out;
}

.dot:nth-child(1) { animation-delay: -0.32s; }
.dot:nth-child(2) { animation-delay: -0.16s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.15); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
}

/* 快捷问题 */
.cs-quick-questions {
  padding: 14px 16px;
  background: #fff;
  border-top: 1px solid #FFE4E9;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.quick-label {
  font-size: 12px;
  color: #BCAAA4;
}

.quick-btn {
  padding: 8px 14px;
  font-size: 12px;
  background: #FFF9FA;
  color: #FF8FA3;
  border: 1px solid #FFE4E9;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-weight: 500;
}

.quick-btn:hover {
  background: linear-gradient(135deg, #FFB6C1, #FF8FA3);
  color: white;
  border-color: transparent;
}

/* 输入区域 */
.cs-input-area {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: #fff;
  border-top: 1px solid #FFE4E9;
}

.cs-input {
  flex: 1;
  padding: 12px 18px;
  border: 2px solid #FFE4E9;
  border-radius: 25px;
  font-size: 14px;
  outline: none;
  transition: all 0.3s ease;
  background: #FFF9FA;
}

.cs-input:focus {
  border-color: #FFB6C1;
  background: #fff;
  box-shadow: 0 0 0 4px rgba(255, 182, 193, 0.15);
}

.cs-input::placeholder {
  color: #BCAAA4;
}

.cs-send-btn {
  width: 46px;
  height: 46px;
  border: none;
  background: linear-gradient(135deg, #FFB6C1 0%, #FF8FA3 100%);
  color: white;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(255, 143, 163, 0.3);
}

.cs-send-btn:hover:not(:disabled) {
  box-shadow: 0 6px 20px rgba(255, 143, 163, 0.4);
}

.cs-send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
}

/* 动画 */
.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-up-enter,
.slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* 滚动条样式 */
.cs-messages::-webkit-scrollbar {
  width: 6px;
}

.cs-messages::-webkit-scrollbar-track {
  background: #FFF5F7;
}

.cs-messages::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #FFB6C1, #FF8FA3);
  border-radius: 3px;
}

.cs-messages::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #FF8FA3, #FF6F92);
}
</style>
