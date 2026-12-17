# 北京六门 · 三分钟终版

[影片与镜头表](../../../films/gates-1951/终版/README.md)　[逐门史料](../../../films/gates-1951/README.md)

## 制作顺序

复用一分钟主片中已经渲染好的八个无字镜头和各机位布景。运行前确保 [上一版工程](../README.md) 已生成 mesh.bin、各门的 .bin 场景及独立无字视频。系统要求与上一版相同，乐器声部使用 macOS 的 Core Audio 离线合成。Blender 工程需用 4.5 LTS 或兼容版本打开。

在本目录执行。重做前先另存同名文件和手工编辑内容。

```sh
export BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
mkdir -p artifacts ../../../films/gates-1951/终版
python3 director.py
python3 build.py
python3 shoot.py --proof
python3 shoot.py
bash soundbank.sh
python3 compose.py
python3 mix.py
python3 assemble.py
python3 credits.py --sample
python3 credits.py
python3 verify.py
"$BLENDER" -b --factory-startup --python-exit-code 1 --python project.py
"$BLENDER" -b ../../../films/gates-1951/终版/北京六门·镜头与剪辑.blend --python-exit-code 1 --python audit.py
```

- director.py 的 cuts 是剪辑顺序，take 建新机位，keep 复用无字片段。每个新镜头有单独的视点、目标、弧线偏移、镜头焦距和阳光方向。details.py 同步补充缓存及 Blender 布景。
- build.py 编译上一版 Metal 渲染器，增加晨昏天光、雾色及逐镜头光照。shoot.py 可以指定要重渲的镜头，例如 python3 shoot.py f03 f32。每帧采样八次。
- compose.py 生成 72 小节的配器和演奏数据。orchestra.mm 通过系统乐器库合成音色，mix.py 加入拨弦、低鼓、混响及街声后输出混音。改变片长时同步调整配乐和字幕时间。
- assemble.py 执行无损视频流拼接，credits.py 添加片头、六处地名和最后的淡出。verify.py 完整解码并核对三份交付文件。audit.py 检查 Blender 中 32 个镜头的起止时间、首中尾三帧的相机及内嵌音轨。
- Blender 工程中的 00 场景为剪辑总览，01 至 32 为各镜头，33 展示部分构件。工程不含成片字幕和后期淡出。水面、飞鸟、行人动作、环境光和调色由 Metal 与后期程序处理。手工修改 .blend 可另行渲染，脚本不会从 .blend 自动回读这些修改。
