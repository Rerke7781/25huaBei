// 主应用入口文件
import { Navigation } from './components/Navigation.js';
import { stateManager } from './services/StateManager.js';
import { apiService } from './services/ApiService.js';

class JinyouApp {
    constructor() {
        this.navigation = null;
        this.currentPage = null;
        this.isInitialized = false;
        
        // 绑定方法
        this.handleViewChange = this.handleViewChange.bind(this);
        this.handleStateChange = this.handleStateChange.bind(this);
    }

    // 初始化应用
    async init() {
        try {
            console.log('🚀 Initializing Jinyou App...');
            
            // 显示加载状态
            this.showLoading();
            
            // 初始化API服务
            await apiService.init();
            
            // 初始化导航
            this.initNavigation();
            
            // 初始化状态管理
            this.initStateManager();
            
            // 初始化路由
            this.initRouter();
            
            // 加载初始数据
            await this.loadInitialData();
            
            // 初始化页面
            await this.initCurrentPage();
            
            // 设置全局事件监听
            this.setupGlobalEvents();
            
            // 隐藏加载状态
            this.hideLoading();
            
            this.isInitialized = true;
            console.log('✅ Jinyou App initialized successfully');
            
        } catch (error) {
            console.error('❌ Failed to initialize app:', error);
            this.showError('应用初始化失败，请刷新页面重试');
        }
    }

    // 初始化导航
    initNavigation() {
        const navContainer = document.querySelector('.main-nav-container');
        if (!navContainer) {
            throw new Error('Navigation container not found');
        }
        
        this.navigation = new Navigation(navContainer, {
            activeView: this.getCurrentViewFromURL(),
            onViewChange: this.handleViewChange
        });
    }

    // 初始化状态管理
    initStateManager() {
        // 订阅状态变化
        stateManager.subscribe(this.handleStateChange);
        
        // 设置初始状态
        stateManager.setState({
            currentView: this.getCurrentViewFromURL()
        });
    }

    // 初始化路由
    initRouter() {
        // 监听浏览器前进后退
        window.addEventListener('popstate', (e) => {
            const view = this.getCurrentViewFromURL();
            this.navigation.setActiveView(view);
        });
        
        // 设置初始路由
        const initialView = this.getCurrentViewFromURL();
        if (initialView !== 'home') {
            history.replaceState({ view: initialView }, '', `#${initialView}`);
        }
    }

    // 从URL获取当前视图
    getCurrentViewFromURL() {
        const hash = window.location.hash.slice(1);
        const validViews = ['home', 'attractions', 'routes', 'culture'];
        return validViews.includes(hash) ? hash : 'home';
    }

    // 加载初始数据
    async loadInitialData() {
        try {
            // 并行加载数据
            const [attractions, routes, stories] = await Promise.all([
                apiService.searchAttractions(''),
                apiService.searchRoutes(''),
                apiService.searchStories('')
            ]);
            
            // 更新状态
            stateManager.setState({
                attractions,
                routes,
                stories
            });
            
        } catch (error) {
            console.error('Failed to load initial data:', error);
            // 不阻塞应用启动，数据可以后续加载
        }
    }

    // 初始化当前页面
    async initCurrentPage() {
        const currentView = stateManager.get('currentView');
        await this.loadPage(currentView);
    }

    // 处理视图变化
    async handleViewChange(view, oldView) {
        try {
            // 更新状态
            stateManager.setState({ currentView: view });
            
            // 加载新页面
            await this.loadPage(view);
            
            // 记录页面访问
            this.trackPageView(view);
            
        } catch (error) {
            console.error(`Failed to switch to view ${view}:`, error);
            this.showError('页面加载失败，请重试');
        }
    }

    // 处理状态变化
    handleStateChange(newState, oldState, updates) {
        // 处理加载状态
        if ('loading' in updates) {
            if (newState.loading) {
                this.showLoading();
            } else {
                this.hideLoading();
            }
        }
        
        // 处理错误状态
        if ('error' in updates) {
            if (newState.error) {
                this.showError(newState.error);
            } else {
                this.hideError();
            }
        }
    }

    // 加载页面
    async loadPage(view) {
        try {
            // 显示加载状态
            stateManager.setState({ loading: true });
            
            // 清理当前页面
            if (this.currentPage && this.currentPage.destroy) {
                this.currentPage.destroy();
            }
            
            // 动态导入页面模块
            let PageClass;
            switch (view) {
                case 'home':
                    const { HomePage } = await import('./pages/HomePage.js');
                    PageClass = HomePage;
                    break;
                case 'attractions':
                    const { AttractionsPage } = await import('./pages/AttractionsPage.js');
                    PageClass = AttractionsPage;
                    break;
                case 'routes':
                    const { RoutesPage } = await import('./pages/RoutesPage.js');
                    PageClass = RoutesPage;
                    break;
                case 'culture':
                    const { CulturePage } = await import('./pages/CulturePage.js');
                    PageClass = CulturePage;
                    break;
                default:
                    throw new Error(`Unknown view: ${view}`);
            }
            
            // 创建页面实例
            const pageContainer = document.querySelector('.page-container');
            if (!pageContainer) {
                throw new Error('Page container not found');
            }
            
            this.currentPage = new PageClass(pageContainer);
            await this.currentPage.init();
            
            // 隐藏加载状态
            stateManager.setState({ loading: false });
            
        } catch (error) {
            console.error(`Failed to load page ${view}:`, error);
            stateManager.setState({ 
                loading: false, 
                error: `页面加载失败: ${error.message}` 
            });
        }
    }

    // 设置全局事件监听
    setupGlobalEvents() {
        // 错误处理
        window.addEventListener('error', (e) => {
            console.error('Global error:', e.error);
            this.showError('发生了一个错误，请刷新页面重试');
        });
        
        // 未处理的Promise拒绝
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Unhandled promise rejection:', e.reason);
            this.showError('操作失败，请重试');
        });
        
        // 网络状态变化
        window.addEventListener('online', () => {
            this.showMessage('网络连接已恢复', 'success');
            this.hideError();
        });
        
        window.addEventListener('offline', () => {
            this.showMessage('网络连接已断开', 'warning');
        });
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    // 处理键盘快捷键
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + K: 打开搜索
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            this.focusSearch();
        }
        
        // ESC: 关闭模态框
        if (e.key === 'Escape') {
            this.closeModals();
        }
    }

    // 聚焦搜索框
    focusSearch() {
        const searchInput = document.querySelector('#searchInput');
        if (searchInput) {
            searchInput.focus();
        }
    }

    // 关闭模态框
    closeModals() {
        // 发送关闭模态框事件
        document.dispatchEvent(new CustomEvent('closeModals'));
    }

    // 显示加载状态
    showLoading() {
        let loader = document.querySelector('.app-loader');
        if (!loader) {
            loader = document.createElement('div');
            loader.className = 'app-loader';
            loader.innerHTML = `
                <div class="loader-content">
                    <div class="loader-spinner"></div>
                    <p>加载中...</p>
                </div>
            `;
            document.body.appendChild(loader);
        }
        loader.style.display = 'flex';
    }

    // 隐藏加载状态
    hideLoading() {
        const loader = document.querySelector('.app-loader');
        if (loader) {
            loader.style.display = 'none';
        }
    }

    // 显示错误
    showError(message) {
        this.showMessage(message, 'error');
    }

    // 隐藏错误
    hideError() {
        const errorElement = document.querySelector('.app-message.error');
        if (errorElement) {
            errorElement.remove();
        }
    }

    // 显示消息
    showMessage(message, type = 'info') {
        // 移除现有消息
        const existingMessage = document.querySelector(`.app-message.${type}`);
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // 创建新消息
        const messageElement = document.createElement('div');
        messageElement.className = `app-message ${type}`;
        messageElement.innerHTML = `
            <div class="message-content">
                <span class="message-text">${message}</span>
                <button class="message-close" onclick="this.parentElement.parentElement.remove()">×</button>
            </div>
        `;
        
        document.body.appendChild(messageElement);
        
        // 自动移除（错误消息除外）
        if (type !== 'error') {
            setTimeout(() => {
                if (messageElement.parentElement) {
                    messageElement.remove();
                }
            }, 5000);
        }
    }

    // 记录页面访问
    trackPageView(view) {
        // 这里可以添加分析代码
        console.log(`Page view: ${view}`);
    }

    // 获取应用信息
    getAppInfo() {
        return {
            name: '晋游智绘',
            version: '1.0.0',
            description: '山西文化深度游规划助手',
            initialized: this.isInitialized,
            currentView: stateManager.get('currentView'),
            state: stateManager.getState()
        };
    }

    // 销毁应用
    destroy() {
        if (this.navigation) {
            this.navigation.destroy();
        }
        
        if (this.currentPage && this.currentPage.destroy) {
            this.currentPage.destroy();
        }
        
        // 清理事件监听器
        window.removeEventListener('popstate', this.handlePopState);
        window.removeEventListener('error', this.handleGlobalError);
        window.removeEventListener('unhandledrejection', this.handleUnhandledRejection);
        
        console.log('App destroyed');
    }
}

// 创建全局应用实例
const app = new JinyouApp();

// 当DOM加载完成时初始化应用
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
} else {
    app.init();
}

// 导出应用实例供调试使用
window.JinyouApp = app;

export default app;
