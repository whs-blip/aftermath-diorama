# AFTERMATH IV · 流动沙盘

用支持硬件加速的桌面浏览器打开 Aftermath.html。模型、贴图、解码器和脚本均已内嵌，可以离线运行。场景含闪光、爆响与降雪。声音默认关闭。

基于 Three.js WebGPU 与 TSL 的交互式城市剖面。沿街道穿过六种街景，切换天气和镜头，观察履带、植被与积水的互动。

![暴雨中的旧城与五层路面剖面](docs/preview.webp)

## 快速启动

安装 Node.js 22 或更新版本，在项目根目录执行以下命令。

```sh
npm ci
npm run build
```

构建会生成单文件 `Aftermath.html`。仓库中的 `index.html` 是构建模板。运行时不需要服务器或外部素材服务。

## 操作

- 点「巡航」持续向前行驶，再点一次刹车。按住 W 或 ↑ 前进，按住 S 或 ↓ 倒车，松开减速。触屏可长按方向按钮，轻点微调。
- 左上角显示车辆所在街区和相对出发点的有符号位移。负数表示退到了起点后方。
- 右上角可选暴雨夜、晨雾、风雪、黄昏、雨后晴天。自动模式每 24 秒更换一次并平滑过渡。
- 默认镜头为 26° 自由视角。拖动旋转，滚轮或双指缩放，右键拖动平移。可切换电影环绕、贴地跟拍、履带微距和高空俯视。重置按钮返回自由视角。
- M 切换音效，H 隐藏或恢复界面。另有暂停、全屏按钮。
- 浏览器优先使用 WebGPU，支持 WebGL 2 回退。地址末尾加 ?lite 可关闭多重采样，?gl 可强制使用 WebGL 2。

## 场景与实现

道路在固定的 12.6 × 12.2 米剖面上沿单轴双向滚动。旧城、路口、厂区、车站、桥梁、林道六个模块循环复用，散落物的位置由路段编号确定。没有自由转弯。路面保留已行驶区间的履带印。车体俯仰、受压植被、水花与泥点采用实时视觉模拟。天气变化影响光照、背景、降水与声音。

- scene.js 管理场景、天气、连续街区和镜头。
- blocks.js 生成新增街区，effects.js 负责车辙和飞溅粒子。
- grass.js 控制草叶弯曲和回弹，motion.js 同步车轮与履带，sound.js 合成音效。

## Build from source

Use Node.js 22 or newer. The supplied GLB and WebP files are ready to bundle.

    npm ci
    npm run build

The HTML template is index.html. Edit scene.js for lighting, weather, TSL and choreography. Edit sound.js for wind, rain, crackle, spatial panning, impacts, thunder and the convolution mix. To regenerate the artwork before building, install Python with NumPy and Pillow and run the following from this directory.

    python surface.py
    blender -b -t 5 -P armor.py
    node pack.mjs

The custom Leopard-inspired visual model was made with Blender 4.3.2. It is an artistic approximation. Its vertex colors contain sampled ambient occlusion. Beveled edges carry a separate wear material. Draco compression and WebP paint and metallic/roughness maps are applied in pack.mjs. The colored ripples and layered light volumes are shader and geometry effects. The sight animation, impacts and explosions follow a scripted loop.

## License and credits

- Original code, procedural art and generated project assets are available under [MIT](LICENSE).
- [Three.js](https://threejs.org/) is distributed under its [MIT license](THREE-LICENSE.txt). The Google Draco decoder retains its [Apache 2.0 license](DRACO-LICENSE.txt).
- The production workflow used [felixpy/vitrine](https://github.com/felixpy/vitrine) for lighting, sound and visual checks. It is not a runtime dependency.
