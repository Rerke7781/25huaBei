// 状态管理器
export class StateManager {
    constructor() {
        this.state = {
            // 应用状态
            currentView: 'home',
            loading: false,
            error: null,
            
            // 用户状态
            user: null,
            isLoggedIn: false,
            
            // 数据状态
            attractions: [],
            routes: [],
            stories: [],
            
            // 搜索状态
            searchQuery: '',
            searchResults: [],
            searchFilters: {},
            
            // 选中状态
            selectedAttraction: null,
            selectedRoute: null,
            selectedStory: null,
            
            // 收藏和历史
            favorites: [],
            viewHistory: [],
            
            // 规划状态
            planningData: {
                budget: null,
                duration: null,
                transport: null,
                destinations: [],
                preferences: {}
            },
            
            // UI状态
            sidebarOpen: false,
            modalOpen: false,
            mapVisible: false
        };
        
        this.listeners = {};
        this.middleware = [];
        
        // 从本地存储恢复状态
        this.// 从浏览器恢复上次状态
loadFromStorage();
    }

    // 获取状态
    // 读取当前前端全局状态
getState() {
        return { ...this.state };
    }

    // 获取特定状态
    get(key) {
        return this.state[key];
    }

    // 设置状态
    // 更新状态并通知订阅者
setState(updates, options = {}) {
        const oldState = { ...this.state };
        
        // 应用中间件
        let processedUpdates = updates;
        for (const middleware of this.middleware) {
            processedUpdates = middleware(processedUpdates, oldState) || processedUpdates;
        }
        
        // 更新状态
        this.state = { ...this.state, ...processedUpdates };
        
        // 保存到本地存储
        if (!options.skipStorage) {
            this.// 把可恢复状态保存到浏览器
saveToStorage();
        }
        
        // 通知监听器
        this.notifyListeners(oldState, this.state, processedUpdates);
        
        // 发送全局事件
        window.dispatchEvent(new CustomEvent('stateChange', {
            detail: { oldState, newState: this.state, updates: processedUpdates }
        }));
    }

    // 订阅状态变化
    // 注册状态变化监听器
subscribe(key, callback) {
        if (typeof key === 'function') {
            // 订阅所有状态变化
            callback = key;
            key = '*';
        }
        
        if (!this.listeners[key]) {
            this.listeners[key] = [];
        }
        
        this.listeners[key].push(callback);
        
        // 返回取消订阅函数
        return () => {
            this.listeners[key] = this.listeners[key].filter(cb => cb !== callback);
        };
    }

    // 通知监听器
    notifyListeners(oldState, newState, updates) {
        // 通知特定键的监听器
        Object.keys(updates).forEach(key => {
            if (this.listeners[key] && oldState[key] !== newState[key]) {
                this.listeners[key].forEach(callback => {
                    try {
                        callback(newState[key], oldState[key], key);
                    } catch (error) {
                        console.error(`Error in state listener for ${key}:`, error);
                    }
                });
            }
        });
        
        // 通知全局监听器
        if (this.listeners['*']) {
            this.listeners['*'].forEach(callback => {
                try {
                    callback(newState, oldState, updates);
                } catch (error) {
                    console.error('Error in global state listener:', error);
                }
            });
        }
    }

    // 添加中间件
    use(middleware) {
        this.middleware.push(middleware);
    }

    // 异步操作
    async // 按动作类型修改状态
dispatch(action) {
        if (typeof action === 'function') {
            return await action(this);
        }
        
        if (action.type) {
            return await this.handleAction(action);
        }
        
        throw new Error('Invalid action');
    }

    // 处理动作
    async handleAction(action) {
        switch (action.type) {
            case 'SET_LOADING':
                this.setState({ loading: action.payload });
                break;
                
            case 'SET_ERROR':
                this.setState({ error: action.payload, loading: false });
                break;
                
            case 'CLEAR_ERROR':
                this.setState({ error: null });
                break;
                
            case 'SET_VIEW':
                this.setState({ 
                    currentView: action.payload,
                    viewHistory: [...this.state.viewHistory, action.payload].slice(-10)
                });
                break;
                
            case 'SET_SEARCH_QUERY':
                this.setState({ searchQuery: action.payload });
                break;
                
            case 'SET_SEARCH_RESULTS':
                this.setState({ searchResults: action.payload });
                break;
                
            case 'ADD_TO_FAVORITES':
                if (!this.state.favorites.find(item => item.id === action.payload.id && item.type === action.payload.type)) {
                    this.setState({
                        favorites: [...this.state.favorites, { ...action.payload, addedAt: new Date().toISOString() }]
                    });
                }
                break;
                
            case 'REMOVE_FROM_FAVORITES':
                this.setState({
                    favorites: this.state.favorites.filter(item => 
                        !(item.id === action.payload.id && item.type === action.payload.type)
                    )
                });
                break;
                
            case 'UPDATE_PLANNING_DATA':
                this.setState({
                    planningData: { ...this.state.planningData, ...action.payload }
                });
                break;
                
            default:
                console.warn(`Unknown action type: ${action.type}`);
        }
    }

    // 保存到本地存储
    saveToStorage() {
        try {
            const persistentState = {
                favorites: this.state.favorites,
                viewHistory: this.state.viewHistory,
                planningData: this.state.planningData,
                user: this.state.user,
                searchFilters: this.state.searchFilters
            };
            
            localStorage.setItem('jingyou-state', JSON.stringify(persistentState));
        } catch (error) {
            console.error('Failed to save state to storage:', error);
        }
    }

    // 从本地存储加载
    loadFromStorage() {
        try {
            const saved = localStorage.getItem('jingyou-state');
            if (saved) {
                const persistentState = JSON.parse(saved);
                this.state = { ...this.state, ...persistentState };
            }
        } catch (error) {
            console.error('Failed to load state from storage:', error);
        }
    }

    // 清除存储
    clearStorage() {
        try {
            localStorage.removeItem('jingyou-state');
        } catch (error) {
            console.error('Failed to clear storage:', error);
        }
    }

    // 重置状态
    reset() {
        const initialState = {
            currentView: 'home',
            loading: false,
            error: null,
            user: null,
            isLoggedIn: false,
            attractions: [],
            routes: [],
            stories: [],
            searchQuery: '',
            searchResults: [],
            searchFilters: {},
            selectedAttraction: null,
            selectedRoute: null,
            selectedStory: null,
            favorites: [],
            viewHistory: [],
            planningData: {
                budget: null,
                duration: null,
                transport: null,
                destinations: [],
                preferences: {}
            },
            sidebarOpen: false,
            modalOpen: false,
            mapVisible: false
        };
        
        this.state = initialState;
        this.clearStorage();
    }

    // 获取计算属性
    getComputed() {
        return {
            // 是否有搜索结果
            hasSearchResults: this.state.searchResults.length > 0,
            
            // 收藏数量
            favoritesCount: this.state.favorites.length,
            
            // 是否有规划数据
            hasPlanningData: Object.values(this.state.planningData).some(value => 
                value !== null && value !== undefined && 
                (Array.isArray(value) ? value.length > 0 : true)
            ),
            
            // 当前选中项
            currentSelection: this.state.selectedAttraction || this.state.selectedRoute || this.state.selectedStory,
            
            // 是否正在加载
            isLoading: this.state.loading,
            
            // 是否有错误
            hasError: this.state.error !== null
        };
    }

    // 调试方法
    debug() {
        console.group('StateManager Debug');
        console.log('Current State:', this.state);
        console.log('Listeners:', this.listeners);
        console.log('Middleware:', this.middleware);
        console.log('Computed:', this.getComputed());
        console.groupEnd();
    }
}

// 创建全局状态管理器实例
export const stateManager = new StateManager();

// 状态管理中间件
export const loggingMiddleware = (updates, oldState) => {
    console.log('State Update:', updates);
    return updates;
};

export const validationMiddleware = (updates, oldState) => {
    // 验证状态更新的有效性
    if (updates.currentView && !['home', 'attractions', 'routes', 'culture'].includes(updates.currentView)) {
        console.warn('Invalid view:', updates.currentView);
        delete updates.currentView;
    }
    
    return updates;
};
