# Erbium-Issue-Portal

Erbium 问题反馈与进度查询门户前端（[issues.er.zct-studio.cn](https://issues.er.zct-studio.cn)），使用 [Astro](https://astro.build) 构建并部署于 GitHub Pages。

## Erbium 站点与仓库导航

| 项目                              | 在线地址                                                                                                                              | GitHub 仓库                                                               | 许可证                                    | 说明                                                  |
|---------------------------------|-----------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------|----------------------------------------|-----------------------------------------------------|
| **Erbium**                      | [CurseForge](https://www.curseforge.com/minecraft/mc-mods/erbium-ukm) · [Releases](https://github.com/ZCT-Studio/erbium/releases) | [ZCT-Studio/erbium](https://github.com/ZCT-Studio/erbium)               | MPL-2.0                                | Minecraft 现代键位管理模组、服务端插件与公共 API                     |
| **Erbium-Web**                  | [er.zct-studio.cn](https://er.zct-studio.cn)                                                                                      | [ZCT-Studio/erbium-web](https://github.com/ZCT-Studio/erbium-web)       | Source-Available · All Rights Reserved | Erbium 官方网站首页                                       |
| **Erbium-Wiki**                 | [wiki.er.zct-studio.cn](https://wiki.er.zct-studio.cn)                                                                            | [ZCT-Studio/erbium-wiki](https://github.com/ZCT-Studio/erbium-wiki)     | 站点保留所有权利，文章 CC BY-SA 4.0                           | Erbium 官方双语文档站                                      |
| **Erbium-Studio**               | [studio.er.zct-studio.cn](https://studio.er.zct-studio.cn)                                                                        | [ZCT-Studio/erbium-studio](https://github.com/ZCT-Studio/erbium-studio) | GNU AGPL-3.0                           | 纯本地在线图标包工坊与辅助工具                                     |
| **Erbium-Issue-Portal**（本仓库）    | [issues.er.zct-studio.cn](https://issues.er.zct-studio.cn)                                                                        | `ZCT-Studio/erbium-issue-portal`                                        | Source-Available · All Rights Reserved | 免登录 Issue 提交与进度查询前端                                 |
| **Erbium-Issue-Portal-Backend** | —                                                                                                                                 | 私有仓库                                                                    | Proprietary · All Rights Reserved      | Cloudflare Workers 后端（GitHub App / D1 审计日志 / R2 附件） |

## 核心功能

- 通过后端代理自动读取并解析 `ZCT-Studio/erbium` 仓库 `.github/ISSUE_TEMPLATE/*.yml`。
- 动态渲染 GitHub Issue Forms 字段（`markdown`、`input`、`textarea`、`dropdown`、`checkboxes`），遇未知字段明确提示且不静默丢弃。
- 必填公开显示用户名与私密邮箱 / QQ 邮箱（邮箱仅写入后端 Cloudflare D1 审计日志，绝不公开到 GitHub）。
- 支持拖拽/多选上传截图与大文件（单文件最大 50 MB，流式直传 Cloudflare R2）。
- 提供实时 Markdown 预览与一键复制备用。
- 支持输入用户名列出并选择自己的 Issue 编号、直接输入 `#编号` 查询，以及浏览器 `localStorage` 本机历史。
- 与 `Erbium-Web` 一致的双语（`zh-CN` / `en-US`）与三态主题（跟随系统 / Erbium 深色 / Er₂O₃ 浅色）。

## 本地开发

复制 `.env.example` 为 `.env`，填入 `PUBLIC_API_BASE` 与 `PUBLIC_TURNSTILE_SITE_KEY` 后运行：

```bash
npm install
npm run dev
```

构建静态产物：

```bash
npm run build
```

## GitHub Actions 部署（GitHub Pages）

仓库内 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 会在每次推送到 `main` 分支（或手动触发）时使用 Node.js 22 构建 Astro 并发布到 GitHub Pages（`public/CNAME` 已配置 `issues.er.zct-studio.cn`）。

请在 **GitHub 仓库 Settings → Secrets and variables → Actions** 中配置：

| 类型                 | 名称                          | 说明                                                                             |
|--------------------|-----------------------------|--------------------------------------------------------------------------------|
| Variable（或 Secret） | `PUBLIC_API_BASE`           | 后端 Workers 地址（末尾不要加 `/`），如 `https://erbium-issue-portal-backend.zct-studio.cn` |
| Variable（或 Secret） | `PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile Site Key                                                  |

## 许可说明

- 本仓库源码与页面内容采用 **公开源码 · 保留所有权利**（详见 [LICENSE](LICENSE)）。
- 源自 Erbium 主项目的配色变量遵循 [MPL-2.0](https://github.com/ZCT-Studio/erbium/blob/main/LICENSE.md)。
- `public/proprietary/` 下的专有美术资源遵循 [public/LICENSE.md](public/LICENSE.md)。
