# 纸片人男友

选一个有人设的虚拟男友，像微信一样聊天。他会回文字、发语音，偶尔还会主动发自拍。

## 跑起来

```bash
pnpm install
pnpm db:push                 # 首次运行，按 src/db/schema.ts 建 SQLite 表
cp .env.example .env.local   # 可选，不配也能看完整流程
pnpm dev
```

打开 http://localhost:3000

## 配置真实 AI

在 `.env.local` 填 MiniMax API Key：

```
MINIMAX_API_KEY=你的key
```

- **对话**：`MiniMax-M3`，走 Anthropic 兼容接口（M4 强制 thinking，聊天太慢）
- **语音**：`speech-2.8-turbo`，四个角色用不同系统音色（温润青年 / 冷淡学长 / 青年大学生 / 抒情男声）
- **生图**：`MiniMax-H3-Image-Highspeed`，端点 `/v1/images/generations`，返回 `data[0].url`。实测约 7-10 秒。超时设 600 秒——官方文档说明超时/断连仍会计费且不支持幂等，设短了重试会重复扣费

没配 Key 时自动进入**演示模式**：文字是预设回复，语音用浏览器 SpeechSynthesis 朗读，图片显示占位图。三个 API 接口照常调用，方便验证前后端链路。

## 结构

```
src/
├── app/api/{chat,tts,image}/route.ts   # 三个 AI 接口
├── app/api/{history,messages}/route.ts # 聊天记录读写
├── components/                         # 角色选择、聊天、气泡、语音、图片预览
├── context/ChatContext.tsx             # 全局状态 + 发送流程
├── data/characters.ts                  # 四个人设 + 系统提示词
├── db/                                 # Drizzle schema、连接单例、查询
├── drizzle.config.ts                   # 指向 data/chat.db
├── lib/                                # MiniMax 封装、演示模式假数据
├── types/chat.ts
└── utils/                              # 回复解析、TTS 文本清理
```

## 几个实现细节

- 用户消息先进界面，显示"正在输入"，拿到回复后**文字先出，语音和图片并行生成**
- `[IMAGE: 描述]` 由 LLM 自主决定是否输出；最近 8 条里已有 2 张图时，接口追加指令禁止再发
- TTS 前会清掉括号、标记和特殊符号，避免把 `[IMAGE: ...]` 念出来
- 聊天记录存本地 SQLite（`data/chat.db`，Drizzle + better-sqlite3），每个角色一个会话，刷新/重开自动恢复；「重新开始」清空该角色记录
- 消息按 id upsert：图片/语音占位先入库，生成完用同一个 id 覆盖更新，中途刷新不会留下永远转圈的占位图
- MiniMax 音频/图片 URL 有效期 24 小时，过期后读取历史时自动降级：语音气泡隐藏，图片显示占位 + 「图片加载失败」
- 音色 ID 用的是 Speech 2.8 的新版系统音色；规格书里的 `*_bigtts` 是旧版 ID，新版接口不认
- LLM 只回 `[IMAGE: ...]` 不给正文时，不产生文字/语音气泡，只发图；标记不会漏进聊天气泡
- 生图失败时接口返回 `failed: true`，前端显示占位图 + 「图片加载失败」提示
