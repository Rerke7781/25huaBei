// ==================== 旅游数据 ====================
const travelData = {
    destinations: [
        {
            id: 1,
            title: "花果山",
            description: "孙悟空的老家，山清水秀，桃林满山。这里有最甜美的蟠桃，还有悟空当年练功的瀑布。",
            image: "🏔️",
            imageUrl: "images/huaguoshan.jpg",
            tags: ["神话圣地", "自然风光", "文化古迹"],
            location: "江苏省连云港市",
            duration: "1-2天",
            difficulty: "简单",
            price: "¥299起",
            coordinates: { lng: 119.178821, lat: 34.601684 },
            address: "江苏省连云港市海州区花果山风景区"
        },
        {
            id: 2,
            title: "火焰山",
            description: "西游记中著名的火焰山，红沙漫天，热浪滚滚。体验孙悟空借芭蕉扇的经典场景。",
            image: "🔥",
            imageUrl: "images/huoyanshan.jpg",
            tags: ["经典场景", "沙漠风光", "文化体验"],
            location: "新疆吐鲁番",
            duration: "2-3天",
            difficulty: "中等",
            price: "¥599起",
            coordinates: { lng: 89.184078, lat: 42.947613 },
            address: "新疆维吾尔自治区吐鲁番市高昌区火焰山景区"
        },
        {
            id: 3,
            title: "灵山雷音寺",
            description: "西天取经的终点，如来佛祖的居所。感受佛教文化的庄严与神秘。",
            image: "🏛️",
            imageUrl: "images/leiyinsi.jpg",
            tags: ["佛教圣地", "文化古迹", "心灵之旅"],
            location: "印度那烂陀",
            duration: "3-5天",
            difficulty: "困难",
            price: "¥1299起",
            coordinates: { lng: 85.3240, lat: 25.3176 },
            address: "印度比哈尔邦灵山雷音寺"
        },
        {
            id: 4,
            title: "水帘洞",
            description: "孙悟空发现的美猴王洞府，瀑布如帘，洞内别有洞天。",
            image: "💧",
            imageUrl: "images/shuiliandong.jpg",
            tags: ["神话传说", "自然奇观", "探险体验"],
            location: "贵州省黄果树",
            duration: "1天",
            difficulty: "简单",
            price: "¥199起",
            coordinates: { lng: 105.666667, lat: 25.966667 },
            address: "贵州省安顺市镇宁布依族苗族自治县黄果树瀑布景区"
        },
        {
            id: 5,
            title: "五指山",
            description: "如来佛祖镇压孙悟空的地方，五座山峰如手指般耸立。",
            image: "✋",
            imageUrl: "images/wuzhishan.jpg",
            tags: ["神话圣地", "自然奇观", "历史遗迹"],
            location: "海南省五指山市",
            duration: "2天",
            difficulty: "中等",
            price: "¥399起",
            coordinates: { lng: 109.516662, lat: 18.776871 },
            address: "海南省五指山市五指山风景区"
        },
        {
            id: 6,
            title: "流沙河",
            description: "沙僧的故乡，流沙滚滚，考验取经人的意志。",
            image: "🏜️",
            imageUrl: "images/liushahe.jpg",
            tags: ["沙漠风光", "挑战体验", "团队合作"],
            location: "甘肃省敦煌",
            duration: "2-3天",
            difficulty: "困难",
            price: "¥799起",
            coordinates: { lng: 94.661789, lat: 40.141119 },
            address: "甘肃省敦煌市流沙河景区"
        }
    ],
    
    tours: [
        {
            id: 1,
            title: "西天取经经典路线",
            description: "跟随孙悟空、猪八戒、沙僧的脚步，重走西天取经的经典路线。从花果山出发，经过火焰山、流沙河，最终到达灵山雷音寺。",
            duration: "15天",
            difficulty: "困难",
            price: "¥8999",
            highlights: ["花果山探秘", "火焰山挑战", "流沙河渡河", "雷音寺朝圣"],
            itinerary: [
                "第1-2天：花果山 - 探访孙悟空的老家",
                "第3-4天：火焰山 - 体验借芭蕉扇的经典场景",
                "第5-6天：流沙河 - 挑战沙漠穿越",
                "第7-15天：灵山雷音寺 - 完成取经之旅"
            ]
        },
        {
            id: 2,
            title: "神话名山探秘",
            description: "深度探索西游记中的神话名山，感受千年传说的魅力。",
            duration: "8天",
            difficulty: "中等",
            price: "¥4999",
            highlights: ["五指山攀登", "水帘洞探险", "花果山寻宝"],
            itinerary: [
                "第1-2天：五指山 - 攀登如来五指",
                "第3-4天：水帘洞 - 探索美猴王洞府",
                "第5-8天：花果山 - 寻找传说中的蟠桃"
            ]
        },
        {
            id: 3,
            title: "佛教圣地朝圣",
            description: "专为佛教信徒设计的朝圣路线，深度体验佛教文化。",
            duration: "10天",
            difficulty: "中等",
            price: "¥6999",
            highlights: ["雷音寺朝拜", "佛教文化体验", "心灵净化之旅"],
            itinerary: [
                "第1-3天：雷音寺 - 朝拜如来佛祖",
                "第4-6天：佛教文化体验 - 学习佛法",
                "第7-10天：心灵净化 - 禅修体验"
            ]
        }
    ],
    
    culture: [
        {
            id: 1,
            title: "孙悟空的身世之谜",
            content: "孙悟空是从石头里蹦出来的石猴，拥有七十二变和筋斗云的神通。他大闹天宫，被如来佛祖压在五指山下五百年，后来跟随唐僧西天取经。",
            image: "🐒",
            imageUrl: "images/sunwukong.jpg",
            category: "人物传说",
            detailedContent: `
                <div class="story-detail">
                    <h3>🐒 石猴出世</h3>
                    <p>在花果山顶，有一块仙石，高三丈六尺五寸，围圆二丈四尺。这块石头受天地灵气，日月精华，孕育了一个石卵。一日，石卵迸裂，产一石卵，似圆球样大。因见风，化作一个石猴，五官俱备，四肢皆全。</p>
                    
                    <h3>🏔️ 水帘洞称王</h3>
                    <p>石猴发现水帘洞后，被众猴推举为美猴王。他在洞中享乐三百余年，忽然想到生死问题，决定外出学艺。他漂洋过海，来到西牛贺洲，拜菩提祖师为师，学得七十二变和筋斗云。</p>
                    
                    <h3>⚔️ 大闹天宫</h3>
                    <p>学成归来的孙悟空，先是强取金箍棒，后因不满天庭的轻视，大闹天宫。他打败了十万天兵天将，连玉皇大帝都拿他没办法。最终如来佛祖出手，将他压在五行山下。</p>
                    
                    <h3>🙏 皈依佛门</h3>
                    <p>五百年后，观音菩萨点化孙悟空，让他保护唐僧西天取经。孙悟空从此改邪归正，成为取经路上的重要保护者，最终修成正果，被封为斗战胜佛。</p>
                </div>
            `
        },
        {
            id: 2,
            title: "猪八戒的前世今生",
            content: "猪八戒本是天蓬元帅，因调戏嫦娥被贬下凡间，错投猪胎。他贪吃好色，但心地善良，是取经路上的开心果。",
            image: "🐷",
            imageUrl: "images/zhubajie.jpg",
            category: "人物传说",
            detailedContent: `
                <div class="story-detail">
                    <h3>🌙 天蓬元帅</h3>
                    <p>猪八戒本是天庭的天蓬元帅，掌管天河八万水军，地位显赫。他生得高大威猛，武艺高强，深受玉皇大帝的信任。</p>
                    
                    <h3>💔 调戏嫦娥</h3>
                    <p>在一次蟠桃宴会上，天蓬元帅酒后失态，调戏了嫦娥仙子。玉皇大帝大怒，将他贬下凡间。在投胎时，他错投了猪胎，变成了猪的模样。</p>
                    
                    <h3>🏠 高老庄生活</h3>
                    <p>投胎后的猪八戒在高老庄生活，虽然外貌丑陋，但力大无穷，帮助高家干了很多农活。后来与高小姐成亲，过上了平凡的生活。</p>
                    
                    <h3>🛤️ 取经之路</h3>
                    <p>观音菩萨点化猪八戒，让他跟随唐僧西天取经。虽然一路上他贪吃好色，经常闹出笑话，但他心地善良，关键时刻总能挺身而出，保护师父。</p>
                </div>
            `
        },
        {
            id: 3,
            title: "沙僧的流沙河传说",
            content: "沙僧本是卷帘大将，因打碎琉璃盏被贬流沙河。他每七天要受万箭穿心之苦，直到遇到唐僧才得以解脱。",
            image: "👨‍🦲",
            imageUrl: "images/shaseng.jpg",
            category: "人物传说",
            detailedContent: `
                <div class="story-detail">
                    <h3>👑 卷帘大将</h3>
                    <p>沙僧本是天庭的卷帘大将，负责为玉皇大帝卷帘子，地位虽然不高，但也是天庭的正式官员。他性格忠厚老实，做事认真负责。</p>
                    
                    <h3>💔 打碎琉璃盏</h3>
                    <p>在一次蟠桃宴会上，沙僧不小心打碎了玉皇大帝心爱的琉璃盏。玉皇大帝大怒，将他贬下凡间，并让他每七天受万箭穿心之苦。</p>
                    
                    <h3>🌊 流沙河受苦</h3>
                    <p>沙僧被贬到流沙河，变成了一个妖怪。他每七天要受万箭穿心之苦，痛苦不堪。为了缓解痛苦，他开始吃人，成为了流沙河的恶霸。</p>
                    
                    <h3>🙏 皈依佛门</h3>
                    <p>观音菩萨点化沙僧，让他等待取经人。当唐僧师徒来到流沙河时，沙僧皈依佛门，成为取经路上的重要一员。他任劳任怨，是团队中最可靠的人。</p>
                </div>
            `
        },
        {
            id: 4,
            title: "如来佛祖的五指山",
            content: "如来佛祖用五指化作五行山，将孙悟空压在山下五百年。这座山后来被称为五指山，成为海南的著名景点。",
            image: "✋",
            imageUrl: "images/wuzhishan.jpg",
            category: "神话传说",
            detailedContent: `
                <div class="story-detail">
                    <h3>🤚 五指化山</h3>
                    <p>当孙悟空大闹天宫，连玉皇大帝都拿他没办法时，如来佛祖出手了。他伸出右手，五指化作金、木、水、火、土五座大山，将孙悟空压在山下。</p>
                    
                    <h3>⏰ 五百年镇压</h3>
                    <p>孙悟空被压在五行山下五百年，只能露出头和手。他每天只能吃铁丸、喝铜汁，受尽了折磨。这五百年让他反思自己的过错，逐渐明白了佛法的道理。</p>
                    
                    <h3>🏔️ 五指山传说</h3>
                    <p>这座山后来被称为五指山，位于海南岛中部。山势雄伟，五峰并立，形如五指。当地人说，这是如来佛祖的五指所化，用来镇压孙悟空的。</p>
                    
                    <h3>🙏 观音点化</h3>
                    <p>五百年后，观音菩萨来到五指山，点化孙悟空。她告诉孙悟空，只要保护唐僧西天取经，就能修成正果。孙悟空从此改邪归正，成为取经路上的重要保护者。</p>
                </div>
            `
        },
        {
            id: 5,
            title: "观音菩萨的救苦救难",
            content: "观音菩萨是取经路上的重要角色，她多次出手相助，帮助师徒四人度过难关。她的慈悲心肠感动了无数人。",
            image: "🙏",
            imageUrl: "images/guanyinpusa.jpg",
            category: "佛教文化",
            detailedContent: `
                <div class="story-detail">
                    <h3>🙏 慈悲为怀</h3>
                    <p>观音菩萨是佛教中慈悲的化身，她大慈大悲，救苦救难。在取经路上，她多次出手相助，帮助师徒四人度过难关。</p>
                    
                    <h3>🛡️ 保护取经人</h3>
                    <p>观音菩萨暗中保护唐僧师徒，每当他们遇到危险时，她都会及时出现。她不仅保护他们的生命安全，还帮助他们解决各种困难。</p>
                    
                    <h3>🎭 化身相助</h3>
                    <p>观音菩萨经常化身成各种形象来帮助取经人。有时是老婆婆，有时是渔夫，有时是商人。她通过这些化身，给取经人提供帮助和指导。</p>
                    
                    <h3>💫 佛法无边</h3>
                    <p>观音菩萨的法力无边，她能够预知未来，洞察人心。她不仅帮助取经人，还帮助其他受苦受难的人，体现了佛教的慈悲精神。</p>
                </div>
            `
        },
        {
            id: 6,
            title: "唐僧的取经使命",
            content: "唐僧是如来佛祖的二弟子金蝉子转世，肩负着西天取经的重任。他慈悲为怀，但有时过于迂腐，需要徒弟们的保护。",
            image: "👨‍🦲",
            imageUrl: "images/xitianqujing.jpg",
            category: "佛教文化",
            detailedContent: `
                <div class="story-detail">
                    <h3>🦋 金蝉子转世</h3>
                    <p>唐僧本是如来佛祖的二弟子金蝉子，因为不专心听讲佛法，被贬下凡间。他转世为唐僧，肩负着西天取经的重任。</p>
                    
                    <h3>📖 取经使命</h3>
                    <p>唐僧的使命是到西天雷音寺取回真经，普度众生。这是一项艰巨的任务，需要经历九九八十一难，才能修成正果。</p>
                    
                    <h3>🙏 慈悲为怀</h3>
                    <p>唐僧慈悲为怀，不忍杀生，即使是妖怪也不愿意伤害。他经常因为过于善良而被妖怪欺骗，需要徒弟们的保护。</p>
                    
                    <h3>🏆 修成正果</h3>
                    <p>经过十四年的艰苦跋涉，唐僧终于到达西天雷音寺，取回真经。他修成正果，被封为旃檀功德佛，实现了自己的使命。</p>
                </div>
            `
        }
    ]
};

// ==================== 页面初始化 ====================
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    setupSearchFunctionality();
});

function initializeApp() {
    // 初始化应用
    console.log('悟空神途应用已初始化');
}

function setupEventListeners() {
    // 导航切换
    document.querySelectorAll('.main-nav li[data-view]').forEach(item => {
        item.addEventListener('click', function() {
            const view = this.getAttribute('data-view');
            switchView(view);
            
            // 更新导航状态
            document.querySelectorAll('.main-nav li').forEach(li => {
                li.removeAttribute('data-active');
            });
            this.setAttribute('data-active', 'true');
        });
    });
    
    // 关闭详情面板
    document.getElementById('close-details-btn').addEventListener('click', function() {
        document.getElementById('details-panel').classList.remove('active');
    });
    
    // 关闭地图
    document.getElementById('close-map-btn').addEventListener('click', function() {
        closeMap();
    });
    
}

// ==================== 视图切换 ====================
function switchView(viewName) {
    // 隐藏所有面板
    document.querySelectorAll('.view-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    
    // 显示目标面板
    document.getElementById(`view-${viewName}`).classList.add('active');
    
    // 根据视图加载相应内容
    switch(viewName) {
        case 'home':
            // 首页不需要额外加载
            break;
        case 'destinations':
            loadDestinations();
            break;
        case 'tours':
            loadTours();
            break;
        case 'culture':
            loadCulture();
            break;
    }
}

// ==================== 景点加载 ====================
function loadDestinations() {
    const grid = document.getElementById('destinations-grid');
    grid.innerHTML = '';
    
    travelData.destinations.forEach(destination => {
        const card = createDestinationCard(destination);
        grid.appendChild(card);
    });
}

function createDestinationCard(destination) {
    const card = document.createElement('div');
    card.className = 'destination-card';
    card.innerHTML = `
        <div class="destination-image">
            <img src="${destination.imageUrl || 'https://via.placeholder.com/400x300/2c1810/ffd700?text=' + encodeURIComponent(destination.title)}" 
                 alt="${destination.title}" 
                 loading="lazy"
                 onerror="this.src='https://via.placeholder.com/400x300/2c1810/ffd700?text=' + encodeURIComponent('${destination.title}')"
                 style="width: 100%; height: 100%; object-fit: cover;">
        </div>
        <div class="destination-content">
            <h3 class="destination-title">${destination.title}</h3>
            <p class="destination-description">${destination.description}</p>
            <div class="destination-tags">
                ${destination.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
            <div class="destination-actions">
                <button class="btn btn-primary" onclick="showDestinationDetails(${destination.id})">
                    <i class="fas fa-eye"></i> 查看详情
                </button>
                <button class="btn btn-secondary" onclick="bookDestination(${destination.id})">
                    <i class="fas fa-calendar-plus"></i> 立即预订
                </button>
            </div>
        </div>
    `;
    return card;
}

// ==================== 路线加载 ====================
function loadTours() {
    const content = document.getElementById('tours-content');
    content.innerHTML = '';
    
    travelData.tours.forEach(tour => {
        const tourElement = createTourElement(tour);
        content.appendChild(tourElement);
    });
}

function createTourElement(tour) {
    const element = document.createElement('div');
    element.className = 'tour-item';
    element.innerHTML = `
        <h3 class="tour-title">${tour.title}</h3>
        <p class="tour-description">${tour.description}</p>
        <div class="tour-details">
            <div class="detail-item">
                <i class="fas fa-clock"></i>
                <span>行程：${tour.duration}</span>
            </div>
            <div class="detail-item">
                <i class="fas fa-chart-line"></i>
                <span>难度：${tour.difficulty}</span>
            </div>
            <div class="detail-item">
                <i class="fas fa-tag"></i>
                <span>价格：${tour.price}</span>
            </div>
            </div>
        <div class="tour-highlights">
            <h4>行程亮点：</h4>
            <ul>
                ${tour.highlights.map(highlight => `<li>${highlight}</li>`).join('')}
            </ul>
        </div>
        <div class="tour-itinerary">
            <h4>详细行程：</h4>
            <ul>
                ${tour.itinerary.map(day => `<li>${day}</li>`).join('')}
            </ul>
        </div>
            <button class="btn btn-primary" onclick="bookTour(${tour.id})">
            <i class="fas fa-rocket"></i> 预订此路线
            </button>
    `;
    return element;
}

// ==================== 文化内容加载 ====================
function loadCulture() {
    const content = document.getElementById('culture-content');
    content.innerHTML = '';
    
    travelData.culture.forEach(item => {
        const cultureElement = createCultureElement(item);
        content.appendChild(cultureElement);
    });
}

function createCultureElement(item) {
    const element = document.createElement('div');
    element.className = 'culture-item';
    element.innerHTML = `
        <div class="culture-thumb">
            <img src="${item.imageUrl || 'https://via.placeholder.com/200x150/2c1810/ffd700?text=' + encodeURIComponent(item.title)}" 
                 alt="${item.title}" 
                 style="width: 100%; height: 100%; object-fit: cover;"
                 onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div style="font-size: 2rem; display: none; align-items: center; justify-content: center; height: 100%;">${item.image}</div>
            </div>
        <div class="culture-content">
            <h3>${item.title}</h3>
            <span class="culture-category">${item.category}</span>
            <p>${item.content}</p>
            <button class="btn btn-primary" onclick="showCultureDetails(${item.id})">
                <i class="fas fa-book-open"></i> 查看详细故事
            </button>
        </div>
    `;
    return element;
}

// ==================== 神话传说详情 ====================
function showCultureDetails(cultureId) {
    const culture = travelData.culture.find(c => c.id === cultureId);
    if (!culture) return;
    
    const detailsContent = document.getElementById('details-content');
    detailsContent.innerHTML = `
        <div style="text-align: center; margin-bottom: 2rem;">
            <div style="margin-bottom: 1rem;">
                <img src="${culture.imageUrl || 'https://via.placeholder.com/600x400/2c1810/ffd700?text=' + encodeURIComponent(culture.title)}" 
                     alt="${culture.title}" 
                     style="width: 100%; max-width: 500px; height: 300px; object-fit: cover; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.3);${culture.imageUrl && culture.imageUrl.includes('guanyinpusa.jpg') ? ' object-position: center 30%;' : ''}${culture.imageUrl && culture.imageUrl.includes('shaseng.jpg') ? ' object-position: center 25%;' : ''}"
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div style="font-size: 4rem; display: none; align-items: center; justify-content: center; height: 300px; background: linear-gradient(135deg, #2c1810, #1a0f0a); border-radius: 10px;">${culture.image}</div>
            </div>
            <h2 style="color: #ffd700; margin-bottom: 0.5rem;">${culture.title}</h2>
            <p style="color: #b8b8b8;">${culture.category}</p>
        </div>
        
        <div class="details-section">
            <h3>故事简介</h3>
            <p>${culture.content}</p>
        </div>
        
        <div class="details-section">
            <h3>详细故事</h3>
            ${culture.detailedContent}
        </div>
        
        <div class="details-actions">
            <button class="btn btn-secondary" onclick="shareCultureStory(${culture.id})">
                <i class="fas fa-share"></i> 分享故事
            </button>
            <button class="btn btn-secondary" onclick="bookmarkCultureStory(${culture.id})">
                <i class="fas fa-bookmark"></i> 收藏故事
            </button>
        </div>
    `;
    
    // 显示详情面板
    document.getElementById('details-panel').classList.add('active');
}

// 分享神话故事
function shareCultureStory(cultureId) {
    const culture = travelData.culture.find(c => c.id === cultureId);
    if (culture) {
        alert(`分享成功！\n故事：${culture.title}\n分类：${culture.category}`);
    }
}

// 收藏神话故事
function bookmarkCultureStory(cultureId) {
    const culture = travelData.culture.find(c => c.id === cultureId);
    if (culture) {
        alert(`收藏成功！\n故事：${culture.title}\n已添加到收藏夹`);
    }
}

// ==================== 详情面板 ====================
function showDestinationDetails(destinationId) {
    const destination = travelData.destinations.find(d => d.id === destinationId);
    if (!destination) return;
    
    const detailsContent = document.getElementById('details-content');
        detailsContent.innerHTML = `
            <div style="text-align: center; margin-bottom: 2rem;">
                <div style="margin-bottom: 1rem;">
                    <img src="${destination.imageUrl || 'https://via.placeholder.com/600x400/2c1810/ffd700?text=' + encodeURIComponent(destination.title)}" 
                         alt="${destination.title}" 
                         style="width: 100%; max-width: 500px; height: 300px; object-fit: cover; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.3);"
                         onerror="this.src='https://via.placeholder.com/600x400/2c1810/ffd700?text=' + encodeURIComponent('${destination.title}')">
                </div>
                <h2 style="color: #ffd700; margin-bottom: 0.5rem;">${destination.title}</h2>
                <p style="color: #b8b8b8;">${destination.location}</p>
            </div>
            
        <div class="details-section">
            <h3>景点介绍</h3>
            <p>${destination.description}</p>
            </div>
            
        <div class="details-section">
            <h3>基本信息</h3>
            <div class="details-grid">
                <div class="detail-item">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>位置：${destination.location}</span>
                </div>
                    <div class="detail-item">
                        <i class="fas fa-clock"></i>
                    <span>建议游玩：${destination.duration}</span>
                    </div>
                    <div class="detail-item">
                    <i class="fas fa-chart-line"></i>
                        <span>难度：${destination.difficulty}</span>
                    </div>
                    <div class="detail-item">
                    <i class="fas fa-tag"></i>
                        <span>价格：${destination.price}</span>
                    </div>
                </div>
            </div>
            
        <div class="details-section">
            <h3>特色标签</h3>
            <div class="destination-tags">
                    ${destination.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
            </div>
            
        <div class="details-actions">
            <button class="btn btn-primary" onclick="bookDestination(${destination.id})">
                    <i class="fas fa-calendar-plus"></i> 立即预订
                </button>
            <button class="btn btn-secondary" onclick="showMap(${destination.id})">
                <i class="fas fa-map"></i> 查看地图
            </button>
            <button class="btn btn-secondary" onclick="shareDestination(${destination.id})">
                <i class="fas fa-share"></i> 分享给朋友
                </button>
            </div>
        `;
        
    // 显示详情面板
    document.getElementById('details-panel').classList.add('active');
}

// ==================== 地图功能 ====================
let map = null;
let currentDestination = null;

// 显示地图
function showMap(destinationId) {
    const destination = travelData.destinations.find(d => d.id === destinationId);
    if (!destination) return;
    
    currentDestination = destination;
    
    // 隐藏详情内容，显示地图
    document.getElementById('details-content').style.display = 'none';
    document.getElementById('map-container').style.display = 'block';
    
    // 更新地图标题
    document.getElementById('map-location-title').textContent = destination.title;
    
    // 初始化百度地图
    initBaiduMap(destination);
}

// 初始化百度地图
function initBaiduMap(destination) {
    // 使用默认坐标（如果没有坐标数据）
    const coords = destination.coordinates || { lng: 116.404, lat: 39.915 };
    
    // 创建地图实例
    map = new BMap.Map("baidu-map");
    
    // 创建点坐标
    const point = new BMap.Point(coords.lng, coords.lat);
    
    // 初始化地图，设置中心点坐标和地图级别
    map.centerAndZoom(point, 15);
    
    // 添加地图控件
    map.addControl(new BMap.MapTypeControl());
    map.addControl(new BMap.ScaleControl());
    map.addControl(new BMap.NavigationControl());
    map.addControl(new BMap.OverviewMapControl());
    
    // 添加标记点
    const marker = new BMap.Marker(point);
    map.addOverlay(marker);
    
    // 创建信息窗口
    const infoWindow = new BMap.InfoWindow(`
        <div style="padding: 10px;">
            <h4 style="margin: 0 0 5px 0; color: #ffd700;">${destination.title}</h4>
            <p style="margin: 0; color: #666;">${destination.location}</p>
            <p style="margin: 5px 0 0 0; color: #666;">${destination.description}</p>
            </div>
    `, {
        width: 250,
        height: 120
    });
    
    // 点击标记显示信息窗口
    marker.addEventListener("click", function() {
        map.openInfoWindow(infoWindow, point);
    });
    
    // 更新地图信息
    updateMapInfo(destination, coords);
}

// 更新地图信息
function updateMapInfo(destination, coords) {
    document.getElementById('map-coordinates').innerHTML = `
        <strong>坐标：</strong>经度 ${coords.lng.toFixed(6)}, 纬度 ${coords.lat.toFixed(6)}
    `;
    
    document.getElementById('map-address').innerHTML = `
        <strong>地址：</strong>${destination.address || destination.location}
    `;
}

// 关闭地图
function closeMap() {
    document.getElementById('map-container').style.display = 'none';
    document.getElementById('details-content').style.display = 'block';
    
    if (map) {
        map.clearOverlays();
        map = null;
    }
}

// 打开百度导航
function openBaiduNavigation() {
    if (!currentDestination) return;
    
    const coords = currentDestination.coordinates || { lng: 116.404, lat: 39.915 };
    const url = `https://map.baidu.com/?newmap=1&ie=utf-8&s=s%26wd%3D${encodeURIComponent(currentDestination.title)}`;
    window.open(url, '_blank');
}

// 打开高德导航
function openGaodeNavigation() {
    if (!currentDestination) return;
    
    const coords = currentDestination.coordinates || { lng: 116.404, lat: 39.915 };
    const url = `https://uri.amap.com/navigation?to=${coords.lng},${coords.lat}&name=${encodeURIComponent(currentDestination.title)}`;
    window.open(url, '_blank');
}

// ==================== 预订功能 ====================

function bookDestination(destinationId) {
    const destination = travelData.destinations.find(d => d.id === destinationId);
    if (destination) {
        alert(`预订成功！\n景点：${destination.title}\n价格：${destination.price}`);
    }
}

function bookTour(tourId) {
    const tour = travelData.tours.find(t => t.id === tourId);
    if (tour) {
        alert(`预订成功！\n路线：${tour.title}\n价格：${tour.price}`);
    }
}

function shareDestination(destinationId) {
    const destination = travelData.destinations.find(d => d.id === destinationId);
    if (destination) {
        alert(`分享成功！\n景点：${destination.title}\n位置：${destination.location}`);
    }
}

// ==================== 搜索功能 ====================
function setupSearchFunctionality() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

function performSearch() {
    const searchTerm = document.getElementById('searchInput').value.trim();
    if (!searchTerm) {
        loadDestinations(); // 显示所有景点
        return;
    }
    
    // 搜索景点
    const filteredDestinations = travelData.destinations.filter(destination => 
        destination.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        destination.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        destination.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        destination.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    
    // 显示搜索结果
    displaySearchResults(filteredDestinations, searchTerm);
}

function displaySearchResults(destinations, searchTerm) {
    const grid = document.getElementById('destinations-grid');
    grid.innerHTML = '';
    
    if (destinations.length === 0) {
        grid.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>未找到相关结果</h3>
                <p>没有找到与"${searchTerm}"相关的内容，请尝试其他关键词。</p>
            </div>
        `;
        return;
    }
    
    // 显示搜索结果标题
    const resultsTitle = document.createElement('div');
    resultsTitle.className = 'search-results-title';
    resultsTitle.innerHTML = `
        <h3>搜索结果：${searchTerm}</h3>
        <p>找到 ${destinations.length} 个相关结果</p>
    `;
    grid.appendChild(resultsTitle);
    
    // 显示景点结果
    destinations.forEach(destination => {
        const card = createDestinationCard(destination);
        card.classList.add('search-result');
        grid.appendChild(card);
    });
}

// ==================== 工具功能 ====================

// 大学生旅游规划
// 大学生旅游规划 - 跳转到专门页面
function openStudentPlanning() {
    window.open('student-planning.html', '_blank');
}

// 火车票查询
function openTrainQuery() {
    showToolModal('火车票查询', `
        <div class="train-query">
            <h3>🚄 实时火车票查询</h3>
            <form class="train-form" onsubmit="queryTrainTickets(event)">
                <div class="form-row">
                    <div class="form-group">
                        <label>出发城市</label>
                        <input type="text" id="departureCity" placeholder="请输入出发城市" required>
            </div>
                    <div class="form-group">
                        <label>到达城市</label>
                        <input type="text" id="arrivalCity" placeholder="请输入到达城市" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>出发日期</label>
                        <input type="date" id="departureDate" required>
                    </div>
                    <div class="form-group">
                        <label>乘客类型</label>
                        <select id="passengerType">
                            <option value="adult">成人</option>
                            <option value="student">学生</option>
                            <option value="child">儿童</option>
                        </select>
                    </div>
                </div>
                <button type="submit" class="query-btn">
                    <i class="fas fa-search"></i> 查询车票
                </button>
            </form>
            <div class="train-results" id="trainResults"></div>
        </div>
    `);
}

// 景点附近大巴
function openBusQuery() {
    showToolModal('景点附近大巴', `
        <div class="bus-query">
            <h3>🚌 景点周边大巴查询</h3>
            <div class="bus-destinations">
                <h4>热门景点</h4>
                <div class="destination-list">
                    <div class="destination-item" onclick="queryBusToDestination('花果山')">
                        <i class="fas fa-mountain"></i>
                        <span>花果山</span>
                </div>
                    <div class="destination-item" onclick="queryBusToDestination('火焰山')">
                        <i class="fas fa-fire"></i>
                        <span>火焰山</span>
            </div>
                    <div class="destination-item" onclick="queryBusToDestination('灵山雷音寺')">
                        <i class="fas fa-temple-buddhist"></i>
                        <span>灵山雷音寺</span>
                    </div>
                    <div class="destination-item" onclick="queryBusToDestination('水帘洞')">
                        <i class="fas fa-water"></i>
                        <span>水帘洞</span>
                    </div>
                </div>
            </div>
            <div class="bus-results" id="busResults"></div>
        </div>
    `);
}

// 旅游攻略查询 - 跳转到专门页面
function openXiaohongshuGuides() {
    window.open('travel-guides.html', '_blank');
}

// AI照片成图 - 跳转到单独页面
function openAIPhotoPage() {
    window.open('ai-photo.html', '_blank');
}

// 天气查询
function openWeatherQuery() {
    showToolModal('天气查询', `
        <div class="weather-query">
            <h3>🌤️ 实时天气查询</h3>
            <div class="weather-search">
                <input type="text" id="weatherCity" placeholder="请输入城市名称" required>
                <button onclick="queryWeather()">
                    <i class="fas fa-search"></i> 查询天气
                </button>
            </div>
            <div class="weather-results" id="weatherResults"></div>
            <div class="weather-tips">
                <h4>💡 旅游天气小贴士</h4>
                <ul>
                    <li>🌧️ 雨天建议携带雨具，注意安全</li>
                    <li>☀️ 晴天注意防晒，多补充水分</li>
                    <li>❄️ 雪天路滑，注意保暖防滑</li>
                    <li>🌪️ 大风天气避免户外活动</li>
                </ul>
            </div>
        </div>
    `);
}

// 酒店查询
function openHotelManagement() {
    showToolModal('酒店查询', `
        <div class="hotel-search">
            <h3>🏨 智能酒店查询</h3>
            <div class="hotel-search-form">
                <div class="search-group">
                    <input type="text" id="hotelCity" placeholder="输入城市名称" required>
                    <input type="date" id="checkInDate" placeholder="入住日期">
                    <input type="date" id="checkOutDate" placeholder="离店日期">
                    <input type="number" id="guestCount" placeholder="入住人数" min="1" max="10" value="2">
                </div>
                <button onclick="searchHotels()" class="search-hotels-btn">
                    <i class="fas fa-search"></i> 查询酒店
                </button>
            </div>
            <div class="hotel-filters">
                <div class="filter-group">
                    <label>价格范围</label>
                    <select id="priceRange">
                        <option value="budget">经济型 (100-300元)</option>
                        <option value="mid">舒适型 (300-600元)</option>
                        <option value="luxury">豪华型 (600元以上)</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label>酒店类型</label>
                    <select id="hotelType">
                        <option value="all">全部</option>
                        <option value="business">商务酒店</option>
                        <option value="resort">度假酒店</option>
                        <option value="boutique">精品酒店</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label>评分要求</label>
                    <select id="rating">
                        <option value="all">全部</option>
                        <option value="4.5">4.5分以上</option>
                        <option value="4.0">4.0分以上</option>
                        <option value="3.5">3.5分以上</option>
                    </select>
                </div>
            </div>
            <div class="hotel-results" id="hotelResults"></div>
        </div>
    `);
}



// 搜索酒店
function searchHotels() {
    const city = document.getElementById('hotelCity').value;
    const checkInDate = document.getElementById('checkInDate').value;
    const checkOutDate = document.getElementById('checkOutDate').value;
    const guestCount = document.getElementById('guestCount').value;
    
    if (!city) {
        alert('请输入城市名称');
        return;
    }
    
    const results = document.getElementById('hotelResults');
    results.innerHTML = `
        <div class="hotel-search-results">
            <h4>🏨 ${city} 酒店查询结果</h4>
            <div class="search-info">
                <p><strong>入住日期：</strong>${checkInDate || '未选择'}</p>
                <p><strong>离店日期：</strong>${checkOutDate || '未选择'}</p>
                <p><strong>入住人数：</strong>${guestCount}人</p>
            </div>
            <div class="hotel-list">
                <div class="hotel-item">
                    <h5>🏨 ${city}豪华酒店</h5>
                    <p>评分：⭐⭐⭐⭐⭐ (4.8分)</p>
                    <p>价格：¥680/晚</p>
                    <p>位置：市中心，交通便利</p>
                </div>
                <div class="hotel-item">
                    <h5>🏨 ${city}商务酒店</h5>
                    <p>评分：⭐⭐⭐⭐ (4.2分)</p>
                    <p>价格：¥380/晚</p>
                    <p>位置：商业区，设施完善</p>
                </div>
                <div class="hotel-item">
                    <h5>🏨 ${city}经济酒店</h5>
                    <p>评分：⭐⭐⭐ (3.8分)</p>
                    <p>价格：¥180/晚</p>
                    <p>位置：近地铁站，性价比高</p>
                </div>
            </div>
        </div>
    `;
}

// ==================== 工具模态框 ====================
function showToolModal(title, content) {
    // 移除现有模态框
    const existingModal = document.querySelector('.tool-modal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // 创建工具模态框
    const modal = document.createElement('div');
    modal.className = 'tool-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${title}</h2>
                <button class="close-btn" onclick="closeToolModal()">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    
    // 添加样式
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        z-index: 2000;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
}

function closeToolModal() {
    const modal = document.querySelector('.tool-modal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

// 点击模态框背景关闭
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('tool-modal')) {
        closeToolModal();
    }
});

// ==================== 滚动效果 ====================
window.addEventListener('scroll', function() {
    const nav = document.querySelector('.main-nav');
    if (nav) {
        if (window.scrollY > 100) {
            nav.style.boxShadow = '4px 0 25px rgba(0, 0, 0, 0.5)';
        } else {
            nav.style.boxShadow = '4px 0 20px rgba(0, 0, 0, 0.3)';
        }
    }
});