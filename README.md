# 圣诞星愿 · Christmas Starwish

一张为横屏浏览器设计的互动圣诞贺卡。金色粒子绕树旋转，伴随落雪散开，再聚成心形。页面会自动循环，轻触树顶的星星可以提前切换，左下角暂停，右下角全屏。

[打开在线贺卡](https://starwish-1225.orange-dace-5451.chatgpt.site/)

## 本地预览

直接打开 `index.html`，或在项目目录启动静态服务器。

```sh
python -m http.server 1225 --bind 127.0.0.1
```

浏览器访问 http://127.0.0.1:1225/ 即可。无需安装前端依赖，所有资源均随站点提供。

## 修改贺卡

- `index.html` 包含称呼、祝福语和按钮。
- `style.css` 管理横屏和竖屏排版。
- `scene.js` 控制粒子分布、落雪、动画节奏和交互。
- `particles.js` 使用 Three.js 渲染三维粒子，在 WebGL 不可用时自动采用 Canvas 2D。

Three.js 0.160.1 的许可见 [three-LICENSE.txt](three-LICENSE.txt)。字体授权见 [Great Vibes](vibes-LICENSE.txt) 和 [马善政](mashan-LICENSE.txt)。
