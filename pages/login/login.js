// pages/login/login.js
const app = getApp()

Page({
  /**
   * 页面的初始数据
   */
  data: {
    email: '',
    password: '',
    rememberMe: false,
    showPassword: false,
    showRegPassword: false,
    showConfirmPassword: false,
    loading: false,
    registerLoading: false,
    showRegisterModal: false,
    regEmail: '',
    regPassword: '',
    confirmPassword: '',
    toastMessage: '',
    toastShow: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 检查是否有记住的邮箱
    const rememberedEmail = wx.getStorageSync('rememberedEmail')
    if (rememberedEmail) {
      this.setData({
        email: rememberedEmail,
        rememberMe: true
      })
    }
  },

  /**
   * 输入框事件
   */
  onEmailInput(e) {
    this.setData({
      email: e.detail.value
    })
  },

  onPasswordInput(e) {
    this.setData({
      password: e.detail.value
    })
  },

  onRegEmailInput(e) {
    this.setData({
      regEmail: e.detail.value
    })
  },

  onRegPasswordInput(e) {
    this.setData({
      regPassword: e.detail.value
    })
  },

  onConfirmPasswordInput(e) {
    this.setData({
      confirmPassword: e.detail.value
    })
  },

  onRememberChange(e) {
    this.setData({
      rememberMe: e.detail.value.length > 0
    })
  },

  /**
   * 切换密码显示
   */
  togglePassword() {
    this.setData({
      showPassword: !this.data.showPassword
    })
  },

  /**
   * 登录处理
   */
  handleLogin(e) {
    const { email, password, rememberMe } = this.data

    // 基本验证
    if (!email || !password) {
      this.showToast('请填写完整的登录信息', 'error')
      return
    }

    if (!this.isValidEmail(email)) {
      this.showToast('请输入有效的邮箱地址', 'error')
      return
    }

    this.setData({ loading: true })

    // 模拟登录验证（实际应该调用后端API）
    setTimeout(() => {
      if (this.validateLogin(email, password)) {
        this.showToast('登录成功！正在跳转...', 'success')
        
        // 记住我功能
        if (rememberMe) {
          wx.setStorageSync('rememberedEmail', email)
        }

        // 跳转到首页
        setTimeout(() => {
          wx.switchTab({
            url: '/pages/index/index'
          })
        }, 1500)
      } else {
        this.showToast('邮箱或密码错误，请重试', 'error')
      }
      this.setData({ loading: false })
    }, 1000)
  },

  /**
   * 社交登录
   */
  loginWithWechat() {
    wx.showModal({
      title: '微信登录',
      content: '微信登录功能开发中...',
      showCancel: false
    })
  },

  loginWithQQ() {
    wx.showModal({
      title: 'QQ登录',
      content: 'QQ登录功能开发中...',
      showCancel: false
    })
  },

  /**
   * 显示注册弹窗
   */
  showRegister() {
    this.setData({
      showRegisterModal: true
    })
  },

  /**
   * 关闭注册弹窗
   */
  closeRegisterModal() {
    this.setData({
      showRegisterModal: false,
      regEmail: '',
      regPassword: '',
      confirmPassword: ''
    })
  },

  /**
   * 阻止事件冒泡
   */
  stopPropagation() {
    // 阻止点击弹窗内容时关闭弹窗
  },

  /**
   * 注册处理
   */
  handleRegister(e) {
    const { regEmail, regPassword, confirmPassword } = this.data

    // 验证
    if (!regEmail || !regPassword || !confirmPassword) {
      this.showToast('请填写完整的注册信息', 'error')
      return
    }

    if (!this.isValidEmail(regEmail)) {
      this.showToast('请输入有效的邮箱地址', 'error')
      return
    }

    if (regPassword.length < 6) {
      this.showToast('密码长度至少6位', 'error')
      return
    }

    if (regPassword !== confirmPassword) {
      this.showToast('两次输入的密码不一致', 'error')
      return
    }

    this.setData({ registerLoading: true })

    // 模拟注册（实际应该调用后端API）
    setTimeout(() => {
      this.showToast('注册成功！请登录', 'success')
      this.setData({ registerLoading: false })
      setTimeout(() => {
        this.closeRegisterModal()
      }, 1500)
    }, 1000)
  },

  /**
   * 忘记密码
   */
  showForgotPassword() {
    const { email } = this.data
    
    if (!email) {
      this.showToast('请先输入邮箱地址', 'error')
      return
    }

    if (!this.isValidEmail(email)) {
      this.showToast('请输入有效的邮箱地址', 'error')
      return
    }

    this.showToast('密码重置链接已发送到您的邮箱', 'success')
  },

  /**
   * 跳过登录
   */
  skipLogin() {
    wx.showToast({
      title: '正在跳转...',
      icon: 'loading',
      duration: 1000
    })
    
    setTimeout(() => {
      wx.switchTab({
        url: '/pages/index/index'
      })
    }, 1000)
  },

  /**
   * 验证函数
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  },

  validateLogin(email, password) {
    // 模拟用户数据（实际应该调用后端API）
    const testUsers = [
      { email: 'admin@jinyou.com', password: '123456' },
      { email: 'user@jinyou.com', password: 'password' },
      { email: 'student@jinyou.com', password: 'student123' },
      { email: 'test@example.com', password: 'test123' }
    ]
    
    return testUsers.some(user => user.email === email && user.password === password)
  },

  /**
   * 显示消息提示
   */
  showToast(message, type = 'info') {
    this.setData({
      toastMessage: message,
      toastShow: true
    })

    setTimeout(() => {
      this.setData({
        toastShow: false
      })
    }, 3000)
  }
})
