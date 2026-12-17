# 城墙影片制作

[成片、镜头表与史料](../../films/walls-1951/README.md) · [Blender 工程](../../films/walls-1951/北京城墙-镜头工程.blend)

工程共 11 个场景。前十个场景按剪辑顺序排列，第十一个展示部分共用构件。默认打开东南角楼。镜头各有局部坐标，单位为米，Z 向上。全景与交互版共用城墙、道路和水系数据。正阳门城楼、箭楼、正阳桥、牌楼、部分民居和交通模型来自前门工程。东直门、角楼、城墙近景和道口构件在本目录制作。

## 修改方式

- 调整镜头时修改 camera.py。修改建筑和材质时查看 assets.py 以及上一级 beijing 目录里的 kit.py。单个镜头的布景在 layout.py。
- create.py 同时输出 Metal 几何缓存和 Blender 工程。工程保留可编辑网格、几何节点实例、相机位置、旋转和焦距。可以直接在 Blender 里改镜头并自行渲染。成片的光照、水面、雾、鸟群和行人细节由 paint.mm 和 light.metal 计算，Blender 预览会有差异。单独修改 .blend 不会自动更新 Metal 缓存。
- 离线网页从同一批制模函数导出低面数模型，保留顶点颜色。东直门、崇文门、西直门和永定门在远处切回简化楼体。两种场景的轨道位置按各自底图和构图调整。

## 重新生成

在仓库根目录运行。使用 macOS、Xcode 命令行工具、Metal、Blender 4.5.17 LTS、Node.js、Python 3、NumPy、Pillow 和 FFmpeg。后期使用系统宋体，FFmpeg 可用环境变量 FFMPEG 指定，或安装 imageio-ffmpeg。需保留 production/beijing/models 下的 Beijing.blend 和 CityModules.blend。以下命令会重写同名工程与成片，手工改动请先另存。

```sh
export BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
mkdir -p production/walls/artifacts films/walls-1951/artifacts films/walls-1951/output
(cd production/walls && node geography.mjs && bash compile.sh)
"$BLENDER" -b --factory-startup --python-exit-code 1 --python production/walls/create.py -- --edit
"$BLENDER" -b films/walls-1951/北京城墙-镜头工程.blend --python-exit-code 1 --python production/walls/check_blend.py
python3 production/walls/render.py
python3 production/walls/score.py
python3 production/walls/finish.py
python3 production/walls/check.py
```

render.py 以 3840 × 2160 渲染，每帧采样四次。中间片段保存在 films/walls-1951/artifacts。已有的 *_4k.mp4 会直接复用。改镜头后把对应片段移出缓存目录再渲染。配乐脚本按 60 秒编写，改变时长时须同步调整。仅改字幕时可运行 finish.py --existing 复用无字幕母版。check.py 完整解码三份视频，核对帧数、转场、亮度和立体声音轨。

网页独立构建，入口不变。

```sh
"$BLENDER" -b --factory-startup --python-exit-code 1 --python production/walls/create.py -- --web
npm test -w beijing-1951
```
