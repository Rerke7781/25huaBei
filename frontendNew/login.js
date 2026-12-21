// ==================== 页面初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeLoginPage();
    setupEventListeners();
});

function initializeLoginPage() {
    // 设置默认焦点
    document.getElementById('email').focus();
    
    // 添加输入框动画效果
    addInputAnimations();
}

function setupEventListeners() {
    // 登录表单提交
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // 邮箱登录表单提交
    document.getElementById('emailLoginForm').addEventListener('submit', handleEmailLogin);
    
    // 注册表单提交
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // 点击模态框背景关闭
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
    
    // ESC键关闭模态框
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
}

// ==================== 输入框动画 ====================
function addInputAnimations() {
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    });
}

// ==================== 密码显示切换 ====================
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const passwordIcon = document.getElementById('passwordIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        passwordIcon.classList.remove('fa-eye');
        passwordIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        passwordIcon.classList.remove('fa-eye-slash');
        passwordIcon.classList.add('fa-eye');
    }
}

// ==================== 登录处理 ====================
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // 基本验证
    if (!email || !password) {
        showMessage('请填写完整的登录信息', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showMessage('请输入有效的邮箱地址', 'error');
        return;
    }
    
    // 模拟登录验证
    if (validateLogin(email, password)) {
        showMessage('登录成功！正在跳转...', 'success');
        
        // 记住我功能
        if (rememberMe) {
            localStorage.setItem('rememberedEmail', email);
        }
        
        // 模拟跳转
        setTimeout(() => {
            console.log('登录成功，跳转到:', 'index-ctrip.html');
            window.location.href = 'index-ctrip.html';
        }, 1500);
    } else {
        showMessage('邮箱或密码错误，请重试', 'error');
    }
}

// ==================== 跳过登录功能 ====================
function skipLogin() {
    // 可以在这里添加一些统计或提示
    console.log('用户选择跳过登录，直接体验网站');
    
    // 显示提示消息
    showMessage('正在跳转到首页...', 'info');
    
    // 直接跳转到主页
    setTimeout(() => {
        console.log('跳过登录，跳转到首页:', 'index-ctrip.html');
        console.log('当前URL:', window.location.href);
        
        try {
            // 跳转到首页
            console.log('开始跳转...');
            window.location.href = 'index-ctrip.html';
            console.log('跳转命令已执行');
        } catch (error) {
            console.error('跳转失败:', error);
            // 备用跳转方法
            window.location.replace('index-ctrip.html');
        }
    }, 1000);
}

// ==================== 社交登录功能 ====================
function loginWithGoogle() {
    alert('Google登录功能开发中...\n\n这将跳转到Google OAuth登录页面');
}

function loginWithWechat() {
    alert('微信登录功能开发中...\n\n这将打开微信扫码登录');
}

function loginWithQQ() {
    alert('QQ登录功能开发中...\n\n这将跳转到QQ OAuth登录页面');
}

// ==================== 邮箱登录 ====================
function loginWithQQEmail() {
    showEmailLoginModal('QQ邮箱登录');
}

function loginWithGmail() {
    showEmailLoginModal('Gmail登录');
}

function loginWithOutlook() {
    showEmailLoginModal('Outlook登录');
}

function showEmailLoginModal(title) {
    const modal = document.getElementById('emailLoginModal');
    const modalTitle = document.getElementById('modalTitle');
    
    modalTitle.textContent = title;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // 设置焦点
    setTimeout(() => {
        document.getElementById('modalEmail').focus();
    }, 100);
}

function handleEmailLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('modalEmail').value;
    const password = document.getElementById('modalPassword').value;
    
    if (!email || !password) {
        showMessage('请填写完整的登录信息', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showMessage('请输入有效的邮箱地址', 'error');
        return;
    }
    
    // 模拟邮箱登录验证
    if (validateEmailLogin(email, password)) {
        showMessage('登录成功！正在跳转...', 'success');
        setTimeout(() => {
            console.log('邮箱登录成功，跳转到:', 'index-ctrip.html');
            window.location.href = 'index-ctrip.html';
        }, 1500);
    } else {
        showMessage('邮箱或密码错误，请重试', 'error');
    }
}

// ==================== 注册功能 ====================
function showRegisterModal() {
    const modal = document.getElementById('registerModal');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // 设置焦点
    setTimeout(() => {
        document.getElementById('regEmail').focus();
    }, 100);
}

function handleRegister(e) {
    e.preventDefault();
    
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // 验证
    if (!email || !password || !confirmPassword) {
        showMessage('请填写完整的注册信息', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showMessage('请输入有效的邮箱地址', 'error');
        return;
    }
    
    if (password.length < 6) {
        showMessage('密码长度至少6位', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage('两次输入的密码不一致', 'error');
        return;
    }
    
    // 模拟注册
    showMessage('注册成功！请登录', 'success');
    setTimeout(() => {
        closeRegisterModal();
    }, 1500);
}

// ==================== 忘记密码 ====================
function showForgotPassword() {
    const email = document.getElementById('email').value;
    
    if (!email) {
        showMessage('请先输入邮箱地址', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showMessage('请输入有效的邮箱地址', 'error');
        return;
    }
    
    showMessage('密码重置链接已发送到您的邮箱', 'success');
}

// ==================== 模态框控制 ====================
function closeEmailModal() {
    const modal = document.getElementById('emailLoginModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    // 清空表单
    document.getElementById('emailLoginForm').reset();
}

function closeRegisterModal() {
    const modal = document.getElementById('registerModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
    
    // 清空表单
    document.getElementById('registerForm').reset();
}

function closeAllModals() {
    closeEmailModal();
    closeRegisterModal();
}

// ==================== 验证函数 ====================
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validateLogin(email, password) {
    // 模拟用户数据
    const testUsers = [
        { email: 'admin@jinyou.com', password: '123456' },
        { email: 'user@jinyou.com', password: 'password' },
        { email: 'student@jinyou.com', password: 'student123' },
        { email: 'test@example.com', password: 'test123' }
    ];
    
    return testUsers.some(user => user.email === email && user.password === password);
}

function validateEmailLogin(email, password) {
    // 模拟邮箱登录验证
    const emailUsers = [
        { email: 'test@qq.com', password: '123456' },
        { email: 'test@gmail.com', password: 'password' },
        { email: 'test@outlook.com', password: 'test123' }
    ];
    
    return emailUsers.some(user => user.email === email && user.password === password);
}

// ==================== 消息提示 ====================
function showMessage(message, type = 'info') {
    // 移除现有消息
    const existingMessage = document.querySelector('.message-toast');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // 创建消息元素
    const messageEl = document.createElement('div');
    messageEl.className = `message-toast message-${type}`;
    messageEl.innerHTML = `
        <div class="message-content">
            <i class="fas ${getMessageIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // 添加样式
    messageEl.style.cssText = `
        position: fixed;
        top: 2rem;
        right: 2rem;
        background: ${getMessageColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        z-index: 3000;
        animation: slideInRight 0.3s ease-out;
        max-width: 300px;
    `;
    
    // 添加到页面
    document.body.appendChild(messageEl);
    
    // 自动移除
    setTimeout(() => {
        messageEl.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
            messageEl.remove();
        }, 300);
    }, 3000);
}

function getMessageIcon(type) {
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

function getMessageColor(type) {
    const colors = {
        success: 'linear-gradient(135deg, #4CAF50, #45a049)',
        error: 'linear-gradient(135deg, #f44336, #da190b)',
        warning: 'linear-gradient(135deg, #ff9800, #f57c00)',
        info: 'linear-gradient(135deg, #2196F3, #1976D2)'
    };
    return colors[type] || colors.info;
}

// ==================== 动画样式 ====================
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .message-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .message-content i {
        font-size: 1.2rem;
    }
`;
document.head.appendChild(style);

// ==================== 页面加载完成后的处理 ====================
window.addEventListener('load', function() {
    // 检查是否有记住的邮箱
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
        document.getElementById('email').value = rememberedEmail;
        document.getElementById('rememberMe').checked = true;
    }
    
    // 添加页面加载动画
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease-in-out';
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);
});