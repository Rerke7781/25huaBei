"""山西综合文旅候选点。

民宿、价格、开放情况均作为产品演示候选，正式上线前需由合作方审核。
坐标用于路线原型展示，应在落地运营前通过百度地图地点检索重新核准。
"""

PLACES = [
    {"id":"pingyao-ancient","name":"平遥古城","type":"旅游景区","city":"晋中·平遥","lat":37.189,"lng":112.176,"price":125,"duration":150,"summary":"沿城墙、票号与街巷理解晋商社会，不把古城只当拍照背景。","image":"assets/pingyaogucheng.jpg","booking":True,"rural_value":"带动古城周边讲解、餐饮与社区服务"},
    {"id":"shuanglin","name":"双林寺","type":"旅游景区","city":"晋中·平遥","lat":37.162,"lng":112.114,"price":35,"duration":90,"summary":"以彩塑艺术连接古建审美与民间信仰，适合与漆器体验组成同日文化线。","image":"assets/gujianzhu.jpg","booking":False,"rural_value":"延长游客在平遥县域停留时间"},
    {"id":"qiao-courtyard","name":"乔家大院","type":"旅游景区","city":"晋中·祁县","lat":37.407,"lng":112.433,"price":115,"duration":120,"summary":"从院落空间、家风与商路理解晋商文化。","image":"assets/qiaojiadayuan.jpg","booking":True,"rural_value":"联动祁县村镇交通与餐饮消费"},
    {"id":"jinci-scenic","name":"晋祠博物馆","type":"旅游景区","city":"太原·晋源","lat":37.707,"lng":112.448,"price":80,"duration":150,"summary":"在古树、泉水、建筑与雕塑之间阅读跨越千年的文化层次。","image":"assets/jinci.jpg","booking":True,"rural_value":"串联晋源区乡村文旅与研学服务"},
    {"id":"wutai-scenic","name":"五台山文化景观","type":"旅游景区","city":"忻州·五台","lat":39.008,"lng":113.596,"price":135,"duration":240,"summary":"尊重宗教空间与参访礼仪，以文化景观和建筑艺术为主线。","image":"assets/wutaishan.jpg","booking":True,"rural_value":"带动台怀镇周边村落住宿与交通就业"},
    {"id":"xiaoxitian-scenic","name":"隰县小西天","type":"旅游景区","city":"临汾·隰县","lat":36.694,"lng":110.938,"price":35,"duration":100,"summary":"近距离理解悬塑艺术的空间叙事，建议预约分时参观。","image":"assets/xiaoxitian.jpg","booking":True,"rural_value":"把文化流量转化为隰县住宿、餐饮和农特产消费"},
    {"id":"pingyao-beef","name":"平遥牛肉","type":"当地美食","city":"晋中·平遥","lat":37.191,"lng":112.178,"price":48,"duration":45,"summary":"肉质紧实、咸香耐嚼，从选肉、腌制到卤煮理解平遥商旅饮食与保存智慧。","image":"assets/pingyaoniurou.jpg","booking":True,"rural_value":"优先连接平遥本地老字号、加工工坊与牛肉供应户"},
    {"id":"dingxiang-steamed-pork","name":"定襄蒸肉","type":"当地美食","city":"忻州·定襄","lat":38.473,"lng":112.958,"price":38,"duration":45,"summary":"以肉香、薯香和蒸制火候形成软糯口感，是认识定襄宴席与家常饮食的一道入口。","image":"assets/zhengrou.jpg","booking":True,"rural_value":"带动定襄家庭餐馆、肉类加工与本地农产品消费"},
    {"id":"yellow-river-carp-tofu","name":"黄河鲤鱼炖豆腐","type":"当地美食","city":"运城·河津","lat":35.596,"lng":110.712,"price":128,"duration":75,"summary":"鲤鱼与卤水豆腐慢炖入味，以醇厚汤汁连接黄河物产和晋南沿河饮食文化。","image":"assets/dundoufu.jpg","booking":True,"rural_value":"连接沿黄水产、乡村豆腐坊与县域餐饮服务"},
    {"id":"quail-eggplant","name":"鹌鹑茄子","type":"当地美食","city":"晋中·太谷","lat":37.424,"lng":112.555,"price":48,"duration":55,"summary":"晋中传统宴席菜，以茄子与肉香相融，体现太谷民间宴席讲究搭配与火候的饮食智慧。","image":"assets/qiezi.jpg","booking":True,"rural_value":"优先采购太谷时令蔬菜并为乡村宴席厨师导流"},
    {"id":"datong-baihua-shaomai","name":"大同百花烧麦","type":"当地美食","city":"大同","lat":40.077,"lng":113.300,"price":42,"duration":45,"summary":"薄皮收口如花，馅料鲜香，是适合一笼一笼分享的大同面点风味。","image":"assets/shaomai.jpg","booking":True,"rural_value":"支持大同面点师、家庭餐馆和本地面粉供应链"},
    {"id":"datong-copper-hotpot","name":"大同铜火锅","type":"当地美食","city":"大同","lat":40.077,"lng":113.300,"price":118,"duration":90,"summary":"以铜锅聚拢肉类、丸子、蔬菜和汤底，适合多人围坐感受晋北冬日饮食。","image":"assets/tonghuoguo.jpg","booking":True,"rural_value":"带动晋北肉类、蔬菜、铜器和餐饮服务协同增收"},
    {"id":"datong-knife-noodles","name":"刀削面","type":"当地美食","city":"大同","lat":40.077,"lng":113.300,"price":28,"duration":40,"summary":"面叶入口外滑内筋，观看削面动作也能理解山西面食对手劲、角度与节奏的讲究。","image":"assets/daoxiaomian.jpg","booking":True,"rural_value":"为本地面馆、面点师和粮食供应户带来稳定消费"},
    {"id":"jinzhong-guoyourou","name":"过油肉","type":"当地美食","city":"晋中·榆次","lat":37.697,"lng":112.707,"price":48,"duration":55,"summary":"肉片滑嫩、咸鲜微醋，讲究过油火候与勾芡尺度，是山西宴席和家常菜的重要代表。","image":"assets/guoyourou.jpg","booking":True,"rural_value":"优先对接晋中家庭餐馆、乡村厨师和本地食材采购"},
    {"id":"xinzhou-kaolaolao","name":"莜面栲栳栳","type":"当地美食","city":"忻州","lat":38.417,"lng":112.734,"price":32,"duration":50,"summary":"莜面卷筒层层排列，蘸食或浇汁皆宜，从成形手法认识晋北杂粮饮食智慧。","image":"assets/kaolaolao.jpg","booking":True,"rural_value":"优先采购忻州杂粮合作社莜麦并带动手作体验就业"},
    {"id":"pingyao-stay","name":"平遥乡村院落民宿（合作候选）","type":"乡村民宿","city":"晋中·平遥","lat":37.205,"lng":112.161,"price":268,"duration":720,"summary":"传统院落空间、安静夜宿和本地早餐，具体房态与资质待合作方确认。","image":"assets/qiaojiadayuan.jpg","booking":True,"rural_value":"村民房屋活化、保洁餐饮岗位与农产品早餐采购"},
    {"id":"qixian-stay","name":"祁县古村民宿（合作候选）","type":"乡村民宿","city":"晋中·祁县","lat":37.395,"lng":112.447,"price":238,"duration":720,"summary":"适合晋商文化线路的慢旅行落脚点，可连接村落导览与晚间家常餐。","image":"assets/gujianzhu.jpg","booking":True,"rural_value":"村集体、返乡青年与当地服务人员协同运营"},
    {"id":"wutai-stay","name":"五台山村落民宿（合作候选）","type":"乡村民宿","city":"忻州·五台","lat":39.020,"lng":113.585,"price":320,"duration":720,"summary":"为文化参访提供早晚接驳和在地餐食，正式推荐前需核验资质。","image":"assets/wutaishan.jpg","booking":True,"rural_value":"增加周边村民住宿、接驳和农产品销售收入"},
    {"id":"xixian-stay","name":"隰县乡居客栈（合作候选）","type":"乡村民宿","city":"临汾·隰县","lat":36.690,"lng":110.945,"price":198,"duration":720,"summary":"与小西天分时参观、果园体验组合，降低当天往返压力。","image":"assets/xiaoxitian.jpg","booking":True,"rural_value":"连接玉露香梨等县域农产品与住宿消费"},
]
