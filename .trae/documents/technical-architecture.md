## 1. 架构设计

```mermaid
graph LR
    A["React UI层"] --> B["状态管理 (Zustand)"]
    B --> C["生成引擎 (Canvas API)"]
    C --> D["分形树模块"]
    C --> E["递归圆模块"]
    C --> F["流场模块"]
    C --> G["随机粒子模块"]
    A --> H["配色方案系统"]
    A --> I["导出工具模块"]
    B --> J["画廊状态 (useGalleryStore)"]
    J --> K["localStorage持久化"]
    A --> L["画廊页面"]
    L --> M["瀑布流布局"]
    L --> N["大图弹窗"]
    L --> O["今日推荐"]
    L --> P["点赞系统"]
    L --> Q["复制参数"]
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite
- **样式**：TailwindCSS@3
- **状态管理**：Zustand
- **渲染引擎**：原生 Canvas 2D API
- **图标**：lucide-react
- **路由**：react-router-dom@7
- **持久化**：localStorage（画廊数据、点赞状态）
- **后端**：无（纯前端，数据存储于浏览器localStorage）

## 3. 路由定义

| 路由 | 用途 |
|-------|---------|
| / | 创作页 - 画布和参数控制 |
| /gallery | 画廊页 - 瀑布流浏览、今日推荐、大图查看 |

## 4. 目录结构

```
src/
├── components/
│   ├── Canvas/          # 画布组件
│   ├── ControlPanel/    # 参数控制面板
│   ├── ModeSelector/    # 模式选择器
│   ├── Toolbar/         # 底部工具栏（含发布按钮）
│   ├── ColorScheme/     # 配色方案选择
│   ├── Gallery/         # 画廊组件
│   │   ├── MasonryGrid.tsx     # 瀑布流布局
│   │   ├── GalleryCard.tsx     # 画廊卡片
│   │   ├── Lightbox.tsx        # 大图弹窗
│   │   ├── TodayPicks.tsx      # 今日推荐
│   │   └── PublishDialog.tsx   # 发布弹窗
│   └── Toast.tsx        # 全局提示
├── generators/          # 生成算法模块
│   ├── fractalTree.ts
│   ├── recursiveCircles.ts
│   ├── flowField.ts
│   └── randomParticles.ts
├── store/               # Zustand状态管理
│   ├── useArtStore.ts
│   └── useGalleryStore.ts
├── utils/               # 工具函数
│   ├── colorUtils.ts
│   └── exportUtils.ts
├── pages/
│   ├── Home.tsx         # 创作页
│   └── Gallery.tsx      # 画廊页
├── types/               # 类型定义
│   └── index.ts
├── App.tsx
└── main.tsx
```

## 5. 核心模块说明

### 5.1 画廊数据模型

```typescript
interface GalleryItem {
  id: string;
  title: string;
  thumbnail: string;       // base64 缩略图
  image: string;           // base64 全尺寸图
  mode: ArtMode;
  params: Record<string, number>;
  colorSchemeIndex: number;
  backgroundColorIndex: number;
  likes: number;
  liked: boolean;          // 当前用户是否已点赞
  createdAt: number;       // 时间戳
  recommendationScore: number; // 推荐算法分数
}
```

### 5.2 画廊状态管理 (useGalleryStore)

```typescript
interface GalleryState {
  items: GalleryItem[];
  additem: (item: Omit<GalleryItem, 'id' | 'likes' | 'liked' | 'createdAt' | 'recommendationScore'>) => void;
  toggleLike: (id: string) => void;
  getTodayPicks: () => GalleryItem[];
  getItemById: (id: string) => GalleryItem | undefined;
}
```

### 5.3 推荐算法

今日推荐基于加权评分公式：

```
score = likes * 0.6 + recency * 0.4
```

其中 `recency` 基于发布时间衰减：
- 24小时内发布：recency = 1.0
- 48小时内发布：recency = 0.7
- 72小时内发布：recency = 0.4
- 更早：recency = 0.1

每天基于日期种子对分数加入微量随机扰动，确保不同天推荐不完全相同。

### 5.4 缩略图捕获

发布时从Canvas元素截取：
- 缩略图：400px宽度，JPEG格式，质量0.7（降低存储占用）
- 全尺寸图：原始Canvas尺寸，PNG格式

### 5.5 复制参数功能

从画廊作品复制参数时：
1. 读取目标作品的 mode、params、colorSchemeIndex、backgroundColorIndex
2. 通过 useArtStore 批量设置参数
3. 路由跳转至创作页 "/"
4. Canvas自动重新渲染

## 6. localStorage存储策略

- Key: `gallery-items`
- 存储格式：JSON字符串
- 限制：单张缩略图约50-100KB（JPEG压缩），全尺寸图约200-500KB
- 最多保留50件作品，超出后FIFO淘汰最早的作品
- 点赞状态随作品数据一起持久化
