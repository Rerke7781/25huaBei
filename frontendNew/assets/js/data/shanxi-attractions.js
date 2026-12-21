// 山西文化景点数据
export const shanxiAttractions = [
    {
        id: 1,
        name: "平遥古城",
        category: "古城古镇",
        description: "保存完整的明清古城，世界文化遗产，晋商文化发源地",
        location: "山西省晋中市平遥县",
        coordinates: { lng: 112.1786, lat: 37.1951 },
        images: ["pingyao1.jpg", "pingyao2.jpg"],
        tags: ["世界遗产", "古建筑", "晋商文化"],
        ticketPrice: 125,
        openTime: "08:00-18:00",
        visitDuration: "1-2天",
        difficulty: "简单",
        culturalValue: "晋商文化发源地，明清建筑博物馆",
        bestSeason: "春秋两季",
        transportation: {
            train: "平遥古城站",
            bus: "平遥汽车站",
            driving: "大西高速平遥出口"
        },
        highlights: [
            "明清街道格局完整保存",
            "中国四大古城之一",
            "晋商票号发源地",
            "古城墙保存完好"
        ]
    },
    {
        id: 2,
        name: "云冈石窟",
        category: "石窟艺术",
        description: "中国四大石窟之一，北魏皇室开凿的佛教石窟群",
        location: "山西省大同市云冈区",
        coordinates: { lng: 113.1343, lat: 40.1123 },
        images: ["yungang1.jpg", "yungang2.jpg"],
        tags: ["世界遗产", "佛教艺术", "石窟文化"],
        ticketPrice: 120,
        openTime: "08:30-17:30",
        visitDuration: "半天",
        difficulty: "简单",
        culturalValue: "北魏佛教艺术巅峰之作，中西文化交融典范",
        bestSeason: "四季皆宜",
        transportation: {
            train: "大同站",
            bus: "云冈石窟专线",
            driving: "京大高速云冈出口"
        },
        highlights: [
            "第20窟露天大佛",
            "精美的佛教雕刻艺术",
            "中西文化交融的见证",
            "北魏皇室佛教信仰体现"
        ]
    },
    {
        id: 3,
        name: "悬空寺",
        category: "古建筑",
        description: "建在悬崖峭壁上的千年古寺，中国古代建筑奇迹",
        location: "山西省大同市浑源县",
        coordinates: { lng: 113.7178, lat: 39.6656 },
        images: ["xuankong1.jpg", "xuankong2.jpg"],
        tags: ["古建筑", "佛教寺庙", "建筑奇迹"],
        ticketPrice: 130,
        openTime: "08:00-18:00",
        visitDuration: "2-3小时",
        difficulty: "中等",
        culturalValue: "中国古代建筑工艺的杰出代表，三教合一文化体现",
        bestSeason: "春夏秋三季",
        transportation: {
            train: "大同站转汽车",
            bus: "浑源县汽车站",
            driving: "二广高速浑源出口"
        },
        highlights: [
            "悬崖上的建筑奇迹",
            "三教合一的文化特色",
            "精巧的木结构工艺",
            "千年不倒的建筑智慧"
        ]
    },
    {
        id: 4,
        name: "五台山",
        category: "佛教名山",
        description: "中国四大佛教名山之首，文殊菩萨道场",
        location: "山西省忻州市五台县",
        coordinates: { lng: 113.5669, lat: 39.0150 },
        images: ["wutai1.jpg", "wutai2.jpg"],
        tags: ["佛教圣地", "世界遗产", "文殊道场"],
        ticketPrice: 135,
        openTime: "06:00-18:00",
        visitDuration: "2-3天",
        difficulty: "中等",
        culturalValue: "中国佛教文化中心，文殊智慧信仰核心",
        bestSeason: "夏秋两季",
        transportation: {
            train: "五台山站",
            bus: "五台山汽车站",
            driving: "五保高速五台山出口"
        },
        highlights: [
            "五座台顶朝拜",
            "古寺庙群落",
            "文殊菩萨道场",
            "佛教文化体验"
        ]
    },
    {
        id: 5,
        name: "壶口瀑布",
        category: "自然景观",
        description: "黄河中游的壮观瀑布，中华民族的象征",
        location: "山西省临汾市吉县",
        coordinates: { lng: 110.4833, lat: 36.0833 },
        images: ["hukou1.jpg", "hukou2.jpg"],
        tags: ["自然奇观", "黄河文化", "民族象征"],
        ticketPrice: 90,
        openTime: "06:00-19:30",
        visitDuration: "半天",
        difficulty: "简单",
        culturalValue: "黄河文化的重要载体，中华民族精神象征",
        bestSeason: "春秋两季",
        transportation: {
            train: "临汾站转汽车",
            bus: "吉县汽车站",
            driving: "青兰高速吉县出口"
        },
        highlights: [
            "黄河奔腾壮观景象",
            "彩虹飞瀑奇观",
            "黄河文化体验",
            "摄影绝佳地点"
        ]
    },
    {
        id: 6,
        name: "乔家大院",
        category: "民居建筑",
        description: "清代晋商大院的典型代表，建筑艺术瑰宝",
        location: "山西省晋中市祁县",
        coordinates: { lng: 112.1311, lat: 37.4064 },
        images: ["qiaojia1.jpg", "qiaojia2.jpg"],
        tags: ["晋商文化", "民居建筑", "建筑艺术"],
        ticketPrice: 72,
        openTime: "08:00-18:00",
        visitDuration: "2-3小时",
        difficulty: "简单",
        culturalValue: "晋商文化的物质载体，北方民居建筑典范",
        bestSeason: "四季皆宜",
        transportation: {
            train: "祁县站",
            bus: "祁县汽车站",
            driving: "大运高速祁县出口"
        },
        highlights: [
            "精美的砖雕艺术",
            "晋商文化展示",
            "四合院建筑群",
            "传统民俗体验"
        ]
    },
    {
        id: 7,
        name: "王家大院",
        category: "民居建筑",
        description: "中国民居建筑的艺术宝库，有'民间故宫'之称",
        location: "山西省晋中市灵石县",
        coordinates: { lng: 111.8167, lat: 37.0167 },
        images: ["wangjia1.jpg", "wangjia2.jpg"],
        tags: ["晋商文化", "民居建筑", "艺术宝库"],
        ticketPrice: 55,
        openTime: "08:00-18:30",
        visitDuration: "2-3小时",
        difficulty: "简单",
        culturalValue: "晋商文化巅峰之作，中国民居建筑典范",
        bestSeason: "四季皆宜",
        transportation: {
            train: "灵石站",
            bus: "灵石汽车站",
            driving: "大运高速灵石出口"
        },
        highlights: [
            "规模宏大的建筑群",
            "精美的木雕石雕",
            "晋商家族文化",
            "建筑艺术博物馆"
        ]
    },
    {
        id: 8,
        name: "晋祠",
        category: "古建筑群",
        description: "中国现存最早的皇家园林，晋文化发源地",
        location: "山西省太原市晋源区",
        coordinates: { lng: 112.4356, lat: 37.7089 },
        images: ["jinci1.jpg", "jinci2.jpg"],
        tags: ["皇家园林", "晋文化", "古建筑"],
        ticketPrice: 80,
        openTime: "08:00-18:00",
        visitDuration: "2-3小时",
        difficulty: "简单",
        culturalValue: "晋文化发源地，中国古代建筑艺术宝库",
        bestSeason: "四季皆宜",
        transportation: {
            train: "太原站",
            bus: "晋祠公园站",
            driving: "太原绕城高速晋祠出口"
        },
        highlights: [
            "圣母殿宋代建筑",
            "难老泉清泉",
            "周柏唐槐古树",
            "晋文化历史展示"
        ]
    }
];

// 景点分类
export const attractionCategories = [
    { id: 'all', name: '全部', icon: 'fas fa-th' },
    { id: '古城古镇', name: '古城古镇', icon: 'fas fa-city' },
    { id: '石窟艺术', name: '石窟艺术', icon: 'fas fa-mountain' },
    { id: '古建筑', name: '古建筑', icon: 'fas fa-building' },
    { id: '佛教名山', name: '佛教名山', icon: 'fas fa-temple-buddhist' },
    { id: '自然景观', name: '自然景观', icon: 'fas fa-water' },
    { id: '民居建筑', name: '民居建筑', icon: 'fas fa-home' },
    { id: '古建筑群', name: '古建筑群', icon: 'fas fa-monument' }
];

// 获取景点数据的工具函数
export function getAttractionById(id) {
    return shanxiAttractions.find(attraction => attraction.id === id);
}

export function getAttractionsByCategory(category) {
    if (category === 'all') return shanxiAttractions;
    return shanxiAttractions.filter(attraction => attraction.category === category);
}

export function searchAttractions(query) {
    const lowerQuery = query.toLowerCase();
    return shanxiAttractions.filter(attraction => 
        attraction.name.toLowerCase().includes(lowerQuery) ||
        attraction.description.toLowerCase().includes(lowerQuery) ||
        attraction.location.toLowerCase().includes(lowerQuery) ||
        attraction.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
}
