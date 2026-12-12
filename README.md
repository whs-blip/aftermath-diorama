# AFTERMATH IV · 流动沙盘

**这条路只有 12.2 米，却开不到尽头。**

一座悬浮在浏览器里的交互式微缩战场。打开巡航，沿着雨夜旧城驶上风雪中的钢拱桥，再穿过黄昏的松林。把镜头压到路面以下，还能看到埋在街道深处的管线和岩层。

**Three.js r187** · **WebGPU / WebGL 2** · **TSL** · **Web Audio** · [MIT](LICENSE)

[快速启动](#quick-start) · [操作指南](#controls) · [渲染与交互](#inside) · [English](#english)

![暴雨夜的旧城，路灯照亮雨丝、积水与悬浮沙盘的地下剖面](docs/preview.webp)

| 钢拱桥 · 风雪 | 林间公路 · 黄昏 |
| :---: | :---: |
| ![雪落在钢拱桥和路面上](docs/bridge.webp) | ![车灯照亮黄昏中的林间公路](docs/forest.webp) |

<a id="quick-start"></a>
## 快速启动

准备好 **Node.js 22+** 和支持硬件加速的桌面浏览器。仓库已包含模型和贴图，首次构建无需安装 Blender。

```sh
git clone https://github.com/whs-blip/aftermath-diorama.git
cd aftermath-diorama
npm ci
npm run build
```

双击项目根目录中新生成的 **`Aftermath.html`**。这个文件内嵌了场景代码、模型、贴图和 Draco 解码器，可以单独拷走，离线打开。[`index.html`](index.html) 是构建模板，修改源码后需重新执行 `npm run build`。

> [!NOTE]
> 场景含闪光和突发爆响。声音默认关闭，建议先调低音量，再按 `M` 开启。

**第一次看，试试这组镜头。** 选「暴雨夜」和「贴地跟拍」，点「巡航」。等车灯扫过积水，切到「履带微距」看泥点溅起。最后按 `H` 隐藏界面，再按一次恢复。

<a id="controls"></a>
## 操作指南

| 操作 | 键盘、鼠标与触屏 |
| --- | --- |
| 持续行驶 | 点「巡航」启动，再点一次刹车 |
| 前进或倒车 | 按住 `W` / `↑` 或 `S` / `↓`，松开减速。触屏长按方向键行驶，轻点微调 |
| 自由观察 | 拖动旋转，滚轮或双指缩放，鼠标右键拖动平移。点重置回到默认 26° 视角 |
| 切换镜头 | 自由视角、电影环绕、贴地跟拍、履带微距、高空俯视 |
| 切换天气 | 暴雨夜、晨雾、风雪、黄昏、雨后晴天。自动模式每 24 秒切换一次，光照与声音随之过渡 |
| 声音与界面 | `M` 开关声音，`H` 隐藏或恢复界面。底部工具栏可暂停或全屏 |

车辆沿道路纵向前进和倒退，不支持自由转向。左上角是相对起点的位移，倒车越过起点时读数为负。

<a id="inside"></a>
## 12.2 米的路为什么开不完？

沙盘的剖面固定在 **12.6 × 12.2 米**。行驶时，程序根据累计位移计算路段编号，只显示与剖面相交的街区，最多同时显示两段。旧城、十字路口、工业厂区、废弃车站、钢拱桥和林间公路依次复用。

每段路上的碎石位置由路段编号决定。倒车回到上一段，碎石仍在原处，路面上也能看到刚才驶过的履带印。向下旋转镜头，可以从沥青和人行道一路看到混凝土垫层、碎石基层、管沟填土和破碎基岩。

### 从画面找到源码

| 画面细节 | 实现入口 |
| --- | --- |
| 街区从剖面边缘滑入，越过另一端消失 | [scene.js](scene.js) 的 `stream()` 计算可见路段，[blocks.js](blocks.js) 用实例化几何搭建街景 |
| 草叶受压弯曲，驶过后逐渐抬起 | [grass.js](grass.js) 用 TSL 将风、车辆位置和行驶方向叠加到草叶顶点上 |
| 轮组转动、履带循环、泥水飞溅 | [motion.js](motion.js) 按行驶距离更新轮组和履带，[effects.js](effects.js) 计算车辙与飞溅粒子 |
| 雨滴在水面泛起彩色波纹，灯光穿过雨幕 | [scene.js](scene.js) 组合水面着色、涟漪实例和分层光锥 |
| 镜头转动时，局部声源的左右方位随之变化 | [sound.js](sound.js) 用 Web Audio 合成声音，结合立体声声像与卷积混响 |
| 整个场景装进一个 HTML | [build.mjs](build.mjs) 用 esbuild 打包脚本，将资源和解码器写入模板 |

车辆为原创艺术化模型。车身起伏、草叶形变和水花是实时视觉模拟，闪光、撞击与爆炸按预设时间线播放。

<details>
<summary><strong>开发者选读 · 重新生成美术资产</strong></summary>

日常修改场景只需运行 `npm run build`。以下操作会覆盖生成的贴图和模型，建议先保存本地修改。

安装 Python、NumPy、Pillow 和 Blender，并确保 `blender` 可从命令行调用。原始模型使用 Blender 4.3.2 制作。在完成 `npm ci` 后，从仓库根目录运行以下命令。

```sh
python surface.py
blender -b -t 5 -P armor.py
node pack.mjs
npm run build
```

[surface.py](surface.py) 生成路面贴图。[armor.py](armor.py) 创建模型，将环境光遮蔽写入顶点色，并用单独的材质表现边缘磨损。[pack.mjs](pack.mjs) 读取中间文件 `base.glb`，加入 WebP 贴图并进行 Draco 压缩。

</details>

## 运行与兼容性

- **看不到场景** · 确认打开的是构建后的 `Aftermath.html`，并检查浏览器硬件加速。默认优先使用 WebGPU，可在地址末尾加 `?gl` 强制使用 WebGL 2。
- **帧率偏低** · 加 `?lite` 关闭多重采样抗锯齿。两项可组合为 `Aftermath.html?gl&lite`。
- **小红书小工具** · 本仓库的构建命令输出浏览器单文件版。小工具适配版采用 WebGL 2、预解码模型和独立本地贴图，需单独打包。当前仓库未包含该 ZIP。

<a id="english"></a>
## English

**A 12.2-metre road you can drive forever.** AFTERMATH IV is a real-time browser diorama built with Three.js, WebGPU, TSL and Web Audio. Six street scenes scroll through a fixed cutaway. Each road segment seeds its own debris pattern, so reversing brings you back to familiar ground.

**Run locally.** With Node.js 22+ installed, follow the [build steps](#quick-start) and open the generated `Aftermath.html` in a hardware-accelerated desktop browser. The file runs offline. The repository includes the artwork, so Blender is optional.

**Controls.** Hold `W` or `S` to move along the road, or select **巡航** for cruise mode. Drag to orbit and scroll to zoom. Press `H` to hide the interface and `M` to enable sound. The scene contains flashes and sudden loud effects. Append `?gl` to force WebGL 2 or `?lite` to disable multisampling.

## License & credits

- Original code, procedural artwork and generated project assets © 2026 whs-blip and AFTERMATH contributors · [MIT](LICENSE)
- [Three.js](https://threejs.org/) · [MIT](THREE-LICENSE.txt)
- Google Draco decoder · [Apache 2.0](DRACO-LICENSE.txt)
- [felixpy/vitrine](https://github.com/felixpy/vitrine) assisted with lighting, sound and visual checks during development.
