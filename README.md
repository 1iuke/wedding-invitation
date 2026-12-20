# 法式奶油风 · 微信朋友圈婚礼电子请柬 (H5)

纯静态 HTML + CSS + JavaScript 实现，无需编译构建，手机/微信内置浏览器打开即用，同时内置「一键生成 1080×1920 微信朋友圈高清分享海报」功能。

## 目录结构

```text
wedding-invitation/
├── index.html          # 请柬页面结构与微信分享元信息
├── styles.css          # 法式奶油/香槟金视觉样式与动效
├── wedding-config.js   # 【主要修改文件】新人姓名、日期、流程、地址、照片与祝福配置
├── app.js              # 火漆开场、内置轻音乐、倒计时、画廊大图、回执与海报生成
└── assets/
    ├── photos/         # 放置您的婚纱照（hero.jpg / gallery-1.jpg / gallery-2.jpg...）
    └── bgm.mp3         # 可选：放入自定义背景音乐后在 wedding-config.js 中填写路径
```

## 快速定制指南

1. **替换婚纱照**
   - 将您的婚纱照放入 `assets/photos/` 文件夹。
   - 封面主图建议 3:4 或 4:5 竖版照片（如人物偏上，可在 `wedding-config.js` 的 `heroPhoto.position` 中改为 `"center top"`）。
   - 画廊支持任意增减照片，在 `wedding-config.js` 的 `gallery` 数组中按格式添加即可。
2. **修改新人信息、日期与酒店地址**
   - 打开 `wedding-config.js`，按中文注释替换姓名、日期、农历、邀请文案、喜宴流程、酒店地址与高德/百度地图坐标。
3. **自定义背景音乐（可选）**
   - 默认内置温柔法式八音盒/钢琴轻音乐（无需外链、永不失效）。
   - 如需换成你们最爱的婚礼歌，把 `.mp3` 文件放到 `assets/bgm.mp3`，并将 `wedding-config.js` 里的 `music.src` 改为 `"assets/bgm.mp3"`。

## 如何发到微信朋友圈

- **方式一：免费部署后分享 H5 链接**
  - 将整个 `wedding-invitation` 文件夹拖拽部署到 **Vercel**、**Cloudflare Pages**、**Netlify** 或 **GitHub Pages**，即可获得 `https://...` 链接。
  - 在微信中打开该链接，点击右上角 `···` → **分享到朋友圈** 即可。
- **方式二：直接发高清竖版海报图**
  - 打开请柬后点击右上角 **「发圈海报」**（或页面底部 **「生成朋友圈分享海报」**），即可一键生成 1080×1920 法式奶油风竖版高清海报，长按保存或下载后直接发朋友圈！
