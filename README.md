# dsh-glass-glow

给 DeepSeek Harness + Codex UI 的毛玻璃做「白色细亮边 + iOS 26 液态玻璃边缘折射」，并修复清透材质下浮层透明、浮层偏蓝/不透明、模糊异常的问题。


## 安装

**插件市场**：在 DSH 插件市场搜索 **Glass Glow · 液态玻璃** 一键安装（上架后）。

**手动安装**（Release 资产）：

```sh
dsh plugin --profile desktop add https://github.com/LingRan0317/dsh-glass-glow/releases/download/v3.5.0/dsh-glass-glow-3.5.0.tgz
```

> profile 名按你的 DSH 环境填写（DSH Desktop 为 `desktop`，Web 版为 `web`）。

## 当前版本 v3.5（上下两个大框也加上折射：按元素尺寸动态生成）

### 本轮改动

之前上下两个大框（会话头部 / 输入卡片）只有磨砂、没有折射，是因为静态 128px 贴图在宽卡片上会被拉伸（边带变椭圆、行距被压扁）。本版改为 **JS 按元素实际宽高生成专属位移图**：

- 圆角矩形 SDF + 固定像素边带（头部 16px、输入卡片 30px、侧栏 26px、圆角 14/24/20）；
- 向中心取样（放大），位移峰值 16 / 24 / 22px；**边带随真实尺寸走，不会在角部采到元素外**；
- `ResizeObserver` 监听尺寸变化重建贴图，`MutationObserver` 在 React 重挂载后补回图层（流式输出时防抖，不会频繁重算）；
- 折射仍然只在**空图层**上跑，文字在上层保持清晰：
  - 会话头部：JS 注入 `data-dcu-glass-lens-layer` 空层（头部自身背景保留，不变透明）；
  - 输入卡片：codex 的 composer surface 空层；
  - 侧栏：`::before`（`--dsh-lens` 变量设在容器上）；
- 菜单 / 权限列表、确认弹窗：仍用静态 40px 向内折射（已确认可见）。

### 各元素现状

| 对象 | 玻璃层 | 磨砂 | 折射 |
|---|---|---|---|
| 权限列表 / 菜单 | MenuSurface 材质层 | 6px / 130% | ✅ 40px 向内 |
| 确认弹窗 | `::before` | 8px | ✅ 40px 向内 |
| 会话头部（上方大框） | 注入空图层 | 3px | ✅ 动态 16px 边带 / 16px 位移 |
| 输入卡片（下方大框） | composer surface | 3px | ✅ 动态 30px 边带 / 24px 位移 |
| 侧栏 | `::before` | 3px | ✅ 动态 26px 边带 / 22px 位移 |
| 新建会话/添加按钮 | 元素自身 | 3px | — |
| 消息气泡 | 元素自身 | 2px | — |

### 通透度与轮廓（保留）

- 菜单：中性黑 `#0b0b0d` 34% + 6px 磨砂；确认弹窗：`#09090b` 48% + 8px + 遮罩 22%；
- 轮廓：纯白 `rim-soft / rim / rim-strong` = 24% / 38% / 58%，0.5px 四边一致（浅色石板灰白 16/24/38）；
- 卡片底色：中性黑 `#0c0c0e / #0e0e10 / #121214`；
- 窗口最小化/隐藏时暂停全部滤镜（`data-dsh-glass-idle`）。

## 调参（改 `client.js` 后重启 DSH）

| 想要的效果 | 改哪里 |
|---|---|
| 菜单折射强度 | SVG 中静态滤镜 `scale="40"` |
| 大框折射强度 | `lensConf` 里 `maxDisp`（头部 16 / 输入卡片 24 / 侧栏 22）；`bevel` 控制边带宽度 |
| 菜单更透/更实 | `--dsh-glass-popover-fill`（34%） |
| 确认弹窗更透/更实 | `--dsh-glass-dialog-fill`（48%） |
| 磨砂 | 菜单 6px、弹窗 8px、大面板 3px、气泡 2px |

## 卸载

`plugin_manager remove_bundle dsh-glass-glow`，重启后完全恢复原样。
