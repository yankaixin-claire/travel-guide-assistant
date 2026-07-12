/**
 * 城市地标数据库
 * 用于生成更真实的模拟攻略，每座城市包含真实的知名景点、美食和特色
 * 数据来源为公开旅游信息，非实时数据仅供参考
 */

export interface CityInfo {
  name: string;
  /** 城市简介 */
  intro: string;
  /** 知名景点 */
  spots: CitySpot[];
  /** 知名餐厅/美食街 */
  restaurants: CityRestaurant[];
  /** 交通建议 */
  transportation: string;
  /** 旅行贴士 */
  tips: string[];
  /** 主题标签 */
  defaultTags: string[];
  /** 城市中心坐标 */
  center: string; // "lng,lat"
}

export interface CitySpot {
  name: string;
  description: string;
  reason: string;
  /** 高德搜索关键词（有时简化名更容易搜到） */
  searchKeyword?: string;
}

export interface CityRestaurant {
  name: string;
  description: string;
  reason: string;
  dishes: string[];
  searchKeyword?: string;
}

const CITY_DATABASE: Record<string, CityInfo> = {
  杭州: {
    name: "杭州",
    intro: "上有天堂，下有苏杭。杭州以西湖山水闻名天下，是一座兼具自然风光与人文底蕴的城市。",
    center: "120.1550,30.2741",
    defaultTags: ["自然风光", "人文历史", "美食之旅"],
    spots: [
      {
        name: "西湖风景区",
        description: "杭州的名片，湖光山色美不胜收。苏堤春晓、断桥残雪、雷峰夕照等十景各具韵味，四季皆宜游览。",
        reason: "必打卡地标，世界文化遗产",
      },
      {
        name: "灵隐寺",
        description: "中国佛教禅宗十大古刹之一，始建于东晋，隐于飞来峰与北高峰之间的灵隐山麓中，香火鼎盛。",
        reason: "千年古刹，感受禅意文化",
        searchKeyword: "灵隐寺景区",
      },
      {
        name: "西溪国家湿地公园",
        description: "中国第一个国家级湿地公园，水道如巷，河汊如网，是城市中的一片净土，可乘摇橹船穿行芦苇荡。",
        reason: "城市绿肺，亲近自然的好去处",
      },
      {
        name: "宋城景区",
        description: "以宋代文化为主题的大型公园，《宋城千古情》演出是必看项目，再现了南宋时期的繁华景象。",
        reason: "穿越千年，感受大宋风华",
      },
      {
        name: "龙井村",
        description: "龙井茶的发源地，位于西湖西南的狮峰山下。可以体验采茶、制茶、品茶，感受最地道的茶文化。",
        reason: "品正宗龙井，体验茶文化",
      },
    ],
    restaurants: [
      {
        name: "楼外楼",
        description: "杭州百年老字号酒楼，坐落在西湖边，以正宗杭帮菜闻名。",
        reason: "西湖边的百年老店，杭帮菜代表",
        dishes: ["西湖醋鱼", "东坡肉", "叫花鸡", "龙井虾仁", "宋嫂鱼羹"],
      },
      {
        name: "知味观",
        description: "杭州著名老字号，以小吃点心最为出名，也有精品杭帮菜。",
        reason: "老杭州的味道记忆",
        dishes: ["猫耳朵", "片儿川", "小笼包", "定胜糕", "荷花酥"],
      },
      {
        name: "河坊街美食街",
        description: "杭州最热闹的历史文化街区，两旁是明清风格建筑，汇集各类小吃和手工艺品店。",
        reason: "边逛边吃，一站式体验杭州美食",
        dishes: ["葱包桧", "定胜糕", "臭豆腐", "糖藕", "叫花鸡"],
        searchKeyword: "河坊街",
      },
    ],
    transportation:
      "杭州地铁覆盖主要景点，推荐地铁+公交出行。西湖周边建议步行或骑行。杭州东站是主要高铁站，距市中心约30分钟地铁。",
    tips: [
      "西湖景区免费开放，部分小景点收费",
      "灵隐寺需购票，建议早上去人少",
      "杭州春季多雨，建议带伞",
      "周末西湖边人流量大，建议工作日游览",
      "龙井村最佳游览时间是春季采茶季（3-5月）",
    ],
  },

  成都: {
    name: "成都",
    intro: "天府之国，美食之都。成都是一座来了就不想走的城市，悠闲的生活节奏、麻辣鲜香的美食、憨态可掬的大熊猫，让人流连忘返。",
    center: "104.0657,30.6598",
    defaultTags: ["美食之旅", "休闲娱乐", "人文历史"],
    spots: [
      {
        name: "成都大熊猫繁育研究基地",
        description: "全球最大的大熊猫保护机构，可以近距离观赏大熊猫、小熊猫，尤其是育幼室里的熊猫宝宝超级治愈。",
        reason: "看国宝大熊猫，萌到心化",
        searchKeyword: "大熊猫基地",
      },
      {
        name: "宽窄巷子",
        description: "由宽巷子、窄巷子、井巷子三条清代古街组成，是成都保存最完好的历史街区，集美食、手工艺、茶馆于一体。",
        reason: "体验老成都的慢生活",
      },
      {
        name: "锦里古街",
        description: "紧邻武侯祠的仿古商业街，三国文化主题，夜晚红灯笼亮起特别有氛围，小吃和手工艺品琳琅满目。",
        reason: "三国文化+美食天堂",
      },
      {
        name: "都江堰景区",
        description: "世界文化遗产，两千多年前李冰父子修建的水利工程至今仍在运转，是古人智慧的伟大结晶。",
        reason: "世界遗产，古代黑科技",
      },
    ],
    restaurants: [
      {
        name: "小龙坎老火锅",
        description: "成都人气最高的火锅连锁品牌之一，以麻辣鲜香的牛油锅底和新鲜食材闻名。",
        reason: "成都火锅排队王，麻辣过瘾",
        dishes: ["毛肚", "鹅肠", "黄喉", "嫩牛肉", "红糖糍粑", "冰粉"],
        searchKeyword: "小龙坎火锅",
      },
      {
        name: "陈麻婆豆腐",
        description: "成都老字号川菜馆，麻婆豆腐的发源地，以正宗川菜著称。",
        reason: "川菜经典，百年传承",
        dishes: ["麻婆豆腐", "回锅肉", "宫保鸡丁", "水煮鱼", "夫妻肺片"],
      },
      {
        name: "建设巷美食街",
        description: "成都本地人最爱的小吃街，从街头吃到街尾，各种地道小吃价格实惠。",
        reason: "本地人推荐，地道成都味",
        dishes: ["蛋烘糕", "三大炮", "钵钵鸡", "烤脑花", "蹄花汤"],
      },
    ],
    transportation:
      "成都地铁发达，市区景点基本地铁可达。去都江堰可在犀浦站乘城际列车。成都东站是主要高铁站。",
    tips: [
      "成都饮食偏麻辣，不习惯可以点微辣或鸳鸯锅",
      "大熊猫基地建议早上7:30开门就去，熊猫最活跃",
      "宽窄巷子建议工作日去，周末人太多",
      "成都气候潮湿，春秋最佳，夏季炎热",
    ],
  },

  北京: {
    name: "北京",
    intro: "中国的首都，三千年的建城史赋予了这座城市无与伦比的历史厚重感。故宫、长城、颐和园，每一处都是中华文明的瑰宝。",
    center: "116.3976,39.9087",
    defaultTags: ["人文历史", "古都文化", "亲子游"],
    spots: [
      {
        name: "故宫博物院",
        description: "世界最大的古代宫殿建筑群，明清两朝皇家宫殿。红墙黄瓦，金碧辉煌，藏品180余万件。",
        reason: "此生必去，中华文化瑰宝",
        searchKeyword: "故宫",
      },
      {
        name: "八达岭长城",
        description: "明长城中保存最完好、最具代表性的一段，地势险峻，气势磅礴。不到长城非好汉！",
        reason: "世界奇迹，不登长城非好汉",
        searchKeyword: "八达岭长城景区",
      },
      {
        name: "颐和园",
        description: "中国现存最大的皇家园林，以昆明湖和万寿山为主体，集北方山水的雄浑与江南园林的灵秀于一体。",
        reason: "皇家园林巅峰之作",
      },
      {
        name: "天坛公园",
        description: "明清皇帝祭天祈谷的场所，祈年殿是中国古建筑的标志之一。公园内古柏参天，也是市民晨练的好去处。",
        reason: "感受古代祭天文化，建筑奇观",
      },
    ],
    restaurants: [
      {
        name: "全聚德烤鸭店",
        description: "北京烤鸭的扛把子，百年老店。果木炭火烤制，鸭皮酥脆，鸭肉鲜嫩，是来北京必吃的美食。",
        reason: "不到长城非好汉，不吃烤鸭真遗憾",
        dishes: ["北京烤鸭", "鸭架汤", "芥末鸭掌", "盐水鸭肝", "小吊梨汤"],
        searchKeyword: "全聚德",
      },
      {
        name: "南锣鼓巷美食街",
        description: "北京最火的胡同美食街，充满老北京风情，各色创意小吃和老字号云集。",
        reason: "老胡同里的新味道",
        dishes: ["炸酱面", "豆汁焦圈", "卤煮", "炒肝", "糖葫芦"],
      },
    ],
    transportation:
      "北京地铁四通八达，几乎所有景点都可以地铁到达。建议办一张交通卡。故宫需要提前网上预约。",
    tips: [
      "故宫需提前7天在网上预约，现场不售票",
      "长城距离市区较远，建议安排一整天",
      "北京景点普遍很大，穿舒适的鞋",
      "春秋季（4-5月、9-10月）是最佳旅游季节",
    ],
  },

  厦门: {
    name: "厦门",
    intro: "海上花园，文艺小城。鼓浪屿的钢琴声、环岛路的海风、沙坡尾的落日，厦门是一座需要慢下来细细品味的城市。",
    center: "118.0894,24.4798",
    defaultTags: ["文艺小清新", "海岛风光", "美食探店"],
    spots: [
      {
        name: "鼓浪屿",
        description: "世界文化遗产，被称为钢琴之岛。岛上禁止机动车通行，万国建筑博览、日光岩、菽庄花园值得一游。",
        reason: "海上花园，万国建筑博物馆",
      },
      {
        name: "厦门大学",
        description: "中国最美大学之一，依山傍海，嘉庚建筑风格独特。芙蓉隧道里的涂鸦墙是文艺青年的打卡圣地。",
        reason: "最美校园，文艺打卡地",
      },
      {
        name: "环岛路",
        description: "厦门最美的海岸线，椰风海韵，适合骑行。曾厝垵到会展中心这一段风景最佳。",
        reason: "最美的海岸风景线",
      },
    ],
    restaurants: [
      {
        name: "中山路美食街",
        description: "厦门最老牌的商业街，骑楼建筑下藏着各种地道小吃。",
        reason: "厦门小吃的集中地",
        dishes: ["沙茶面", "海蛎煎", "土笋冻", "姜母鸭", "花生汤"],
      },
      {
        name: "曾厝垵小吃街",
        description: "曾经的渔村，现在是最火的美食文创街区，年轻人的打卡圣地。",
        reason: "渔村变身的文艺美食街",
        dishes: ["烧仙草", "蚵仔煎", "沙茶肉串", "椰子冻", "海鲜大排档"],
      },
    ],
    transportation:
      "厦门岛内公交和BRT很方便。鼓浪屿需在东渡邮轮码头乘船，建议提前网上订票。",
    tips: [
      "鼓浪屿船票需提前预订，旺季一票难求",
      "厦门适合秋季（10-12月）游览，气候宜人",
      "曾厝垵人多的时候体验会打折扣，建议避开节假日",
    ],
  },

  西安: {
    name: "西安",
    intro: "十三朝古都，丝绸之路起点。兵马俑、古城墙、大雁塔，脚下的每一寸土地都承载着千年的历史。",
    center: "108.9402,34.2608",
    defaultTags: ["历史古迹", "美食天堂", "文化之旅"],
    spots: [
      {
        name: "秦始皇兵马俑博物馆",
        description: "世界第八大奇迹，八千多个真人大小陶俑列队而立，两千年前的军队仿佛随时准备出征。",
        reason: "世界第八大奇迹，此生必看",
        searchKeyword: "兵马俑",
      },
      {
        name: "西安城墙",
        description: "中国现存规模最大、保存最完整的古代城垣。可以在城墙上骑行，俯瞰古城全貌。",
        reason: "在千年城墙上骑行，独一无二的体验",
      },
      {
        name: "大雁塔",
        description: "唐代玄奘法师为保存天竺经卷而建，是西安的标志性建筑。北广场的音乐喷泉是亚洲最大。",
        reason: "千年古塔，玄奘取经的见证",
      },
    ],
    restaurants: [
      {
        name: "回民街",
        description: "西安最著名的美食街，各种西北风味小吃应有尽有。",
        reason: "西安美食的灵魂所在",
        dishes: ["肉夹馍", "羊肉泡馍", "biangbiang面", "凉皮", "灌汤包子", "冰峰汽水"],
        searchKeyword: "回民街小吃",
      },
      {
        name: "长安大排档",
        description: "还原唐代风格的连锁餐厅，古色古香的装修，菜品丰富性价比高。",
        reason: "穿越唐朝吃饭，体验感满分",
        dishes: ["葫芦鸡", "毛笔酥", "妃子笑", "关中四小碗", "稠酒"],
      },
    ],
    transportation:
      "西安地铁覆盖主要景点，兵马俑在临潼区需地铁转公交。西安北站是主要高铁站。",
    tips: [
      "兵马俑距市区较远，建议留半天时间",
      "回民街是穆斯林街区，注意不要带外食进入",
      "西安夏天很热，避免7-8月出行",
      "城墙骑行建议傍晚去，看日落很美",
    ],
  },
};

/**
 * 获取城市信息
 */
export function getCityInfo(cityName: string): CityInfo | null {
  // 精确匹配
  if (CITY_DATABASE[cityName]) return CITY_DATABASE[cityName];

  // 模糊匹配：从输入中提取城市名
  for (const key of Object.keys(CITY_DATABASE)) {
    if (cityName.includes(key) || key.includes(cityName)) {
      return CITY_DATABASE[key];
    }
  }
  return null;
}

/**
 * 从用户输入中提取城市名
 */
export function extractCity(userPrompt: string): string | null {
  // 尝试直接匹配数据库中的城市
  for (const key of Object.keys(CITY_DATABASE)) {
    if (userPrompt.includes(key)) return key;
  }

  // 通用城市名提取
  const match = userPrompt.match(
    /([一-鿿]{2,4})(?:市|县|州)?(?:的|旅游|旅行|攻略|\d|$)/
  );
  return match ? match[1].replace(/[市县的旅游旅行攻略]/g, "") : null;
}

/**
 * 获取所有已录入的城市名
 */
export function getAvailableCities(): string[] {
  return Object.keys(CITY_DATABASE);
}

/**
 * 默认城市（当无法匹配时使用）
 */
export const DEFAULT_CITY = "杭州";
