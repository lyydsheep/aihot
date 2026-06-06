# 每日科技观察 - 页面布局重设计

## 背景

当前页面使用三列网格布局（AI动态 | 技术周刊 | GitHub趋势+Builder动态），存在核心问题：

- **列高失衡**：AI动态9条、GitHub趋势16条、技术周刊仅3条，三列高度悬殊
- **Builder位置不当**：隐藏在右侧列底部，与内容层级不匹配
- **信息密度不均**：GitHub 16条纯文字列表沉闷，周刊仅3条显得稀疏

## 目标

1. 彻底消除列高不平衡，每块内容高度独立
2. Builder 动态提升到头条下方，做成横向滑动卡片
3. 提升整体可读性和视觉层次

## 新布局结构（从上到下）

```
┌──────────────────────────┐
│         Masthead         │  报头：标题 + 日期
├──────────────────────────┤
│         Hero             │  头条：大标题 + 编辑导语（首字下沉）
├──────────────────────────┤
│      Builder 动态        │  横向滑动卡片，CSS Scroll Snap
├──────────────────────────┤
│       AI 动态            │  横向滑动卡片，顶部色条区分
├──────────────────────────┤
│  技术周刊  │  GitHub趋势  │  双列并排
└──────────────────────────┘
```

## 详细设计

### 1. 布局架构

- 移除 `grid-template-columns: 44fr 30fr 26fr` 三列网格
- 改为全宽分段式：每个栏目 `display: block`，占满容器宽度
- 容器 `max-width: 1280px`，居中，左右 padding

### 2. Builder 动态

- **位置**：Hero 下方，所有内容区上方
- **容器**：`overflow-x: auto` + `scroll-snap-type: x mandatory`
- **卡片**：
  - 紧凑引用风格，`min-width: 200px`，`max-width: 260px`
  - 左边框 `border-left: 3px solid #b8860b`
  - 内容：作者名 → 引用文字 → "→ 查看原文" 链接
  - `scroll-snap-align: start` 吸附
- **滚动提示**：区头标注 "← 滑动查看更多 →"

### 3. AI 动态

- 同样改为横向卡片，`min-width: 220px`，`max-width: 280px`
- 顶部色条 `border-top: 2px solid #b8860b`
- 内容：标题（加粗）+ 摘要（小字）
- `scroll-snap-align: start`

### 4. 技术周刊 + GitHub 趋势

- 双列并排：`display: flex`，各占 50%
- **技术周刊**：保持竖排列表，简洁
- **GitHub 趋势**：双列小网格卡片
  - `flex-wrap: wrap`，每个卡片 `flex: 0 0 calc(50% - 4px)`
  - 内容：仓库名（加粗）+ 一句话描述 + ⭐ 数量
  - 背景白色，边框 `#e8e4d8`

### 5. 排版优化

- 统一字体：`'Noto Serif SC', Georgia, serif`（style.css 已引入，template.js 未使用）
- Hero 编辑导语：首字下沉效果（`float: left` + 大字号首字）
- 标题字号梯度：Hero > Section > Item
- 区头标签：`font-size: 0.65rem`，`letter-spacing: 0.15em`，金色

### 6. 移动端适配

- 卡片 `min-width` 在小屏降低（media query）
- 技术周刊 + GitHub 双列在 `< 640px` 变单列堆叠
- Builder 和 AI 动态卡片宽度自适应

### 7. 配色

- 保持现有配色：ink `#1a1a1a`，gold `#b8860b`，bg `#f5f0e8`，paper `#faf7f2`
- 卡片边框统一 `#e0dbc8` / `#e8e4d8`

## 实现范围

### 需修改的文件

| 文件 | 改动 |
|------|------|
| `src/generator/template.js` | 重写 `BASE_CSS` 和 `renderNewspaper()` |
| `public/style.css` | 微调（如需） |

### 不需修改的文件

- `server.js` — 逻辑不变
- `src/llm/prompt.js` — JSON 结构不变
- `src/llm/parser.js` — 无变化
- `src/fetcher/` — 无变化
- `src/publisher/github.js` — 无变化

### 实现顺序

1. 重写 `BASE_CSS`（布局 + 卡片 + 双列 + 响应式）
2. 重写 `renderNewspaper()`（HTML 结构）
3. 更新 `buildFallbackHtml()` 适配新结构
4. 本地验证（生成测试 HTML 并浏览器查看）
5. 部署验证（push 到 GitHub，确认 Vercel 渲染正常）
