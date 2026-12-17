# 《北京六门》制作说明

[影片和史料](../../films/gates-1951/README.md) · [镜头工程](../../films/gates-1951/六门街景.blend)

Blender 4.5.17 LTS 工程的场景 01 至 08 是主片，09 是东便门单独镜头，10 为构件。主片 60 秒，分别在第 10、20、30、40、46、50、55 秒切镜。工程保留各自的摄影机、实例和网格。相机用米制坐标，Z 向上，每个城门以外侧为局部负 Y。东便门加镜以角楼为原点，北为正 Y。

复用上一部影片的东南角楼、城墙、五开间楼体、近景树木、人物和渲染器，以及前门工程的自行车和远景院落。本次增加外向门额、城台、带抱厦的箭楼、东便门、铁路券洞、临街铺面和近景四合院。配乐沿用城墙影片的旋律，重新编排街声和水声。加镜使用主片最后 16 秒混音，开头做短淡入。

## 重新制作

在工程根目录操作，需安装 macOS 命令行工具、Blender、Node.js、Python 3、Pillow、NumPy 和 FFmpeg。可用 FFMPEG 指明编码器路径。保留 production/beijing/models 中的 Beijing.blend 和 CityModules.blend。制作脚本会更新同名工程及成片，手工修改的文件请另存。

```sh
export BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
mkdir -p production/gates/artifacts production/walls/artifacts films/gates-1951/artifacts films/gates-1951/output
(cd production/walls && node geography.mjs)
(cd production/gates && bash compile.sh)
"$BLENDER" -b --factory-startup --python-exit-code 1 --python production/gates/make.py -- --edit
"$BLENDER" -b films/gates-1951/六门街景.blend --python-exit-code 1 --python production/gates/check_blend.py
python3 production/gates/render.py
python3 production/gates/score.py
python3 production/gates/finish.py
python3 production/gates/finish.py --bonus
python3 production/gates/check.py
```

camera.py 定义镜头、时长和取景方向。streets.py 定义建筑和街面物件。staging.py 设置单个镜头的布局。make.py 同时生成几何缓存和 .blend。手工修改 .blend 不会更新缓存。最终材质、树叶摆动、水面反射和步行动作用 Metal 补充，Blender 内预览与最终画面存在差别。石额用系统宋体繁体字面生成几何，工程内不依赖字体文件。

如只改西直门内大街和东便门，可在重新生成缓存后运行 python3 production/gates/render.py xizhi corner。未指定镜头时重渲全部片段。后期分别合成两段，保留带字与无字文件。验证脚本检查分辨率、帧数、音轨长度、两版音轨的一致性和画面跳变位置。
