# 系统架构设计 · Electron 桌面日历系统

> **架构师**：高见远（Gao）  
> **版本**：v1.0  
> **日期**：2026-06-08  

---

## 一、技术选型最终方案

| 层次 | 技术 | 说明 |
|------|------|------|
| 桌面运行时 | Electron 33+ | 主进程管理系统级能力 |
| 前端框架 | React 18 + TypeScript | 渲染进程 UI |
| 构建工具 | Vite 5 | 热更新开发，快速构建 |
| UI 组件 | Ant Design 5 | 日期选择、弹窗、表单 |
| 样式 | Tailwind CSS v3 | 原子化工具类 |
| 状态管理 | Zustand | 轻量全局状态 |
| 本地数据库 | better-sqlite3 | 主进程持久化，零依赖 |
| 打包 | electron-builder | Windows .exe/NSIS 安装包 |
| 桌面通知 | Electron Notification API | 原生系统通知 |

---

## 二、项目文件结构

```
electron-calendar/
├── package.json
├── vite.config.ts              # Vite 构建配置
├── electron-builder.config.js  # 打包配置
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
│
├── electron/                   # 主进程
│   ├── main.ts                 # 入口，创建窗口
│   ├── preload.ts              # 预加载脚本，IPC 桥接
│   ├── database.ts             # SQLite 数据库操作
│   ├── ipcHandlers.ts          # IPC 事件处理器
│   └── notificationService.ts  # 系统通知服务
│
├── src/                        # 渲染进程（React）
│   ├── main.tsx                # React 入口
│   ├── App.tsx                 # 根组件、主题提供者
│   ├── index.css               # 全局样式 + Tailwind 导入
│   │
│   ├── store/
│   │   ├── calendarStore.ts    # 日历状态（当前视图、当前日期）
│   │   └── eventStore.ts       # 事件状态（CRUD、搜索）
│   │
│   ├── types/
│   │   └── index.ts            # 全局类型定义（CalendarEvent, ViewType...）
│   │
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── AppLayout.tsx   # 整体布局容器
│   │   │   └── Sidebar.tsx     # 左侧迷你月历 + 统计
│   │   ├── Header/
│   │   │   └── Header.tsx      # 顶部导航栏（切换视图/日期/搜索）
│   │   ├── Calendar/
│   │   │   ├── MonthView.tsx   # 月视图
│   │   │   ├── WeekView.tsx    # 周视图
│   │   │   ├── DayView.tsx     # 日视图
│   │   │   └── EventChip.tsx   # 事件缩略卡片（复用）
│   │   └── EventModal/
│   │       └── EventModal.tsx  # 新建/编辑事件弹窗
│   │
│   ├── hooks/
│   │   ├── useCalendar.ts      # 日历日期计算工具 hook
│   │   └── useEvents.ts        # 事件 CRUD hook，调用 IPC
│   │
│   └── utils/
│       ├── dateUtils.ts        # 日期格式化、范围计算
│       └── colorUtils.ts       # 颜色标签工具
│
└── docs/
    ├── PRD.md
    └── ARCHITECTURE.md
```

---

## 三、数据结构

### CalendarEvent（事件）

```typescript
interface CalendarEvent {
  id: string;           // UUID
  title: string;
  startTime: number;    // Unix timestamp（毫秒）
  endTime: number;      // Unix timestamp（毫秒）
  description?: string;
  color: EventColor;    // 颜色标签枚举
  reminder: ReminderType; // 提醒设置
  createdAt: number;
  updatedAt: number;
}

type EventColor = 'blue' | 'green' | 'red' | 'orange' | 'purple' | 'teal';
type ReminderType = 'none' | '15min' | '1hour' | '1day';
type ViewType = 'month' | 'week' | 'day';
```

### SQLite 表结构

```sql
CREATE TABLE events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  start_time INTEGER NOT NULL,
  end_time INTEGER NOT NULL,
  description TEXT,
  color TEXT DEFAULT 'blue',
  reminder TEXT DEFAULT 'none',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_events_time ON events(start_time, end_time);
```

---

## 四、IPC 通信接口

### 主进程 → 渲染进程（preload 暴露）

```typescript
// window.electronAPI
interface ElectronAPI {
  // 事件 CRUD
  getEvents: (startTime: number, endTime: number) => Promise<CalendarEvent[]>;
  getAllEvents: () => Promise<CalendarEvent[]>;
  createEvent: (event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<CalendarEvent>;
  updateEvent: (id: string, data: Partial<CalendarEvent>) => Promise<CalendarEvent>;
  deleteEvent: (id: string) => Promise<boolean>;
  searchEvents: (keyword: string) => Promise<CalendarEvent[]>;
}
```

---

## 五、程序调用时序图

```mermaid
sequenceDiagram
  participant U as 用户
  participant R as React渲染进程
  participant P as Preload(IPC桥)
  participant M as 主进程
  participant DB as SQLite

  U->>R: 点击「新建事件」
  R->>R: 显示 EventModal
  U->>R: 填写表单并提交
  R->>P: window.electronAPI.createEvent(data)
  P->>M: ipcRenderer.invoke('event:create', data)
  M->>DB: INSERT INTO events ...
  DB-->>M: 返回新记录
  M-->>P: 返回 CalendarEvent
  P-->>R: Promise resolve
  R->>R: eventStore.addEvent(event)
  R->>U: 更新日历视图
```

---

## 六、依赖包清单

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "antd": "^5.21.0",
    "zustand": "^5.0.0",
    "dayjs": "^1.11.13",
    "uuid": "^11.0.0"
  },
  "devDependencies": {
    "electron": "^33.0.0",
    "vite": "^5.4.0",
    "vite-plugin-electron": "^0.28.0",
    "vite-plugin-electron-renderer": "^0.14.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.6.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "electron-builder": "^25.0.0",
    "better-sqlite3": "^11.0.0",
    "@types/better-sqlite3": "^7.6.0",
    "@types/uuid": "^10.0.0",
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0"
  }
}
```

---

## 七、有序任务列表

| # | 任务 | 文件 | 依赖 |
|---|------|------|------|
| T01 | 初始化项目结构 | package.json, tsconfig.json | - |
| T02 | 配置 Vite + Electron 插件 | vite.config.ts | T01 |
| T03 | 配置 Tailwind CSS | tailwind.config.js, postcss.config.js | T01 |
| T04 | 定义全局类型 | src/types/index.ts | T01 |
| T05 | 实现主进程入口 | electron/main.ts | T02 |
| T06 | 实现 SQLite 数据库模块 | electron/database.ts | T01 |
| T07 | 实现 IPC 处理器 | electron/ipcHandlers.ts | T06 |
| T08 | 实现系统通知服务 | electron/notificationService.ts | T05 |
| T09 | 实现 Preload 桥接 | electron/preload.ts | T07 |
| T10 | 实现 Zustand 状态管理 | src/store/*.ts | T04 |
| T11 | 实现日期工具函数 | src/utils/dateUtils.ts | T04 |
| T12 | 实现颜色工具函数 | src/utils/colorUtils.ts | T04 |
| T13 | 实现 useEvents Hook | src/hooks/useEvents.ts | T09, T10 |
| T14 | 实现 useCalendar Hook | src/hooks/useCalendar.ts | T11 |
| T15 | 实现 EventChip 组件 | src/components/Calendar/EventChip.tsx | T12 |
| T16 | 实现月视图 | src/components/Calendar/MonthView.tsx | T14, T15 |
| T17 | 实现周视图 | src/components/Calendar/WeekView.tsx | T14, T15 |
| T18 | 实现日视图 | src/components/Calendar/DayView.tsx | T14, T15 |
| T19 | 实现事件弹窗 | src/components/EventModal/EventModal.tsx | T13 |
| T20 | 实现 Header 组件 | src/components/Header/Header.tsx | T10 |
| T21 | 实现 Sidebar 组件 | src/components/Layout/Sidebar.tsx | T14 |
| T22 | 实现 AppLayout | src/components/Layout/AppLayout.tsx | T20, T21 |
| T23 | 实现根组件 App.tsx | src/App.tsx | T22, T16, T17, T18, T19 |
| T24 | 实现入口文件 | src/main.tsx, src/index.css | T23 |
| T25 | 配置 electron-builder | electron-builder.config.js | T05 |

---

## 八、共享约定

1. **IPC 频道命名**：`event:create` / `event:update` / `event:delete` / `event:getByRange` / `event:getAll` / `event:search`
2. **时间统一使用毫秒 Unix 时间戳**存储和传输，UI 层使用 dayjs 格式化展示
3. **颜色系统**：6 种预设色，每种色有对应 Tailwind 类名映射
4. **所有 IPC 调用在渲染进程都是 async/await 形式**，通过 `window.electronAPI` 访问
5. **Vite 构建输出**：渲染进程输出到 `dist/`，Electron 文件在 `dist-electron/`
