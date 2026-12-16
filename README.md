# 3D动画

项目涵盖写实、科幻等不同题材的三维动画和可交互场景。影片与交互场景分开保存，制作偏好和交付约定见 [AGENTS.md](AGENTS.md)。

[在线浏览](https://mefive.github.io/3d-animation/) · [GitHub 仓库](https://github.com/mefive/3d-animation)

本仓库使用 npm Workspaces 管理交互场景。各场景有独立的包名、版本、依赖和发布产物，根项目负责统一安装和批量执行命令。

| 场景 | npm 工作区 | 离线入口 | 说明 |
| --- | --- | --- | --- |
| 与罗摩相会 | `rama-encounter` | [打开网页](scenes/rama/rama.html) | [操作与接入](scenes/rama/README.md) |
| 秦始皇陵 · 地宫 | `qin-underworld` | [打开网页](scenes/qin/qin.html) | [操作与接入](scenes/qin/README.md) |

打开根目录的 [index.html](index.html) 可选择场景。单独复制网页时，请使用上表中相应的离线入口。

## GitHub Pages 自动部署

1. 在 GitHub 新建空仓库，例如 `3d-animation`。使用 GitHub Free 时需选公开仓库，所有人都能查看提交的源码和素材。已有本地项目时，新仓库无需初始化 README、许可证或 .gitignore。
2. 打开仓库的 **Settings → Pages**，将 **Build and deployment → Source** 设为 **GitHub Actions**。本项目已有工作流，无需另选模板。如果空仓库还没有此选项，可先推送代码再设置。
3. 将本项目连同 `.github/workflows/pages.yml` 推送到该仓库的 `main` 分支。在 **Actions → 发布场景网站** 查看进度和部署网址。若首次推送时尚未启用 Pages，设置好后点 **Run workflow**，选 `main` 重新运行。

此后，每次推送到 `main` 都会自动安装依赖、构建两个场景、上传 `dist/pages/` 并发布。仅在本地保存文件不会触发部署。项目站点默认地址为 `https://用户名.github.io/仓库名/`，在末尾追加 `rama/` 或 `qin/` 可直接打开对应场景。

在本地运行 `npm run build:pages` 生成网站。运行 `node scripts/test-pages.mjs` 可在 Chrome 内模拟项目站点的子目录，检查桌面和手机入口。新增场景时，更新首页链接及 `scripts/pages.mjs` 的海报清单。

## 目录与职责

```text
├── index.html                 当前的场景入口
├── package.json               工作区清单及批量命令
├── package-lock.json          仓库共用的依赖锁定文件
└── scenes/
    ├── qin/                   秦始皇陵 · 地宫
    │   ├── assets/            封面与备用图片
    │   ├── src/               三维场景、导览与界面
    │   ├── tests/             浏览器测试和截图脚本
    │   └── qin.html           可直接打开的离线网页
    └── rama/
        ├── package.json       独立版本与发布文件清单
        ├── src/               场景、界面、着色器
        ├── tests/             物理、交互、发布包测试
        ├── previews/          实机截图
        ├── build.mjs          生成离线网页
        ├── package.mjs        制作版本化的 ZIP 和 TGZ
        ├── embed.js           对外提供的嵌入接口
        ├── embed.d.ts         类型声明
        ├── rama.html          可直接打开的离线网页
        ├── dist/              静态站点部署目录，构建时生成
        └── artifacts/         按版本归档的发布包，打包时生成
```

## 常用命令

建议使用 Node.js 22.15 以上版本和 npm 10。先在根目录执行 `npm ci`。制作和验证 ZIP 需要系统提供 `zip`、`unzip`。浏览器测试默认使用 macOS 的 Chrome，可用环境变量 `CHROME_PATH` 指向其他安装位置。

| 目的 | 在仓库根目录运行 |
| --- | --- |
| 监听罗摩源码，修改后自动构建 | `npm run dev -w rama-encounter` |
| 只构建秦陵地宫 | `npm run build -w qin-underworld` |
| 测试秦陵地宫 | `npm test -w qin-underworld` |
| 打包秦陵地宫 | `npm run package -w qin-underworld` |
| 只构建罗摩 | `npm run build -w rama-encounter` |
| 运行罗摩默认测试 | `npm test -w rama-encounter` |
| 打包罗摩 | `npm run package -w rama-encounter` |
| 打包并验证离线安装和嵌入 | `npm run test:package -w rama-encounter` |
| 批量构建、测试或打包 | `npm run build`、`npm test`、`npm run package` |

进入 `scenes/rama/` 后可以省略 `-w rama-encounter`。开发时打开 `scenes/rama/rama.html`，构建完成后刷新页面。

## 独立发布

1. 发布新版本时，在根目录执行 `npm version patch -w rama-encounter --no-git-tag-version`，按实际改动选择版本级别。只有目标包的版本发生变化。把该包清单和根锁定文件一起保存。
2. 执行 `npm run test:package -w rama-encounter`。打包会重新构建网页并运行物理测试，然后在临时目录验证生成的文件。
3. **静态网站**可直接部署 `scenes/rama/dist/`，也可以解压 `artifacts/` 下的 ZIP 后部署。网页文件名为 `rama.html`。如需通过站点根地址访问，请将默认首页设为 `rama.html`。
4. **npm 分发**可在其他项目直接安装本地 `.tgz`。向仓库发布前，确认包名、目标 registry 和账号权限。在根目录执行 `npm publish ./scenes/rama/artifacts/rama-encounter-1.0.0.tgz --dry-run` 预演，文件名随版本调整。正式发布时使用同一份已验证的文件并去掉 `--dry-run`。

构建、测试、打包命令均不会向外发布。根项目没有批量发布命令。

## 新增场景

在 `scenes/` 下新建目录，添加独立的 `package.json`，设置唯一包名和初始版本。使用该包自己的 `build`、`test` 和 `package` 脚本管理产物，在根目录运行 `npm install` 更新锁定文件。每个场景只依赖自己声明的包，避免直接导入其他场景的源码。出现实际共用的代码后，可将它提取到 `packages/` 并把 `packages/*` 加到工作区清单中。
