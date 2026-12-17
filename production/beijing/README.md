# 前门之夏 · 共用三维资产

[游览北京城](../../scenes/beijing/beijing-1951-v5.html) · [影片和工程](../../films/beijing-1951/README.md) · [史料地图](../../research/beijing-1950s/index.html)

## 从哪里开始看

[前门建筑与交通模型](models/Beijing.blend) 包含两座门楼、正阳桥、五牌楼、前门东站、六类商铺、三种院落和电车、自行车、三轮车、人物等零件。此文件用来选取和检查模型，商店及交通零件分开放置，不表示实际位置。选中物体后按小键盘句点可以聚焦。

[城门与城墙构件](models/CityModules.blend) 包含其他城门使用的多种楼体、外城墙段和中远景院落。屋顶、台座和细部可以分别调整。城门位置、朝向及各门使用的组件见 [fort.js](../../scenes/beijing/src/fort.js)。

[影片工程](../../films/beijing-1951/Qianmen.blend) 已按街区布置并包含相机、车辆和人物关键帧，适合直接观察成组的建筑。使用 Blender 4.5.17 LTS 制作。以正阳门城楼中心为平面原点，单位为米，X 向东，Y 向北，Z 向上。网页版的 Z 轴向南。影片只布置镜头涉及的前门街区及远景。全城数据和交互控制仍在 Three.js 工程中。

## 史料校核

| 位置 | 本次采用的资料与处理 | 仍需核实 |
|---|---|---|
| 正阳门城楼和箭楼 | [北京市文物局](https://wwj.beijing.gov.cn/bjww/362771/362772/545898/index.html)的通高与屋面材质，[城台尺寸](https://www.visitbeijing.com.cn/article/47QkWumnEJO)，以及[箭楼南面旧照](../../research/beijing-1950s/artifacts/P128.jpg)。下两排窗楣、悬挑平台、栏杆和台阶均单独建模 | 资料中 62 米与照片所见上部楼体的宽高比并不吻合。模型暂以 62 米约束基座，按照片估计上部宽度。屋脊、梁架、门洞及台阶未按全套测绘图复建 |
| 正阳桥与牌楼 | [北京中轴线刊载的资料](https://www.bjaxiscloud.com.cn/web/news/details/2006202318574510081.html)附[开间对照表](../../research/beijing-1950s/artifacts/paifang-comparison.png)。1935 年图中明间、次间、梢间宽度分别为 30、22.5、17.5 尺。按每尺 0.32 米试算，六根柱的横坐标取 ±4.8、±12、±17.6 米。桥面按[技术档案转述](https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/744041239/2026061517055186218.pdf#page=27)取 32 米 | 1936 年重建后柱高、彩画、尺制换算及轨道中心距待核。门额按传统从右向左排字，颜色与字形为示意 |
| 城门与城墙 | [张先得《明清北京城垣和城门（续）》](https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/10861804/2020090816551232929.pdf#page=53)第 47–51 页，区分外城各段。西直门的尺度参考[国家图书馆资料](https://www.nlc.cn/migrated/www.nlc.cn/newhxjy/wjsy/wjls/wjqcsy/wjd47q/201512/P020151218542976083148.pdf#page=2)。德胜门参照[西城区资料](https://www.bjxch.gov.cn/zt/jdjmpdsjd/xxxq/pnidpv949139.html)拉长瓮城。按实测图复查西便门，改在内城西南角以西，避开水道 | 对东便门瓮城的存废、永定门开口时间等，张先得和[孔庆普](https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/10853221/2020082409102444613.pdf#page=95)的记述有出入。涉及 1951 年施工次序时暂用孔庆普所记。西南角只留台基位置，残缺细节未尝试复原。部分内城建筑共用五开间构件，不能看作逐门测绘模型 |
| 前门街市 | [庆林春茶庄](../../research/beijing-1950s/artifacts/P010.jpg)与[两组电车轨道](../../research/beijing-1950s/artifacts/P029.jpg)有影像依据。车辆参考[北京公交集团](https://www.bjbus.com/home/fun_culture_history.php)和[同期照片](../../research/beijing-1950s/artifacts/P032.jpg) | 店铺方位只核至路东、牌楼以南。不能确认的匾额留白。电车涂装、车速、班次、各人衣着和声景均为创作设定，不能据此判断历史事实 |

## 再制作

现有 HTML、GLB、成片和 Blender 工程可以单独打开，无需重新生成。脚本会重建同名文件，保留手改内容时请在副本中运行。模型材质在 Blender 中使用程序化纹理，网页使用顶点色和着色器，不需要外部贴图。

从仓库根目录运行下列命令。使用其他位置的 Blender 时把 BLENDER 指向对应的命令行程序。制模脚本需要 macOS 的 Hiragino Sans GB 字体，现有模型的六个汉字已转为网格。渲染脚本默认使用 Apple Metal。后期需要 NumPy、Pillow 和 FFmpeg，也可安装 imageio-ffmpeg。

```sh
export BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
python3 production/beijing/plan.py
bash production/beijing/both.sh
npm run build -w beijing-1951
npm test -w beijing-1951
bash production/beijing/produce.sh
python3 production/beijing/sound.py
CLEAN_RENDER=1 python3 production/beijing/finish.py
python3 production/beijing/check_movie.py
```

- kit.py、district.py、life.py 和 suburban.py 生成共用模型。高精度版本保留瓦垄、木作和材质节点。GLB 版本简化细节，并使用独立的中远景模型。网页构建时将两个 GLB 压缩进同一个 HTML。
- plan.py 同时向网页版和影片提供前门商铺、院落、车轨及行人初始参数。set.py 负责影片场景，people.py 求解人物关节，film.py 写入 480 帧时间线。movie.py 从工程渲染并跳过已完成帧。修改镜头后应先移走受影响的旧帧。
- captions.py 仅用于首次制作时修复字体缺字。它按原相机投影计算牌匾范围，局部重新渲染前 240 帧。交付的工程已经包含正确的字形。重新全片渲染请使用空的帧目录，设置 CLEAN_RENDER=1 以跳过旧的局部补片。
- 4K 剧照由 poster.py 单独渲染第 146 帧，再由 still.py 调色。影片和临时帧均未放入网页发布目录。
