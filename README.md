# XAUAT-PartyQuiz：党课五大板块刷题网页 + 打印讲义

按考纲五个板块整理的党课结业考试复习材料：

1. 党章
2. 党史
3. 党团基础知识
4. 长征精神
5. 二十届五中全会相关时政

包含两个成品：

- `release/党课刷题.html`：单文件刷题网页，双击即可离线使用，不需要安装、不需要联网、没有后端。
- `print/党课结业考试复习资料（考纲五大板块·打印版）.pdf`：A4 打印讲义，另有同名 `.docx` 和 `.md` 源稿。

## 网页功能

- 五个板块自由勾选，题型（填空 / 单选 / 多选 / 客观简答 / 主观论述）可筛选
- 知识点卡片背诵，按板块过滤、按关键词搜索
- 填空题按空判分，单选、多选按选项内容判分，选项可乱序
- 客观简答、主观论述先自己作答，再看参考答案和要点，自评「答对 / 需复习」
- 错题本、收藏、只练错题、只练未做、只练收藏
- 按板块和题型的首答正确率统计
- 答题记录、错题、收藏、主观题草稿只保存在本机浏览器 localStorage
- 手机宽度自适应

## 直接使用

双击 `release/党课刷题.html`，用浏览器打开即可。整个网页只有这一个 HTML 文件，断网也能做。

## 开发

需要 Node.js 18 以上。

```bash
cd app
npm install
npm run dev        # 本地开发
npm run typecheck  # TypeScript 类型检查
npm run test       # 单元测试（Vitest）
npm run build      # 打包单文件到 app/dist/index.html
```

打包后把 `app/dist/index.html` 复制为 `release/党课刷题.html`。

## 部署到 GitHub Pages

仓库自带 `.github/workflows/deploy-pages.yml`，**只能在 Actions 页面手动触发**。它会跑类型检查、单元测试、构建单文件网页，然后把 `app/dist` 发布到 GitHub Pages。

第一次使用：

1. 在 GitHub 新建空仓库（建议 Public）。
2. 本地推送：`git remote add origin https://github.com/<用户名>/<仓库名>.git`，然后 `git push -u origin main`。
3. 仓库 **Settings → Pages → Build and deployment → Source** 选 **GitHub Actions**。
4. 仓库 **Actions → Deploy quiz to GitHub Pages → Run workflow** 手动运行。

之后每次更新推送代码，再手动运行一次工作流即可。详细步骤和常见问题见 [`docs/GitHub Pages 部署.md`](docs/GitHub%20Pages%20部署.md)。

## 目录结构

```
XAUAT-PartyQuiz/
  README.md
  .gitignore
  app/                         Vite + React + TypeScript 前端
    src/
      App.tsx                  页面与状态
      types.ts                 板块、知识点、五种题型类型
      data/
        sections.json          五个板块
        knowledge.json         47 张知识点卡片
        questions.json         170 道题
      lib/
        normalize.ts           填空/选择判分、简答关键词
        session.ts             过滤、抽题、统计
        storage.ts             localStorage 读写与容错
      components/              题目、知识点、错题本、统计等组件
      assets/fonts/            霞鹜文楷子集（woff2）和 OFL 许可
      styles.css
    scripts/subset-font.py     重新生成字体子集
  print/                       打印版 md / docx / pdf
  release/                     构建好的单文件网页
  docs/                        题库来源和筛选说明
```

## 数据

当前题库 170 道：

| 来源 | 题量 | 说明 |
| --- | ---: | --- |
| CCNU 题库筛选 | 60 | 单选、多选、简答、论述，只保留考纲内条目 |
| TJU 题库筛选 | 41 | 选择题、填空题、简答题，剔除校史校情和无关时政 |
| 课堂讲义补充 | 69 | 党团、长征精神、二十届五中全会及考纲新增条目 |

按题型：填空 32、单选 68、多选 31、客观简答 27、主观论述 12。

### JSON 字段

`sections.json`：`id`、`name`、`short`、`color`、`questionCount`。

`knowledge.json`：`id`、`section`、`title`、`tags`、`content`（Markdown）、`examTips`、`lecture`（对应党课的讲次、主题、主讲人、职位；团章补充卡片为 `null`）。

`questions.json` 公共字段：`id`、`section`、`type`、`stem`、`explanation`、`source`、`difficulty`。

- `fill`：`blanks: string[][]`，每个空可放多个等价答案，题干用 `____` 表示空位。
- `single` / `multiple`：`options: {key, text}[]`、`answer: string[]`。
- `short`：`referenceAnswer`、`keyPoints: string[]`。
- `essay`：`referenceAnswer`、`outline: string[]`、`scoringPoints: string[]`。

`source` 取值：`tju`、`ccnu`、`class`。

### 修改题目

直接编辑 `app/src/data/questions.json` 或 `knowledge.json`，然后重新 `npm run build` 并更新 `release/党课刷题.html`。题型和板块 id 要和 `types.ts` 中保持一致。

## 字体

网页字体是[霞鹜文楷 LXGW WenKai](https://github.com/lxgw/LxgwWenKai) v1.530，采用 SIL Open Font License 1.1，许可全文在 `app/src/assets/fonts/OFL.txt`。

为了保持单文件离线可用，只把当前界面和题库用到的字符打成两个 WOFF2 子集（Regular 和 Medium）内嵌进 HTML。如果新增题目或界面文字里出现了新的汉字，重新生成子集：

```bash
pip install fonttools brotli
python app/scripts/subset-font.py   --regular /path/to/LXGWWenKai-Regular.ttf   --medium /path/to/LXGWWenKai-Medium.ttf
npm --prefix app run build
```

字体源文件可从 LXGW WenKai 的 GitHub Releases 下载，不放进仓库。

## 说明

- 样卷来自其他学校，只筛选了与本校考纲五大板块一致的内容；外校校名、校史校情、无关时政和已过时表述都剔除了。
- 题库不是官方答案。如与老师课件、现行党章团章有出入，以官方材料为准。
- PKU 的 `pkuccpexamquiz1` 目录只有前端代码，没有题库和知识点数据，只作为界面参考，没有从中取题。
- 更详细的来源、筛选规则和取舍见 `docs/题库来源与筛选说明.md`。
- 各节党课主讲人的核对过程、更正说明和来源链接见 `docs/党课主讲核对.md`。
