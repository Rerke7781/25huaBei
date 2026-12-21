// 导航组件
export class Navigation {
    constructor(container, options = {}) {
        this.container = container;
        this.options = {
            activeView: 'home',
            onViewChange: null,
            ...options
        };
        this.activeView = this.options.activeView;
        this.init();
    }

    init() {
        this.render();
        this.bindEvents();
    }

    render() {
        this.container.innerHTML = `
            <nav class="main-nav">
                <div class="nav-logo">
                    <i class="fas fa-mountain"></i>
                    <span>晋游智绘</span>
                </div>
                <ul class="nav-menu">
                    ${this.renderMenuItems()}
                </ul>
                <div class="nav-footer">
                    <div class="nav-user">
                        <a href="/login" class="nav-login">
                            <i class="fas fa-user"></i>
                            <span>用户登录</span>
                        </a>
                    </div>
                </div>
            </nav>
        `;
    }

    renderMenuItems() {
        const menuItems = [
            { id: 'home', icon: 'fas fa-home', label: '首页', description: '探索山西文化之旅' },
            { id: 'attractions', icon: 'fas fa-mountain', label: '山西胜景', description: '发现文化遗产' },
            { id: 'routes', icon: 'fas fa-route', label: '文化路线', description: '精选旅游路线' },
            { id: 'culture', icon: 'fas fa-temple-buddhist', label: '晋文化', description: '深度文化体验' }
        ];

        return menuItems.map(item => `
            <li class="nav-item ${item.id === this.activeView ? 'active' : ''}" 
                data-view="${item.id}"
                title="${item.description}">
                <a href="#${item.id}" class="nav-link">
                    <i class="${item.icon}"></i>
                    <span class="nav-label">${item.label}</span>
                    <span class="nav-description">${item.description}</span>
                </a>
            </li>
        `).join('');
    }

    bindEvents() {
        this.container.addEventListener('click', (e) => {
            const navItem = e.target.closest('.nav-item');
            if (navItem) {
                e.preventDefault();
                const view = navItem.dataset.view;
                this.switchView(view);
            }
        });

        // 监听浏览器前进后退
        window.addEventListener('popstate', (e) => {
            const view = e.state?.view || 'home';
            this.switchView(view, false);
        });
    }

    switchView(view, pushState = true) {
        if (view === this.activeView) return;

        const oldView = this.activeView;
        this.activeView = view;
        
        // 更新导航状态
        this.updateActiveState();
        
        // 更新浏览器历史
        if (pushState) {
            history.pushState({ view }, '', `#${view}`);
        }
        
        // 触发视图变化事件
        if (this.options.onViewChange) {
            this.options.onViewChange(view, oldView);
        }
        
        // 发送自定义事件
        this.container.dispatchEvent(new CustomEvent('viewChange', {
            detail: { view, oldView }
        }));
    }

    updateActiveState() {
        // 移除所有活动状态
        this.container.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // 添加当前活动状态
        const activeItem = this.container.querySelector(`[data-view="${this.activeView}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    setActiveView(view) {
        this.switchView(view);
    }

    getActiveView() {
        return this.activeView;
    }

    // 添加导航项高亮效果
    highlightNavItem(view, highlight = true) {
        const navItem = this.container.querySelector(`[data-view="${view}"]`);
        if (navItem) {
            if (highlight) {
                navItem.classList.add('highlight');
                setTimeout(() => {
                    navItem.classList.remove('highlight');
                }, 2000);
            } else {
                navItem.classList.remove('highlight');
            }
        }
    }

    // 显示导航提示
    showNavTip(view, message) {
        const navItem = this.container.querySelector(`[data-view="${view}"]`);
        if (navItem) {
            const tip = document.createElement('div');
            tip.className = 'nav-tip';
            tip.textContent = message;
            navItem.appendChild(tip);
            
            setTimeout(() => {
                tip.remove();
            }, 3000);
        }
    }

    // 禁用/启用导航项
    setNavItemDisabled(view, disabled = true) {
        const navItem = this.container.querySelector(`[data-view="${view}"]`);
        if (navItem) {
            if (disabled) {
                navItem.classList.add('disabled');
                navItem.setAttribute('aria-disabled', 'true');
            } else {
                navItem.classList.remove('disabled');
                navItem.removeAttribute('aria-disabled');
            }
        }
    }

    // 更新导航项徽章
    updateNavBadge(view, count = 0) {
        const navItem = this.container.querySelector(`[data-view="${view}"]`);
        if (navItem) {
            let badge = navItem.querySelector('.nav-badge');
            if (count > 0) {
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'nav-badge';
                    navItem.querySelector('.nav-link').appendChild(badge);
                }
                badge.textContent = count > 99 ? '99+' : count;
            } else if (badge) {
                badge.remove();
            }
        }
    }

    // 销毁组件
    destroy() {
        // 移除事件监听器
        window.removeEventListener('popstate', this.handlePopState);
        
        // 清空容器
        this.container.innerHTML = '';
    }
}
