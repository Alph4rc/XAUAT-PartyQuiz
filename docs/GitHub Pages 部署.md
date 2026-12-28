# 部署到 GitHub Pages

项目里的 `.github/workflows/deploy-pages.yml` 是**只能手动触发**的部署工作流。它会依次执行类型检查、单元测试、构建单文件网页，然后把 `app/dist` 发布到 GitHub Pages。

## 一、创建 GitHub 仓库

1. 登录 GitHub，点右上角 **+ → New repository**。
2. 填写仓库名，例如 `XAUAT-PartyQuiz`。
3. 选择 **Public**（免费账号的 GitHub Pages 通常要求公开仓库）。
4. **不要**勾选 “Add a README file”、“Add .gitignore”、“Choose a license”，保持空仓库。
5. 点 **Create repository**。

## 二、推送本地仓库

在 `XAUAT-PartyQuiz` 目录下执行（把 `<用户名>`、`<仓库名>` 换成自己的）：

```bash
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

如果之前已经加过 remote，用 `git remote -v` 查看，先 `git remote set-url origin <地址>` 改地址。

## 三、把 Pages 来源设为 GitHub Actions

1. 打开仓库的 **Settings → Pages**。
2. 在 **Build and deployment → Source** 选择 **GitHub Actions**。
3. 不需要选分支，不需要点保存，选完即生效。

> 如果跳过这一步，部署时会报 `Get Pages site failed` 或 `Not Found`。工作流里的 `configure-pages` 没有自动开通 Pages，因为自动开通需要用个人 PAT，不能用默认的 `GITHUB_TOKEN`。

## 四、手动运行工作流

1. 打开仓库的 **Actions** 页面。
2. 左侧选择 **Deploy quiz to GitHub Pages**。
3. 点右侧 **Run workflow**，Branch 选 `main`，再点 **Run workflow**。
4. 等待 `build` 和 `deploy` 两个 job 都显示绿色对勾。

部署完成后：

- 在 Actions 的运行记录里可以看到 `deploy` job 输出的 `page_url`。
- 也可以到 **Settings → Pages** 看 “Your site is live at …”。
- 地址通常是：

```
https://<用户名>.github.io/<仓库名>/
```

## 五、以后更新

```bash
git add .
git commit -m "更新题目或页面"
git push
```

推送后不会自动部署。需要再到 **Actions → Deploy quiz to GitHub Pages → Run workflow** 手动点一次。

如果以后想改成 push 到 `main` 就自动部署，把工作流开头的：

```yaml
on:
  workflow_dispatch:
```

改成：

```yaml
on:
  workflow_dispatch:
  push:
    branches: [main]
```

当前按需求只保留了手动触发。

## 六、常见问题

| 现象 | 处理 |
| --- | --- |
| `Get Pages site failed` / `Not Found` / `Failed to create deployment` | 到 Settings → Pages，把 Source 设为 **GitHub Actions**，然后重新运行工作流 |
| 权限不足 | 检查 Settings → Actions → General → Workflow permissions，不要是禁用状态；仓库策略不能阻止 `pages: write` |
| 部署成功但打开 404 | 确认访问的是 `https://<用户名>.github.io/<仓库名>/`，末尾带斜杠；确认 Pages 来源不是某个分支 |
| 私有仓库无法使用 Pages | 改成 Public，或使用支持私有 Pages 的付费方案 |
| 页面空白 | 打开浏览器开发者工具看控制台；正常情况下站点只有一个 `index.html`，不加载外部脚本或样式 |
| 进度没有保存 | 站点用 https 正常可用 localStorage；检查是不是浏览器禁用了站点数据，或用了无痕窗口 |

## 七、工作流做了什么

- 触发方式：只有 `workflow_dispatch`，只能在 Actions 页面手动运行。
- 权限：`contents: read`、`pages: write`、`id-token: write`。
- 并发：同一组 `github-pages` 同时只跑一个部署，不取消正在进行的部署。
- `build` job：
  - 拉代码，安装 Node 22；
  - 在 `app` 目录 `npm ci`；
  - `npm run typecheck`；
  - `npm run test`；
  - `npm run build`；
  - 确认 `dist/index.html` 非空；
  - `actions/configure-pages@v5`；
  - 把 `app/dist` 上传为 Pages 制品。
- `deploy` job：使用 `actions/deploy-pages@v4` 发布，绑定 `github-pages` 环境。

构建配置里 Vite 使用 `base: './'`，并且打成单个 HTML，所以部署在 `/<仓库名>/` 子路径下不需要改任何路径。
