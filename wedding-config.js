/**
 * 婚礼电子请柬配置文件（法式奶油浪漫风）
 * ------------------------------------------------------------------
 * 新人：刘可 & 戈洪瑶 | 2027.01.23 | 河南省南阳市唐河县 · 四季酒店
 * 如需微调任何文字、流程或替换其他精修照，只需编辑本文件即可生效。
 */
window.WEDDING_CONFIG = {
  // 页面标题与微信分享卡片文案
  meta: {
    title: "刘可 & 戈洪瑶 · 婚礼邀请函",
    description: "谨定于 2027年1月23日 12:00 于唐河四季酒店举行婚宴，诚邀挚友亲朋共赴冬日暖约。",
    shareUrl: "https://1iuke.github.io/wedding-invitation/", // GitHub Pages 正式访问网址
  },

  // 新人信息
  couple: {
    groomCn: "刘可",
    brideCn: "戈洪瑶",
    groomEn: "Liu Ke",
    brideEn: "Ge Hongyao",
    monogram: "L & G",
    taglineEn: "THE WEDDING CELEBRATION OF",
    poeticLine: "从心动到白首，想把这天最温柔的时光与你分享",
  },

  // 婚礼日期与倒计时
  date: {
    // ISO 格式用于实时倒计时（含东八区时区）
    iso: "2027-01-23T12:00:00+08:00",
    displayDot: "2027 · 01 · 23",
    displayCn: "2027年1月23日（星期六）中午 12:00",
    lunarCn: "农历丙午年腊月十六 · 佳期如许",
    cityDisplay: "南阳唐河 · TANGHE",
  },

  // 封面主图（精选自 精修/LWLW0912.jpg）
  heroPhoto: {
    src: "assets/photos/hero.jpg",
    alt: "刘可与戈洪瑶婚礼封面婚纱照",
    position: "center 24%",
    posterPosY: 0.24, // 朋友圈海报拱门裁剪纵向重心
  },

  // 诚挚邀请正文字句
  invitation: {
    salutation: "致亲爱的挚友与家人：",
    paragraphs: [
      "岁末清欢，良辰如约。我们在彼此的陪伴里走过四季晨昏，也终于迎来了人生中最值得铭记的一页。",
      "谨定于二〇二七年一月二十三日（农历腊月十六）中午十二时，于河南省南阳市唐河县四季酒店敬备喜宴。诚挚邀请您携喜悦赴约，共同见证我们的幸福时刻。",
    ],
    signature: "新郎 刘可 · 新娘 戈洪瑶 敬邀",
  },

  // 我们的故事 & 精选婚纱照画廊（涵盖白纱、法式花园、油画城堡、森系誓言与新中式五套精修）
  gallery: [
    {
      src: "assets/photos/gallery-1.jpg",
      alt: "法式窗景白纱婚纱照（LWLW0838）",
      caption: "阳光透过法式窗格洒落，眉间一吻定格此生偏爱",
      enTag: "CHAPTER 01 · PURE LIGHT",
      aspect: "portrait",
      position: "center 20%",
    },
    {
      src: "assets/photos/gallery-2.jpg",
      alt: "法式花园蕾丝婚纱照（LWLW0671）",
      caption: "繁花掩映的庭院里，与你并肩便是最好的人间风景",
      enTag: "CHAPTER 02 · GARDEN ROMANCE",
      aspect: "portrait",
      position: "center 22%",
    },
    {
      src: "assets/photos/gallery-3.jpg",
      alt: "奶油光影对戒特写（LWLW0932）",
      caption: "满眼笑意藏不住指尖微光，往后余生请多指教",
      enTag: "CHAPTER 03 · SWEET PROMISE",
      aspect: "landscape",
      position: "center 14%",
    },
    {
      src: "assets/photos/gallery-4.jpg",
      alt: "复古城堡油画光影（LWLW0757）",
      caption: "在复古暖金的光影深处，把浪漫写进岁月长诗",
      enTag: "CHAPTER 04 · GOLDEN CHATEAU",
      aspect: "portrait",
      position: "center 15%",
    },
    {
      src: "assets/photos/gallery-5.jpg",
      alt: "窗畔长裙复古剪影（LWLW0770）",
      caption: "静谧午后的微风与长裙，时间在此刻温柔停驻",
      enTag: "CHAPTER 05 · TIMELESS GRACE",
      aspect: "portrait",
      position: "center 35%",
    },
    {
      src: "assets/photos/gallery-6.jpg?v=walk2",
      alt: "森系石阶牵手相望婚纱照",
      caption: "绿意石阶牵手相望，往后每一步都与你并肩同行",
      enTag: "CHAPTER 06 · WALK WITH YOU",
      aspect: "wide-portrait",
      position: "center 75%",
    },
    {
      src: "assets/photos/gallery-7.jpg",
      alt: "新中式红裙温婉合影（LWLW1255）",
      caption: "一袭红妆映东方雅韵，佳偶天成岁岁欢喜",
      enTag: "CHAPTER 07 · CRIMSON HERITAGE",
      aspect: "portrait",
      position: "center 12%",
    },
    {
      src: "assets/photos/gallery-8.jpg",
      alt: "新中式雕窗红果浪漫合影（LWLW1280）",
      caption: "愿以此生为约，朝朝暮暮共赴白首之期",
      enTag: "CHAPTER 08 · ETERNAL LOVE",
      aspect: "portrait",
      position: "center 20%",
    },
  ],

  // 婚礼当日流程（午宴安排）
  timeline: [
    {
      time: "10:30",
      title: "迎宾签到 · 喜糖茶歇",
      enTitle: "Welcome & Reception",
      detail: "亲友陆续到场签到、领取伴手礼，欢迎与新人合影留念并写下祝福",
    },
    {
      time: "11:30",
      title: "婚礼仪式 · 执手许诺",
      enTitle: "Wedding Ceremony",
      detail: "在至亲好友的见证下交换誓言与对戒，共同开启幸福新篇章",
    },
    {
      time: "12:00",
      title: "喜宴开席 · 举杯同庆",
      enTitle: "Wedding Banquet",
      detail: "午宴准时开席，敬备佳肴美酒，诚挚感谢各位亲友远道而来",
    },
    {
      time: "13:15",
      title: "敬酒合影 · 温暖留念",
      enTitle: "Toast & Farewell",
      detail: "新人逐桌敬酒致谢，愿把这一天的欢笑与温暖珍藏心间",
    },
  ],

  // 婚礼地点与一键导航
  venue: {
    hotelName: "唐河四季酒店",
    hallName: "午宴喜筵 · 12:00 准时开席",
    address: "河南省南阳市唐河县四季酒店",
    mapKeyword: "河南省南阳市唐河县四季酒店",
    tips: [
      "开席时间：2027年1月23日（周六）中午 12:00，建议 11:00 前后到场迎宾合影",
      "导航提示：点击上方高德/百度地图按钮可直接搜索定位至「唐河四季酒店」",
      "冬日贴士：腊月天气微寒，出行请留意保暖，酒店室内暖气充足可轻松赴宴",
    ],
  },

  // 背景音乐设置
  music: {
    // 若放入自己的 MP3（例如 "assets/bgm.mp3"），将优先播放 MP3；
    // 留空时自动启用内置温柔法式八音盒/钢琴轻音乐，无需外链、永不失效。
    src: "",
    title: "Clair de Lune · 奶油晨光",
  },

  // 赴宴回执与祝福墙
  rsvp: {
    webhookUrl: "",
    deadlineText: "请于 2027年1月15日 前回复，以便为您预留席位",
    initialBlessings: [
      {
        name: "挚友祝福",
        relation: "好友",
        attendance: "attending",
        guests: 2,
        message: "恭喜刘可和戈洪瑶喜结连理！婚纱照太美了，1月23日中午唐河四季酒店不见不散！",
        time: "刚刚",
      },
      {
        name: "亲友寄语",
        relation: "家人",
        attendance: "attending",
        guests: 2,
        message: "祝新婚快乐、百年好合、永结同心，愿你们往后余生平安顺遂、永远甜甜蜜蜜！",
        time: "2小时前",
      },
    ],
  },
};
