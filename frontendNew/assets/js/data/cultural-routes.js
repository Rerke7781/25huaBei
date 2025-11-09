// 山西文化路线数据
export const culturalRoutes = [
    {
        id: 1,
        name: "晋商文化探索之旅",
        description: "深度体验晋商文化，探访平遥古城、乔家大院、王家大院等晋商文化遗址",
        duration: "5天4夜",
        difficulty: "简单",
        price: 2999,
        category: "文化体验",
        attractions: ["平遥古城", "乔家大院", "王家大院", "晋祠"],
        highlights: [
            "晋商历史文化深度体验",
            "古建筑艺术鉴赏",
            "传统民俗文化参与",
            "晋商精神传承学习"
        ],
        itinerary: [
            {
                day: 1,
                location: "太原",
                activities: [
                    "抵达太原，入住酒店",
                    "晋祠参观，了解晋文化起源",
                    "太原古城区漫步"
                ],
                accommodation: "太原市中心酒店",
                meals: ["欢迎晚餐"]
            },
            {
                day: 2,
                location: "平遥",
                activities: [
                    "前往平遥古城",
                    "古城墙登城体验",
                    "明清街漫步购物",
                    "票号博物馆参观"
                ],
                accommodation: "平遥古城内客栈",
                meals: ["早餐", "平遥特色午餐", "古城夜宴"]
            },
            {
                day: 3,
                location: "平遥",
                activities: [
                    "县衙署参观",
                    "文庙学府体验",
                    "传统手工艺学习",
                    "古城夜景摄影"
                ],
                accommodation: "平遥古城内客栈",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 4,
                location: "祁县-灵石",
                activities: [
                    "乔家大院深度游览",
                    "晋商文化讲解",
                    "王家大院参观",
                    "民居建筑艺术鉴赏"
                ],
                accommodation: "灵石县酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 5,
                location: "太原",
                activities: [
                    "返回太原",
                    "山西博物院参观",
                    "特产购买",
                    "送站服务"
                ],
                accommodation: "无",
                meals: ["早餐", "告别午餐"]
            }
        ],
        included: [
            "4晚住宿（古城客栈+现代酒店）",
            "全程用车及司机",
            "景点门票",
            "专业导游服务",
            "特色餐饮体验",
            "旅游保险"
        ],
        excluded: [
            "往返太原交通费",
            "个人消费",
            "酒水饮料",
            "小费"
        ],
        bestSeason: "春秋两季",
        groupSize: "2-15人"
    },
    {
        id: 2,
        name: "佛教文化朝圣之旅",
        description: "朝拜五台山文殊道场，参观云冈石窟，体验悬空寺奇迹，感受佛教文化魅力",
        duration: "6天5夜",
        difficulty: "中等",
        price: 3999,
        category: "宗教文化",
        attractions: ["五台山", "云冈石窟", "悬空寺"],
        highlights: [
            "五台山朝圣体验",
            "云冈石窟艺术鉴赏",
            "悬空寺建筑奇迹",
            "佛教文化深度学习"
        ],
        itinerary: [
            {
                day: 1,
                location: "太原-五台山",
                activities: [
                    "太原接站",
                    "前往五台山",
                    "入住台怀镇",
                    "五台山概况介绍"
                ],
                accommodation: "五台山台怀镇酒店",
                meals: ["欢迎晚餐"]
            },
            {
                day: 2,
                location: "五台山",
                activities: [
                    "五爷庙祈福",
                    "显通寺参观",
                    "塔院寺朝拜",
                    "菩萨顶登高"
                ],
                accommodation: "五台山台怀镇酒店",
                meals: ["早餐", "素斋午餐", "晚餐"]
            },
            {
                day: 3,
                location: "五台山",
                activities: [
                    "黛螺顶朝台",
                    "殊像寺参拜",
                    "佛教文化讲座",
                    "禅修体验"
                ],
                accommodation: "五台山台怀镇酒店",
                meals: ["早餐", "素斋午餐", "晚餐"]
            },
            {
                day: 4,
                location: "五台山-大同",
                activities: [
                    "前往大同",
                    "云冈石窟参观",
                    "石窟艺术讲解",
                    "大同古城游览"
                ],
                accommodation: "大同市区酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 5,
                location: "大同-浑源",
                activities: [
                    "悬空寺参观",
                    "建筑奇迹体验",
                    "恒山风光",
                    "返回大同"
                ],
                accommodation: "大同市区酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 6,
                location: "大同-太原",
                activities: [
                    "返回太原",
                    "华严寺参观",
                    "特产购买",
                    "送站服务"
                ],
                accommodation: "无",
                meals: ["早餐", "告别午餐"]
            }
        ],
        included: [
            "5晚住宿",
            "全程用车及司机",
            "景点门票",
            "专业导游服务",
            "素斋体验",
            "旅游保险"
        ],
        excluded: [
            "往返交通费",
            "个人消费",
            "香火钱",
            "小费"
        ],
        bestSeason: "夏秋两季",
        groupSize: "2-12人"
    },
    {
        id: 3,
        name: "山西古建筑艺术之旅",
        description: "专业建筑艺术鉴赏路线，深度解读山西古建筑的历史价值和艺术成就",
        duration: "7天6夜",
        difficulty: "中等",
        price: 4999,
        category: "建筑艺术",
        attractions: ["晋祠", "平遥古城", "云冈石窟", "悬空寺", "乔家大院", "王家大院"],
        highlights: [
            "古建筑艺术专业解读",
            "建筑工艺技术学习",
            "历史文化深度体验",
            "摄影创作指导"
        ],
        itinerary: [
            {
                day: 1,
                location: "太原",
                activities: [
                    "抵达太原",
                    "晋祠古建筑群参观",
                    "宋代建筑艺术讲解",
                    "建筑摄影技巧培训"
                ],
                accommodation: "太原市区酒店",
                meals: ["欢迎晚餐"]
            },
            {
                day: 2,
                location: "太原-平遥",
                activities: [
                    "前往平遥",
                    "古城建筑格局解读",
                    "明清建筑特色分析",
                    "古城墙防御体系"
                ],
                accommodation: "平遥古城客栈",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 3,
                location: "平遥-祁县-灵石",
                activities: [
                    "乔家大院建筑艺术",
                    "晋商宅院特色",
                    "王家大院规模鉴赏",
                    "民居建筑对比分析"
                ],
                accommodation: "灵石县酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 4,
                location: "灵石-大同",
                activities: [
                    "前往大同",
                    "云冈石窟建筑布局",
                    "石窟开凿技术",
                    "佛教建筑特色"
                ],
                accommodation: "大同市区酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 5,
                location: "大同-浑源",
                activities: [
                    "悬空寺建筑奇迹",
                    "古代建筑力学原理",
                    "木结构工艺技术",
                    "建筑保护技术"
                ],
                accommodation: "大同市区酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 6,
                location: "大同",
                activities: [
                    "华严寺辽金建筑",
                    "善化寺建筑群",
                    "古建筑修复技术",
                    "建筑摄影实践"
                ],
                accommodation: "大同市区酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 7,
                location: "大同-太原",
                activities: [
                    "返回太原",
                    "山西古建筑总结",
                    "作品分享交流",
                    "送站服务"
                ],
                accommodation: "无",
                meals: ["早餐", "告别午餐"]
            }
        ],
        included: [
            "6晚住宿",
            "全程用车及司机",
            "景点门票",
            "建筑专家导游",
            "专业摄影指导",
            "旅游保险"
        ],
        excluded: [
            "往返交通费",
            "个人消费",
            "摄影器材",
            "小费"
        ],
        bestSeason: "春秋两季",
        groupSize: "2-10人"
    },
    {
        id: 4,
        name: "山西自然文化融合之旅",
        description: "结合自然景观与人文景观，体验山西的自然之美与文化底蕴",
        duration: "8天7夜",
        difficulty: "中等",
        price: 5999,
        category: "自然文化",
        attractions: ["五台山", "壶口瀑布", "平遥古城", "云冈石窟"],
        highlights: [
            "自然景观摄影",
            "文化遗产体验",
            "黄河文化感受",
            "佛教文化学习"
        ],
        itinerary: [
            {
                day: 1,
                location: "太原-五台山",
                activities: [
                    "太原接站",
                    "前往五台山",
                    "自然风光欣赏",
                    "入住台怀镇"
                ],
                accommodation: "五台山酒店",
                meals: ["晚餐"]
            },
            {
                day: 2,
                location: "五台山",
                activities: [
                    "东台顶日出",
                    "佛教寺庙群参观",
                    "高山草甸徒步",
                    "佛教文化体验"
                ],
                accommodation: "五台山酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 3,
                location: "五台山-大同",
                activities: [
                    "前往大同",
                    "云冈石窟参观",
                    "石窟艺术鉴赏",
                    "大同古城夜景"
                ],
                accommodation: "大同市区酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 4,
                location: "大同-浑源",
                activities: [
                    "悬空寺参观",
                    "恒山自然风光",
                    "山岳文化体验",
                    "返回大同"
                ],
                accommodation: "大同市区酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 5,
                location: "大同-临汾",
                activities: [
                    "前往临汾",
                    "沿途风光欣赏",
                    "临汾市区游览",
                    "准备壶口之行"
                ],
                accommodation: "临汾市区酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 6,
                location: "临汾-壶口",
                activities: [
                    "壶口瀑布观赏",
                    "黄河文化体验",
                    "瀑布摄影创作",
                    "黄河民俗了解"
                ],
                accommodation: "壶口附近酒店",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 7,
                location: "壶口-平遥",
                activities: [
                    "前往平遥",
                    "古城文化体验",
                    "晋商历史学习",
                    "古城夜生活"
                ],
                accommodation: "平遥古城客栈",
                meals: ["早餐", "午餐", "晚餐"]
            },
            {
                day: 8,
                location: "平遥-太原",
                activities: [
                    "返回太原",
                    "行程总结分享",
                    "特产购买",
                    "送站服务"
                ],
                accommodation: "无",
                meals: ["早餐", "告别午餐"]
            }
        ],
        included: [
            "7晚住宿",
            "全程用车及司机",
            "景点门票",
            "专业导游服务",
            "摄影指导",
            "旅游保险"
        ],
        excluded: [
            "往返交通费",
            "个人消费",
            "酒水饮料",
            "小费"
        ],
        bestSeason: "春夏秋三季",
        groupSize: "2-15人"
    }
];

// 路线分类
export const routeCategories = [
    { id: 'all', name: '全部路线', icon: 'fas fa-th' },
    { id: '文化体验', name: '文化体验', icon: 'fas fa-university' },
    { id: '宗教文化', name: '宗教文化', icon: 'fas fa-temple-buddhist' },
    { id: '建筑艺术', name: '建筑艺术', icon: 'fas fa-building' },
    { id: '自然文化', name: '自然文化', icon: 'fas fa-mountain' }
];

// 获取路线数据的工具函数
export function getRouteById(id) {
    return culturalRoutes.find(route => route.id === id);
}

export function getRoutesByCategory(category) {
    if (category === 'all') return culturalRoutes;
    return culturalRoutes.filter(route => route.category === category);
}

export function getRoutesByDuration(maxDays) {
    return culturalRoutes.filter(route => {
        const days = parseInt(route.duration.match(/\d+/)[0]);
        return days <= maxDays;
    });
}

export function getRoutesByPrice(maxPrice) {
    return culturalRoutes.filter(route => route.price <= maxPrice);
}
