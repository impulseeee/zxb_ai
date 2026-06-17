# AI学习者个人主页

一个无构建依赖的静态 AI 学习仪表盘，适合直接部署到 GitHub Pages。

## 文件结构

- `index.html`：页面结构
- `styles.css`：视觉样式与响应式布局
- `script.js`：学习路径、资源库、项目状态和每日计划交互
- `assets/ai-learning-hero.png`：使用 image2 生成的首屏主视觉

## 本地预览

直接双击 `index.html` 即可打开。也可以在当前目录启动静态服务器：

```powershell
python -m http.server 8000
```

然后访问 `http://localhost:8000`。

## 发布到 GitHub Pages

1. 将仓库推送到 GitHub。
2. 在仓库设置中打开 Pages。
3. Source 选择 `Deploy from a branch`，分支选择 `main`，目录选择 `/root`。
4. 保存后等待 GitHub Pages 完成发布。

## 可自定义内容

页面数据集中在 `script.js` 顶部：

- `learningPaths`：学习路径与进度
- `resources`：资源库条目
- `projects`：项目看板
- `dailyTasks`：每日计划

每日计划使用 `localStorage` 保存，key 为 `ai-learning-home.tasks`。
