# Electron Calendar

一款基于 **Electron + React + TypeScript** 的 Windows 桌面日历应用。数据本地存储，无需联网即可使用。

## 功能特性

- 📅 **三种视图**：月视图、周视图、日视图，一键切换
- ✨ **事件管理**：创建、编辑、删除日程事件
- 🎨 **颜色标签**：蓝 / 绿 / 红 / 橙 / 紫 / 青 6 种分类
- 🔔 **系统提醒**：支持提前 15 分钟 / 1 小时 / 1 天提醒（原生系统通知）
- 🔍 **实时搜索**：按标题和描述模糊搜索事件
- 💾 **本地持久化**：SQLite 数据库存储，数据完全留在本地
- 🌙 **侧边栏**：迷你月历导航 + 本月事件统计

## 技术栈

| 层次 | 技术 |
|------|------|
| 桌面运行时 | Electron 33 |
| 前端框架 | React 18 + TypeScript |
| 构建工具 | Vite 5 + vite-plugin-electron |
| UI 组件 | Ant Design 5 |
| 样式 | Tailwind CSS v3 |
| 状态管理 | Zustand 5 |
| 本地数据库 | better-sqlite3 (SQLite) |
| 日期处理 | dayjs |
| 打包 | electron-builder 25 (NSIS) |

## 快速开始

### 前置要求

- Windows 10/11 x64
- Windows x64 独立安装的 Node.js（默认目录 `C:\Program Files\nodejs`）

首次安装或重新拉取项目后，在项目目录打开 PowerShell，运行以下命令。初始化脚本会为 Electron 安装匹配的 SQLite 模块并验证加载。

```powershell
npm.cmd ci --ignore-scripts --include=dev
npm.cmd run setup
```

### 启动应用

双击 `run-dev.bat` 即可构建并启动日历。也可以在项目目录运行以下命令。

```powershell
.\run-dev.bat
```

### 打包 Windows 安装包

双击 `build-win.bat`，生成的安装包位于 `release/` 目录。

打包可使用普通用户权限。首次打包需要联网下载 Windows 打包工具，脚本会校验 winCodeSign 压缩包并跳过 macOS 专用文件。

## 项目结构

```
electron-calendar/
├── electron/                   # 主进程
│   ├── main.ts                 # 应用入口，创建窗口
│   ├── preload.ts              # 预加载脚本，IPC 桥接（编译为 CJS）
│   ├── database.ts             # SQLite 数据库操作
│   ├── ipcHandlers.ts          # IPC 事件处理器
│   └── notificationService.ts  # 系统通知服务
├── src/                        # 渲染进程（React）
│   ├── components/             # UI 组件（Calendar / EventModal / Header / Layout）
│   ├── store/                  # Zustand 状态（日历状态 / 事件状态）
│   ├── hooks/                  # 自定义 Hook
│   ├── utils/                  # 日期、颜色工具函数
│   └── types/                  # 全局类型定义
├── docs/                       # 需求、架构、交付与测试文档
├── build/                      # 打包图标等资源
├── vite.config.ts              # Vite + Electron 构建配置
├── electron-builder.cjs  # 打包配置
├── run-dev.bat                 # 开发启动脚本
└── build-win.bat               # Windows 打包脚本
```

## 数据结构

```typescript
interface CalendarEvent {
  id: string;              // UUID
  title: string;
  startTime: number;       // Unix 时间戳（毫秒）
  endTime: number;
  description?: string;
  color: 'blue' | 'green' | 'red' | 'orange' | 'purple' | 'teal';
  reminder: 'none' | '15min' | '1hour' | '1day';
  createdAt: number;
  updatedAt: number;
}
```

## IPC 通信

渲染进程通过 `window.electronAPI` 调用主进程能力，全部为异步方法：

| 方法 | 说明 |
|------|------|
| `getEvents(start, end)` | 获取时间范围内的事件 |
| `getAllEvents()` | 获取全部事件 |
| `createEvent(event)` | 创建事件 |
| `updateEvent(id, data)` | 更新事件 |
| `deleteEvent(id)` | 删除事件 |
| `searchEvents(keyword)` | 搜索事件 |

## 数据存储

事件数据存放在：`%APPDATA%\electron-calendar\calendar.db`（SQLite 数据库）。应用首次运行时自动创建。

## 常见问题

- **双击 bat 报 "node is not recognized"**：请确认独立安装的 Node.js 位于 `C:\Program Files\nodejs`；若仍失败，请安装 Node.js 并加入 PATH。
- **双击 bat 中文乱码**：脚本已统一为纯 ASCII + UTF-8 代码页，不会再出现。
- **创建事件没反应**：请确认 preload 已正确编译为 `dist-electron/preload.cjs`（CJS 格式），ESM 格式会导致 `window.electronAPI` 未注入。

## License

MIT
