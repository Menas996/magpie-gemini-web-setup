# magpie-gemini-web 配置记录

本仓库记录在 Magpie 里把 **Gemini Web (`gemini-web`)** 配成可读图、模型尽量对等的步骤。

**插件源码没有改动**：`plugin/` 是 npm 包 `magpie-gemini-web@0.21.7` 的原版文件（与 npm 安装包 diff 一致）。所有改动都是 Magpie / 后端的配置项。

## 做了什么

1. 让 `magpie-gemini-web` 接管 `gemini-web` provider：
   `magpie plugin use magpie-gemini-web@latest gemini-web`
2. 插件选项（代理换成自己的）：`configs/plugin-options.json`
3. 用插件自带的一键配置安装并启动本地 `gemini-web2api-go` 后端（`~/.local/share/magpie-gemini-web`），导入含 `OSID` 的 Gemini 网页 Cookie
4. 暴露模型：`gemini-4-helium`、`gemini-4-hydrogen`、`gemini-3.6-flash`、`gemini-4-neon`
5. 关闭 Helium / Hydrogen / 3.6 Flash 的思考档，避免免费账号请求 `-thinking` 被降级成 3.5 Flash-Lite
6. 后端运行时配置（见 `configs/backend-runtime-config.json`，其中没有 Cookie/密钥）：
   - `strict_model: true`，`strict_model_cooldown_min: 5`
   - `multi_turn: true`：文本/工具调用多轮续接同一会话，不再每次新开对话
   - `temporary_chat: false`：multi_turn 需要服务端保留会话，不能开临时对话
   - `auto_delete_conversation: false`：不要删掉多轮会话
   - 应用方式：`node scripts/apply-runtime-config.mjs`

## 复现步骤

1. 在 Magpie 插件市场安装 `magpie-gemini-web`（或执行 `magpie plugin add magpie-gemini-web`）。
2. 按 `configs/model-commands.txt` 执行命令；登录时用无痕窗口登录 `https://gemini.google.com/app`，从 Network 中复制 `gemini.google.com` 请求的完整 `cookie`（必须含 `OSID`），直接关闭无痕窗口（不要点退出登录）。
3. 代理：本机用的是 `http://127.0.0.1:7897`，按自己的代理修改 `proxy` 选项；后端不读系统代理/环境变量。
4. 如需修改后端运行时配置（如 `strict_model_cooldown_min`），可在本地管理面板 `http://127.0.0.1:8083/admin` 或管理接口操作；`configs/backend-runtime-config.json` 是参考值。

## 注意

- `gemini-web` 是非官方网页版转 API，Cookie 登录和自动化请求本身有 Google 服务条款风险；建议用小号，避免高频并发。
- Cookie 只保存在本机 `~/.local/share/magpie-gemini-web/gemini.db`，不要提交到 git。
- 免费账号 / 查不到档位的账号：长上下文约 9 万 token；`jSf9Qc` 档位 >1 的付费/Trial Pro 账号：约 90 万 token，超过 `max_prompt_bytes` 会转 `message.txt` 附件。
- Neon / Carbon / Argon 是付费/Ultra 模型；免费账号会被降级成 Helium，`strict_model` 会返回 429。Trial Pro 账号可能可用一段时间，但额度/权益可能被 Google 收回。
- Helium 的 `high` 思考档映射到 `gemini-4-helium-thinking`；免费账号会被降级成 3.5 Flash-Lite，所以默认关闭。
- 多轮续接只对纯文本/工具调用生效；带图片的请求后端会回退到单轮路径，仍会新开会话。多轮会话会保留在 gemini.google.com 的会话历史里（不再走临时对话）。
