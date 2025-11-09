// 首页组件
export class HomePage {
    constructor(container) {
        this.container = container;
        this.isInitialized = false;
    }

    async init() {
        try {
            this.render();
            this.bindEvents();
            this.isInitialized = true;
            console.log('HomePage initialized');
        } catch (error) {
            console.error('Failed to initialize HomePage:', error);
            throw error;
        }
    }

    render() {
        this.container.innerHTML = `
            <div class="home-page">
                <!-- 页面头部 -->
                <header class="home-header">
                    <div class="header-content">
                        <h1 class="main-title">晋游智绘</h1>
                        <p class="main-subtitle">山西文化深度游规划助手，开启你的晋文化探索之旅</p>
                    </div>
                    <div class="header-decoration">
                        <i class="fas fa-mountain"></i>
                    </div>
                </header>

                <!-- 搜索区域 -->
                <section class="search-section">
                    <div class="search-container">
                        <div class="search-bar">
                            <i class="fas fa-search"></i>
                            <input type="text" id="homeSearchInput" placeholder="搜索山西景点、文化路线、历史故事...">
                            <button class="search-btn" id="homeSearchBtn">
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                        <div class="search-suggestions" id="searchSuggestions"></div>
                    </div>
                </section>

                <!-- 功能工具区 -->
                <section class="tools-section">
                    <h2 class="section-title">智能旅游工具</h2>
                    <div class="tools-grid">
                        <div class="tool-card" data-tool="student-planning">
                            <div class="tool-icon">
                                <i class="fas fa-graduation-cap"></i>
                            </div>
                            <h3>大学生山西文化游</h3>
                            <p>专为大学生设计的山西文化深度游规划工具</p>
                            <button class="tool-btn">开始规划</button>
                        </div>
                        
                        <div class="tool-card" data-tool="train-query">
                            <div class="tool-icon">
                                <i class="fas fa-train"></i>
                            </div>
                            <h3>火车票查询</h3>
                            <p>实时查询火车票信息，规划最佳出行路线</p>
                            <button class="tool-btn">查询车票</button>
                        </div>
                        
                        <div class="tool-card" data-tool="weather-query">
                            <div class="tool-icon">
                                <i class="fas fa-cloud-sun"></i>
                            </div>
                            <h3>天气查询</h3>
                            <p>获取山西各地实时天气，选择最佳出行时间</p>
                            <button class="tool-btn">查看天气</button>
                        </div>
                        
                        <div class="tool-card" data-tool="travel-guides">
                            <div class="tool-icon">
                                <i class="fas fa-book-open"></i>
                            </div>
                            <h3>旅游攻略</h3>
                            <p>专业的山西文化旅游攻略指南</p>
                            <button class="tool-btn">查看攻略</button>
                        </div>
                        
                        <div class="tool-card" data-tool="ai-photo">
                            <div class="tool-icon">
                                <i class="fas fa-magic"></i>
                            </div>
                            <h3>AI照片成图</h3>
                            <p>AI智能生成山西文化主题图片</p>
                            <button class="tool-btn">生成图片</button>
                        </div>
                        
                        <div class="tool-card" data-tool="hotel-query">
                            <div class="tool-icon">
                                <i class="fas fa-bed"></i>
                            </div>
                            <h3>酒店查询</h3>
                            <p>查找山西各地优质住宿，享受舒适旅程</p>
                            <button class="tool-btn">查找酒店</button>
                        </div>
                    </div>
                </section>

                <!-- 精选推荐 -->
                <section class="featured-section">
                    <h2 class="section-title">精选推荐</h2>
                    <div class="featured-grid">
                        <div class="featured-card large" data-type="attraction" data-id="1">
                            <div class="featured-image">
                                <img src="images/pingyao-featured.jpg" alt="平遥古城" onerror="this.style.display='none'">
                                <div class="featured-overlay">
                                    <h3>平遥古城</h3>
                                    <p>世界文化遗产，晋商文化发源地</p>
                                    <span class="featured-tag">古城古镇</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="featured-card" data-type="route" data-id="1">
                            <div class="featured-image">
                                <img src="images/jinshang-route.jpg" alt="晋商文化之旅" onerror="this.style.display='none'">
                                <div class="featured-overlay">
                                    <h3>晋商文化探索之旅</h3>
                                    <p>5天4夜深度体验</p>
                                    <span class="featured-tag">文化路线</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="featured-card" data-type="story" data-id="1">
                            <div class="featured-image">
                                <img src="images/jinshang-story.jpg" alt="晋商传奇" onerror="this.style.display='none'">
                                <div class="featured-overlay">
                                    <h3>晋商传奇故事</h3>
                                    <p>从平遥走向世界</p>
                                    <span class="featured-tag">文化故事</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- 快速导航 -->
                <section class="quick-nav-section">
                    <h2 class="section-title">探索山西文化</h2>
                    <div class="quick-nav-grid">
                        <div class="quick-nav-item" data-view="attractions">
                            <i class="fas fa-mountain"></i>
                            <h3>山西胜景</h3>
                            <p>探索丰富的历史文化遗产</p>
                        </div>
                        
                        <div class="quick-nav-item" data-view="routes">
                            <i class="fas fa-route"></i>
                            <h3>文化路线</h3>
                            <p>精选山西文化深度游路线</p>
                        </div>
                        
                        <div class="quick-nav-item" data-view="culture">
                            <i class="fas fa-temple-buddhist"></i>
                            <h3>晋文化</h3>
                            <p>深入了解山西历史文化</p>
                        </div>
                    </div>
                </section>
            </div>
        `;
        
        // 添加样式
        this.addStyles();
    }

    addStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .home-page {
                padding: 2rem;
                max-width: 1200px;
                margin: 0 auto;
            }

            .home-header {
                text-align: center;
                margin-bottom: 3rem;
                position: relative;
                padding: 3rem 0;
            }

            .main-title {
                font-size: 3.5rem;
                color: #ffd700;
                margin-bottom: 1rem;
                text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
                font-weight: 700;
            }

            .main-subtitle {
                font-size: 1.3rem;
                color: #b8b8b8;
                max-width: 600px;
                margin: 0 auto;
                line-height: 1.6;
            }

            .header-decoration {
                position: absolute;
                top: 50%;
                right: 2rem;
                transform: translateY(-50%);
                font-size: 8rem;
                color: rgba(255, 215, 0, 0.1);
                z-index: -1;
            }

            .search-section {
                margin-bottom: 4rem;
            }

            .search-container {
                max-width: 600px;
                margin: 0 auto;
                position: relative;
            }

            .search-bar {
                display: flex;
                align-items: center;
                background: rgba(44, 24, 16, 0.8);
                border: 2px solid #8b4513;
                border-radius: 25px;
                padding: 0.5rem;
                transition: all 0.3s ease;
            }

            .search-bar:focus-within {
                border-color: #ffd700;
                box-shadow: 0 0 20px rgba(255, 215, 0, 0.3);
            }

            .search-bar i {
                color: #8b4513;
                margin: 0 1rem;
                font-size: 1.2rem;
            }

            .search-bar input {
                flex: 1;
                background: none;
                border: none;
                color: #e8e8e8;
                font-size: 1.1rem;
                padding: 0.8rem 0;
                outline: none;
            }

            .search-bar input::placeholder {
                color: #8b4513;
            }

            .search-btn {
                background: linear-gradient(135deg, #ffd700, #ffed4e);
                color: #1a0f0a;
                border: none;
                border-radius: 20px;
                padding: 0.8rem 1.5rem;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .search-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(255, 215, 0, 0.4);
            }

            .section-title {
                font-size: 2rem;
                color: #ffd700;
                text-align: center;
                margin-bottom: 2rem;
                text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
            }

            .tools-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 2rem;
                margin-bottom: 4rem;
            }

            .tool-card {
                background: linear-gradient(135deg, #2c1810, #1a0f0a);
                border-radius: 15px;
                padding: 2rem;
                border: 2px solid rgba(255, 215, 0, 0.1);
                transition: all 0.3s ease;
                cursor: pointer;
                text-align: center;
            }

            .tool-card:hover {
                border-color: rgba(255, 215, 0, 0.3);
                transform: translateY(-5px);
                box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
            }

            .tool-icon {
                width: 80px;
                height: 80px;
                background: linear-gradient(135deg, #ffd700, #ffed4e);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                margin: 0 auto 1.5rem;
            }

            .tool-icon i {
                font-size: 2rem;
                color: #1a0f0a;
            }

            .tool-card h3 {
                color: #ffd700;
                font-size: 1.3rem;
                margin-bottom: 1rem;
            }

            .tool-card p {
                color: #b8b8b8;
                margin-bottom: 1.5rem;
                line-height: 1.5;
            }

            .tool-btn {
                background: linear-gradient(135deg, #8b4513, #cd853f);
                color: #ffd700;
                border: none;
                padding: 0.8rem 2rem;
                border-radius: 25px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .tool-btn:hover {
                background: linear-gradient(135deg, #cd853f, #8b4513);
                transform: translateY(-2px);
            }

            .featured-grid {
                display: grid;
                grid-template-columns: 2fr 1fr 1fr;
                gap: 1.5rem;
                margin-bottom: 4rem;
            }

            .featured-card {
                border-radius: 15px;
                overflow: hidden;
                cursor: pointer;
                transition: all 0.3s ease;
                position: relative;
            }

            .featured-card:hover {
                transform: translateY(-5px);
                box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
            }

            .featured-card.large {
                grid-row: span 2;
            }

            .featured-image {
                position: relative;
                height: 200px;
                background: linear-gradient(135deg, #2c1810, #1a0f0a);
                overflow: hidden;
            }

            .featured-card.large .featured-image {
                height: 100%;
                min-height: 400px;
            }

            .featured-image img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                transition: transform 0.3s ease;
            }

            .featured-card:hover .featured-image img {
                transform: scale(1.1);
            }

            .featured-overlay {
                position: absolute;
                bottom: 0;
                left: 0;
                right: 0;
                background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
                padding: 2rem;
                color: white;
            }

            .featured-overlay h3 {
                color: #ffd700;
                font-size: 1.5rem;
                margin-bottom: 0.5rem;
            }

            .featured-overlay p {
                color: #e8e8e8;
                margin-bottom: 1rem;
            }

            .featured-tag {
                background: rgba(255, 215, 0, 0.2);
                color: #ffd700;
                padding: 0.3rem 0.8rem;
                border-radius: 15px;
                font-size: 0.8rem;
                font-weight: 500;
            }

            .quick-nav-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 2rem;
            }

            .quick-nav-item {
                background: linear-gradient(135deg, #2c1810, #1a0f0a);
                border-radius: 15px;
                padding: 2rem;
                text-align: center;
                border: 2px solid rgba(255, 215, 0, 0.1);
                transition: all 0.3s ease;
                cursor: pointer;
            }

            .quick-nav-item:hover {
                border-color: rgba(255, 215, 0, 0.3);
                transform: translateY(-3px);
            }

            .quick-nav-item i {
                font-size: 3rem;
                color: #ffd700;
                margin-bottom: 1rem;
            }

            .quick-nav-item h3 {
                color: #ffd700;
                font-size: 1.3rem;
                margin-bottom: 0.5rem;
            }

            .quick-nav-item p {
                color: #b8b8b8;
                font-size: 0.9rem;
            }

            @media (max-width: 768px) {
                .home-page {
                    padding: 1rem;
                }

                .main-title {
                    font-size: 2.5rem;
                }

                .header-decoration {
                    display: none;
                }

                .tools-grid {
                    grid-template-columns: 1fr;
                }

                .featured-grid {
                    grid-template-columns: 1fr;
                }

                .featured-card.large {
                    grid-row: span 1;
                }

                .featured-card.large .featured-image {
                    height: 200px;
                    min-height: auto;
                }
            }
        `;
        
        if (!document.querySelector('#home-page-styles')) {
            style.id = 'home-page-styles';
            document.head.appendChild(style);
        }
    }

    bindEvents() {
        // 搜索功能
        const searchInput = this.container.querySelector('#homeSearchInput');
        const searchBtn = this.container.querySelector('#homeSearchBtn');
        
        if (searchInput && searchBtn) {
            searchBtn.addEventListener('click', () => this.handleSearch());
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSearch();
                }
            });
            
            // 搜索建议
            searchInput.addEventListener('input', (e) => {
                this.showSearchSuggestions(e.target.value);
            });
        }

        // 工具卡片点击
        this.container.querySelectorAll('.tool-card').forEach(card => {
            card.addEventListener('click', () => {
                const tool = card.dataset.tool;
                this.handleToolClick(tool);
            });
        });

        // 精选推荐点击
        this.container.querySelectorAll('.featured-card').forEach(card => {
            card.addEventListener('click', () => {
                const type = card.dataset.type;
                const id = card.dataset.id;
                this.handleFeaturedClick(type, id);
            });
        });

        // 快速导航点击
        this.container.querySelectorAll('.quick-nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const view = item.dataset.view;
                this.handleQuickNavClick(view);
            });
        });
    }

    handleSearch() {
        const searchInput = this.container.querySelector('#homeSearchInput');
        const query = searchInput.value.trim();
        
        if (query) {
            // 触发全局搜索事件
            document.dispatchEvent(new CustomEvent('globalSearch', {
                detail: { query }
            }));
        }
    }

    showSearchSuggestions(query) {
        // 这里可以实现搜索建议功能
        console.log('Search suggestions for:', query);
    }

    handleToolClick(tool) {
        switch (tool) {
            case 'student-planning':
                window.open('student-planning.html', '_blank');
                break;
            case 'train-query':
                this.showTrainQueryModal();
                break;
            case 'weather-query':
                this.showWeatherQueryModal();
                break;
            case 'travel-guides':
                window.open('travel-guides.html', '_blank');
                break;
            case 'ai-photo':
                window.open('ai-photo.html', '_blank');
                break;
            case 'hotel-query':
                this.showHotelQueryModal();
                break;
            default:
                console.log('Unknown tool:', tool);
        }
    }

    handleFeaturedClick(type, id) {
        // 根据类型跳转到相应页面
        const viewMap = {
            'attraction': 'attractions',
            'route': 'routes',
            'story': 'culture'
        };
        
        const view = viewMap[type];
        if (view) {
            document.dispatchEvent(new CustomEvent('navigateToView', {
                detail: { view, itemId: id }
            }));
        }
    }

    handleQuickNavClick(view) {
        document.dispatchEvent(new CustomEvent('navigateToView', {
            detail: { view }
        }));
    }

    showTrainQueryModal() {
        // 实现火车票查询模态框
        console.log('Show train query modal');
    }

    showWeatherQueryModal() {
        // 实现天气查询模态框
        console.log('Show weather query modal');
    }

    showHotelQueryModal() {
        // 实现酒店查询模态框
        console.log('Show hotel query modal');
    }

    destroy() {
        // 清理事件监听器和样式
        const styles = document.querySelector('#home-page-styles');
        if (styles) {
            styles.remove();
        }
        
        this.container.innerHTML = '';
        console.log('HomePage destroyed');
    }
}
