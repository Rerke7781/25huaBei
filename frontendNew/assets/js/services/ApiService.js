// API服务
export class ApiService {
    constructor() {
        this.baseURL = window.location.origin;
        this.config = null;
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5分钟缓存
    }

    // 初始化服务
    async init() {
        try {
            this.config = await this.getConfig();
            console.log('API Service initialized with config:', this.config);
        } catch (error) {
            console.error('Failed to initialize API service:', error);
            throw error;
        }
    }

    // 获取配置信息
    // 获取后端配置和服务状态
async getConfig() {
        const cacheKey = 'config';
        const cached = this.getFromCache(cacheKey);
        if (cached) return cached;

        try {
            const response = await fetch(`${this.baseURL}/api/config`);
            if (!response.ok) {
                throw new Error(`Config request failed: ${response.status}`);
            }
            
            const config = await response.json();
            this.setCache(cacheKey, config);
            return config;
        } catch (error) {
            console.error('Failed to fetch config:', error);
            // 返回默认配置
            return {
                baidu_map_ak: '',
                baidu_map_style_id: ''
            };
        }
    }

    // AI聊天接口
    // 调用晋小遗讲解接口
async chat(message, options = {}) {
        const requestData = {
            message,
            ...options
        };

        try {
            const response = await fetch(`${this.baseURL}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Chat request failed: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            return data.reply || "未收到有效回复";
        } catch (error) {
            console.error('Chat request failed:', error);
            throw new Error(`聊天服务暂时不可用: ${error.message}`);
        }
    }

    // 搜索景点
    async searchAttractions(query, filters = {}) {
        try {
            // 动态导入数据
            const { shanxiAttractions, searchAttractions } = await import('../data/shanxi-attractions.js');
            
            if (query) {
                return searchAttractions(query);
            }
            
            // 应用过滤器
            let results = shanxiAttractions;
            
            if (filters.category && filters.category !== 'all') {
                results = results.filter(attraction => attraction.category === filters.category);
            }
            
            if (filters.difficulty) {
                results = results.filter(attraction => attraction.difficulty === filters.difficulty);
            }
            
            if (filters.priceRange) {
                const [min, max] = filters.priceRange;
                results = results.filter(attraction => 
                    attraction.ticketPrice >= min && attraction.ticketPrice <= max
                );
            }
            
            return results;
        } catch (error) {
            console.error('Failed to search attractions:', error);
            return [];
        }
    }

    // 获取景点详情
    async getAttractionById(id) {
        try {
            const { getAttractionById } = await import('../data/shanxi-attractions.js');
            return getAttractionById(id);
        } catch (error) {
            console.error('Failed to get attraction:', error);
            return null;
        }
    }

    // 搜索路线
    async searchRoutes(query, filters = {}) {
        try {
            const { culturalRoutes } = await import('../data/cultural-routes.js');
            
            let results = culturalRoutes;
            
            if (query) {
                const lowerQuery = query.toLowerCase();
                results = results.filter(route => 
                    route.name.toLowerCase().includes(lowerQuery) ||
                    route.description.toLowerCase().includes(lowerQuery) ||
                    route.highlights.some(highlight => highlight.toLowerCase().includes(lowerQuery))
                );
            }
            
            if (filters.category && filters.category !== 'all') {
                results = results.filter(route => route.category === filters.category);
            }
            
            if (filters.duration) {
                results = results.filter(route => {
                    const days = parseInt(route.duration.match(/\d+/)[0]);
                    return days <= filters.duration;
                });
            }
            
            if (filters.maxPrice) {
                results = results.filter(route => route.price <= filters.maxPrice);
            }
            
            return results;
        } catch (error) {
            console.error('Failed to search routes:', error);
            return [];
        }
    }

    // 获取路线详情
    async getRouteById(id) {
        try {
            const { getRouteById } = await import('../data/cultural-routes.js');
            return getRouteById(id);
        } catch (error) {
            console.error('Failed to get route:', error);
            return null;
        }
    }

    // 搜索文化故事
    async searchStories(query, filters = {}) {
        try {
            const { culturalStories, searchStories } = await import('../data/cultural-stories.js');
            
            if (query) {
                return searchStories(query);
            }
            
            let results = culturalStories;
            
            if (filters.category && filters.category !== 'all') {
                results = results.filter(story => story.category === filters.category);
            }
            
            return results;
        } catch (error) {
            console.error('Failed to search stories:', error);
            return [];
        }
    }

    // 获取故事详情
    async getStoryById(id) {
        try {
            const { getStoryById } = await import('../data/cultural-stories.js');
            return getStoryById(id);
        } catch (error) {
            console.error('Failed to get story:', error);
            return null;
        }
    }

    // 获取相关故事
    async getRelatedStories(attractionName) {
        try {
            const { getRelatedStories } = await import('../data/cultural-stories.js');
            return getRelatedStories(attractionName);
        } catch (error) {
            console.error('Failed to get related stories:', error);
            return [];
        }
    }

    // 火车票查询
    // 请求车票查询服务
async queryTrainTickets(params) {
        const { departureCity, arrivalCity, departureDate, passengerType = 'adult' } = params;
        
        const message = `帮我查询从${departureCity}到${arrivalCity}，日期为${departureDate}的火车票，乘客类型：${passengerType}。`;
        
        try {
            return await this.chat(message);
        } catch (error) {
            console.error('Train ticket query failed:', error);
            throw error;
        }
    }

    // 天气查询
    async queryWeather(city) {
        const message = `请查询${city}的天气情况，包括今天和未来几天的天气预报。`;
        
        try {
            return await this.chat(message);
        } catch (error) {
            console.error('Weather query failed:', error);
            throw error;
        }
    }

    // 旅游规划
    // 提交路线规划请求
async planTravel(planningData) {
        const { budget, duration, destinations, preferences } = planningData;
        
        let message = `请帮我规划一个山西文化之旅：`;
        if (budget) message += `预算${budget}元，`;
        if (duration) message += `时间${duration}天，`;
        if (destinations && destinations.length > 0) {
            message += `想去${destinations.join('、')}，`;
        }
        if (preferences.transport) message += `交通方式：${preferences.transport}，`;
        message += `请给出详细的行程安排和建议。`;
        
        try {
            return await this.chat(message);
        } catch (error) {
            console.error('Travel planning failed:', error);
            throw error;
        }
    }

    // 缓存管理
    setCache(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    getFromCache(key) {
        const cached = this.cache.get(key);
        if (!cached) return null;
        
        if (Date.now() - cached.timestamp > this.cacheTimeout) {
            this.cache.delete(key);
            return null;
        }
        
        return cached.data;
    }

    clearCache() {
        this.cache.clear();
    }

    // 请求重试机制
    async retryRequest(requestFn, maxRetries = 3, delay = 1000) {
        for (let i = 0; i < maxRetries; i++) {
            try {
                return await requestFn();
            } catch (error) {
                if (i === maxRetries - 1) throw error;
                
                console.warn(`Request failed, retrying in ${delay}ms... (${i + 1}/${maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, delay));
                delay *= 2; // 指数退避
            }
        }
    }

    // 批量请求
    async batchRequest(requests) {
        try {
            const results = await Promise.allSettled(requests);
            return results.map(result => {
                if (result.status === 'fulfilled') {
                    return { success: true, data: result.value };
                } else {
                    return { success: false, error: result.reason };
                }
            });
        } catch (error) {
            console.error('Batch request failed:', error);
            throw error;
        }
    }

    // 健康检查
    // 检查后端健康状态
async healthCheck() {
        try {
            const response = await fetch(`${this.baseURL}/api/config`);
            return response.ok;
        } catch (error) {
            console.error('Health check failed:', error);
            return false;
        }
    }

    // 错误处理
    handleError(error, context = '') {
        console.error(`API Error ${context}:`, error);
        
        // 根据错误类型返回用户友好的消息
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            return '网络连接失败，请检查网络设置';
        }
        
        if (error.message.includes('404')) {
            return '请求的资源不存在';
        }
        
        if (error.message.includes('500')) {
            return '服务器内部错误，请稍后重试';
        }
        
        return error.message || '未知错误';
    }
}

// 创建全局API服务实例
export const apiService = new ApiService();
