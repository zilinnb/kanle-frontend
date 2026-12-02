# kanle-frontend

「看了」朋友圈风格个人博客的 **Next.js 前端独立仓库**。

后端 API、MySQL、上传文件、音乐代理等仍然独立部署在服务器上，本仓库只负责页面、SSR/ISR、后台管理界面和静态资源。

```text
浏览器
  ├─ 页面 / SSR / 静态资源 ──> EdgeOne / Vercel / Node（本仓库）
  └─ /api、/uploads、音视频 ──> admin.kanle.net（后端）
```

## 技术栈

- Next.js 16（App Router / SSR / ISR）
- React 19
- TypeScript
- Tailwind CSS v4
- Zustand
- pnpm

## 当前功能

- 朋友圈式首页动态流
- 文章列表与文章详情
- 动态详情
- 归档时间线
- 豆瓣影单 / 书影音
- 友链、友圈、通知
- 评论、点赞、分享
- 后台管理界面 `/admin`
- 站点设置 `/admin/settings`
- 夜间模式
- 文章自动生成章节目录
- **简约模式开关**（后台 → 网站设置 → 侧栏样式）
  - 开启：左右小球 Dock + 悬停展开 + 点击固定 + 全部展开
  - 关闭：传统左右侧栏
  - 首页、归档、文章详情、动态详情全局生效
- 文章页章节目录小球（跟随简约模式）
- 文章正文图片 700ms 渐隐加载
- 全宽滚动容器 + 固定圆角遮罩
- 底部评论操作栏 Portal 到 body，避免被滚动遮罩裁切

## 环境变量

复制 `.env.example` 为 `.env.local` 进行本地开发：

```bash
cp .env.example .env.local
```

关键变量：

```dotenv
NEXT_PUBLIC_API_URL=https://admin.kanle.net/api
NEXT_PUBLIC_BACKEND_ORIGIN=https://admin.kanle.net
BACKEND_URL=https://admin.kanle.net
NEXT_PUBLIC_SITE_URL=https://kanle.net
REVALIDATE_SECRET=与后端保持一致
```

本地开发示例：

```dotenv
NEXT_PUBLIC_API_URL=/api
BACKEND_URL=http://127.0.0.1:4000
NEXT_PUBLIC_SITE_URL=http://localhost:3003
REVALIDATE_SECRET=kanle-revalidate
```

`.env.production` 只包含公开地址和占位 secret，不包含 JWT、数据库密码等敏感信息。

## 本地开发

要求 Node.js 20+、pnpm 9+。

```bash
pnpm install
pnpm dev
```

默认访问：

```text
http://localhost:3000
```

## 生产构建

```bash
pnpm build
pnpm start
```

产物为 Next.js standalone，静态资源由 `scripts/copy-standalone-static.js` 复制到 standalone 目录。

## 部署到 EdgeOne

1. 在 EdgeOne Makers / Pages 导入本仓库。
2. 框架选择 `Next.js`。
3. 根目录 `/`。
4. 构建命令 `pnpm build`。
5. 输出目录保持默认，**不要**改成 `out`，本项目不是静态导出。
6. 在环境变量面板填写上面 `.env.example` 的值；如果面板不可用，使用仓库根目录的 `.env.production`。

后端 CORS 需要放行前端域名，并允许 `visitorId` cookie。

## 后台

```text
/admin
```

站点设置：

```text
/admin/settings
```

## 仓库

- Gitee: <https://gitee.com/ziln_cn/kanle-frontend>
- 后端仓库: <https://gitee.com/ziln_cn/kanle>

## License

MIT
