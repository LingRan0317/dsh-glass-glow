// dsh-glass-glow · 浏览器半身（v3.5）
// 新增：上方会话头部、下方输入卡片、侧栏的「按元素尺寸生成专属位移图」折射。
//   - 静态 128px 贴图在宽卡片上会被拉伸成椭圆边带（还会压扁行距/角部伪影），改成 JS 用圆角矩形 SDF
//     按元素实际宽高生成位移图：边带固定像素宽（头部 16 / 输入卡片 30 / 侧栏 26）、向中心取样（放大），
//     再用 ResizeObserver 在尺寸变化时重建；
//   - 折射仍放在空图层上（头部注入的 data-dcu-glass-lens-layer / composer surface / sidebar ::before），
//     文字在上层不被扭曲；头部保持自身背景，不会变透明；
//   - 菜单/权限列表、确认弹窗继续走静态 40px 向内折射（34%/48% 填充、6/8px 磨砂）。
window.__ModuleLoader__.load({
  id: 'dsh-glass-glow',
  factory(require) {
    const MAP_B64 = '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';
    const CSS = `
/* ===== dsh-glass-glow v3.5 ===== */
/* 1) 轮廓：纯白细亮线（0.5px 四边一致） */
html[data-dsh-glass] body,
html[data-dsh-glass] body[data-ds-dark-theme] {
  --dsh-glass-rim-soft: color-mix(in srgb, #ffffff 24%, transparent) !important;
  --dsh-glass-rim: color-mix(in srgb, #ffffff 38%, transparent) !important;
  --dsh-glass-rim-strong: color-mix(in srgb, #ffffff 58%, transparent) !important;
  --dsh-glass-edge: inset 0 0 1px rgba(255, 255, 255, 0.12) !important;
  /* 浮层填充：菜单/权限列表 中性黑 34%；确认弹窗 中性黑 48%（更通透） */
  --dsh-glass-popover-fill: color-mix(in srgb, #0b0b0d 34%, transparent);
  --dsh-glass-dialog-fill: color-mix(in srgb, #09090b 48%, transparent);
  /* 玻璃卡片底色：中性黑（不用 catppuccin 蓝调 layer-1） */
  --dsh-glass-card: color-mix(in srgb, #0c0c0e calc(52% * var(--dsh-glass-frost, 1)), transparent) !important;
  --dsh-glass-card-raised: color-mix(in srgb, #0e0e10 calc(64% * var(--dsh-glass-frost, 1)), transparent) !important;
  --dsh-glass-card-hover: color-mix(in srgb, #121214 calc(76% * var(--dsh-glass-frost, 1)), transparent) !important;
  --dsw-menu-surface-fill: var(--dsh-glass-popover-fill) !important;
  --dsw-specific-menu: var(--dsh-glass-popover-fill) !important;
  --dsw-menu-backdrop-filter: blur(6px) saturate(130%) !important;
}
html[data-dsh-glass] body:not([data-ds-dark-theme]) {
  --dsh-glass-rim-soft: color-mix(in srgb, #64748b 16%, transparent) !important;
  --dsh-glass-rim: color-mix(in srgb, #475569 24%, transparent) !important;
  --dsh-glass-rim-strong: color-mix(in srgb, #334155 38%, transparent) !important;
  --dsh-glass-edge: inset 0 0 1px rgba(255, 255, 255, 0.4) !important;
  --dsh-glass-popover-fill: color-mix(in srgb, #ffffff 42%, transparent);
  --dsh-glass-dialog-fill: color-mix(in srgb, #ffffff 56%, transparent);
  --dsh-glass-card: color-mix(in srgb, #ffffff calc(52% * var(--dsh-glass-frost, 1)), transparent) !important;
  --dsh-glass-card-raised: color-mix(in srgb, #ffffff calc(64% * var(--dsh-glass-frost, 1)), transparent) !important;
  --dsh-glass-card-hover: color-mix(in srgb, #ffffff calc(76% * var(--dsh-glass-frost, 1)), transparent) !important;
}
/* 1b) 所有玻璃描边改细：0.5px */
html[data-dsh-glass] [data-dsh-glass-surface],
html[data-dsh-glass] [data-dsh-glass-add],
html[data-dsh-glass] [data-dsh-glass-inputbar],
html[data-dsh-glass] [data-dsh-glass-details],
html[data-dsh-glass] [data-dsh-glass-stats],
html[data-dsh-glass] [data-dsh-glass-trajectory],
html[data-dsh-glass] [data-composer-card],
html[data-dsh-glass] [data-trigger-menu],
html[data-dsh-glass] [role="dialog"][aria-modal="true"],
html[data-dsh-glass] [class*="sidebarCol"],
html[data-dsh-glass] [data-conversation-scroll] [class*="bubble"],
html[data-dsh-glass] [data-phase] header:not([class*="headerBlank"]),
html[data-dsh-glass] [role="menu"]:not([data-menu-material]) {
  border-width: 0.5px !important;
}
/* 1c) 菜单 / 设置面板的 1px outline 也降为 0.5px */
html[data-dsh-glass] [data-menu-material],
html[data-dsh-glass] [data-trigger-menu],
html[data-dsh-glass] [class*="popover"],
html[data-dsh-glass] [class*="dropdown"],
html[data-dsh-glass] [data-dsh-glass-settings] .dsm-panel-head {
  outline-width: 0.5px !important;
}
/* 2) 浮层可读性：菜单/触发菜单/下拉/列表 统一铺 44% 底色 + 12px 磨砂 */
html[data-dsh-glass] [data-menu-material],
html[data-dsh-glass] [data-trigger-menu],
html[data-dsh-glass] [role="menu"],
html[data-dsh-glass] [role="listbox"],
html[data-dsh-glass] [class*="popover"],
html[data-dsh-glass] [class*="dropdown"] {
  --dsh-glass-card-raised: var(--dsh-glass-popover-fill) !important;
  --dsw-menu-surface-fill: var(--dsh-glass-popover-fill) !important;
  --dsw-specific-menu: var(--dsh-glass-popover-fill) !important;
  --dsw-menu-backdrop-filter: blur(6px) saturate(130%) !important;
  backdrop-filter: blur(6px) saturate(130%) !important;
  -webkit-backdrop-filter: blur(6px) saturate(130%) !important;
}
/* MenuSurface 的材质层自己已有 blur(var(--dsw-menu-backdrop-filter))；根节点不再重复叠一层 */
html[data-dsh-glass] [data-menu-material] {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
/* 2b) 模态确认卡片：58% 中性黑 + 12px 磨砂 */
html[data-dsh-glass] [role="dialog"],
html[data-dsh-glass] [role="alertdialog"] {
  --dsh-glass-card-raised: var(--dsh-glass-dialog-fill) !important;
  --dsh-glass-blur: 8px !important;
  --dsw-menu-surface-fill: var(--dsh-glass-dialog-fill) !important;
}
/* 2c) 模态弹窗本体透明 + ::before 承载玻璃层（中性黑 + blur + 折射） */
html[data-dsh-glass] [role="presentation"] > [role="dialog"][aria-modal="true"] {
  background: transparent !important;
  position: relative !important;
  isolation: isolate !important;
}
html[data-dsh-glass] [role="presentation"] > [role="dialog"][aria-modal="true"]::before {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: -1 !important;
  border-radius: inherit !important;
  background: var(--dsh-glass-dialog-fill) !important;
  backdrop-filter: blur(8px) !important;
  -webkit-backdrop-filter: blur(8px) !important;
  filter: url(#dsh-liquid-refraction-strong) !important;
  pointer-events: none !important;
}
/* 2d) 模态遮罩减淡：默认 50% 黑会把背后压成一片黑，导致弹窗像实心 */
html[data-dsh-glass] [role="presentation"] > div[aria-hidden="true"]::after {
  background: rgba(0, 0, 0, 0.22) !important;
}
/* ===== 3) iOS 26 液态玻璃：边缘折射扭曲（refraction） =====
   架构：空图层上 backdrop-filter: blur(N) 磨砂 + filter: url(#dsh-liquid-refraction*) 折射。
   折射不能在 backdrop-filter 里和 blur 混用（Chromium 会渲染成中间发黑、边缘露底）。 */
/* 3a) 侧栏 / 输入卡片 / 会话头部：每个元素按实际尺寸生成专属位移图（固定像素边带，宽高比例正确），
   折射更自然、不会像静态贴图那样压扁行距或在四角出伪影 */
html[data-dsh-glass] [class*=sidebarCol]::before,
html[data-dsh-glass] [data-composer-card] > [data-dcu-glass-composer-surface] {
  backdrop-filter: blur(3px) !important;
  -webkit-backdrop-filter: blur(3px) !important;
  filter: var(--dsh-lens, none) !important;
}
/* 会话头部：注入一个空图层承载磨砂 + 折射；头部自身背景保留，文字在上层不被扭曲 */
html[data-dsh-glass] [data-phase] header:not([class*=headerBlank]) {
  position: relative !important;
  isolation: isolate !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
html[data-dsh-glass] [data-dcu-glass-lens-layer] {
  position: absolute !important;
  inset: 0 !important;
  z-index: -1 !important;
  border-radius: inherit !important;
  pointer-events: none !important;
  backdrop-filter: blur(3px) !important;
  -webkit-backdrop-filter: blur(3px) !important;
  filter: var(--dsh-lens, none) !important;
}
/* 3d) 新建会话按钮 / 添加按钮：本身带内容，只做磨砂不折射（避免文字被扭曲） */
html[data-dsh-glass] [data-dsh-glass-surface],
html[data-dsh-glass] [data-dsh-glass-add] {
  backdrop-filter: blur(3px) !important;
  -webkit-backdrop-filter: blur(3px) !important;
}
/* 3e) 消息气泡：轻磨砂（数量多，不做折射） */
html[data-dsh-glass] [data-conversation-scroll] [class*="bubble"] {
  backdrop-filter: blur(2px) !important;
  -webkit-backdrop-filter: blur(2px) !important;
}
/* 3f) 菜单/权限列表：材质层是空层 → blur(6px) + 强折射（40px，向外/凸起）；内容文字在上层不受影响 */
html[data-dsh-glass] [data-menu-material] > div[aria-hidden="true"] {
  backdrop-filter: blur(6px) saturate(130%) !important;
  -webkit-backdrop-filter: blur(6px) saturate(130%) !important;
  filter: url(#dsh-liquid-refraction-strong) !important;
}
/* 3g) 非 MenuSurface 的自定义菜单（内容直接在其中）：仅磨砂，不折射 */
html[data-dsh-glass] [role="menu"]:not([data-menu-material]) {
  backdrop-filter: blur(6px) saturate(130%) !important;
  -webkit-backdrop-filter: blur(6px) saturate(130%) !important;
}
/* 3h) 窗口最小化/被遮挡时暂停所有滤镜（恢复可见即还原，零视觉变化） */
html[data-dsh-glass][data-dsh-glass-idle] [class*="sidebarCol"]::before,
html[data-dsh-glass][data-dsh-glass-idle] [data-dcu-glass-lens-layer],
html[data-dsh-glass][data-dsh-glass-idle] [data-dsh-glass-surface],
html[data-dsh-glass][data-dsh-glass-idle] [data-dsh-glass-add],
html[data-dsh-glass][data-dsh-glass-idle] [data-composer-card] > [data-dcu-glass-composer-surface],
html[data-dsh-glass][data-dsh-glass-idle] [data-conversation-scroll] [class*="bubble"],
html[data-dsh-glass][data-dsh-glass-idle] [data-menu-material] > div[aria-hidden="true"],
html[data-dsh-glass][data-dsh-glass-idle] [role="presentation"] > [role="dialog"][aria-modal="true"]::before {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  filter: none !important;
}
`;
    return {
      inject: [],
      apply(ctx) {
        let onVisibilityChange = null;
        let lensRO = null;
        let lensMO = null;
        let lensTimer = 0;
        let lensRaf = 0;
        const lensEntries = new Map();
        const lensEls = new Set();
        const lensObserved = new WeakSet();
        const lensConf = {
          header: { bevel: 16, maxDisp: 16, radius: 14 },
          composer: { bevel: 30, maxDisp: 24, radius: 24 },
          sidebar: { bevel: 26, maxDisp: 22, radius: 20 },
        };

        // 按元素实际宽高生成位移贴图（圆角矩形 SDF，固定像素边带；向中心取样 = 放大）
        const makeLensMap = (w, h, conf) => {
          const sc = Math.max(1, w / 240, h / 240);
          const W = Math.max(40, Math.round(w / sc));
          const H = Math.max(24, Math.round(h / sc));
          const canvas = document.createElement('canvas');
          canvas.width = W;
          canvas.height = H;
          const c2d = canvas.getContext('2d');
          const img = c2d.createImageData(W, H);
          const data = img.data;
          const cx = w / 2, cy = h / 2;
          const rr = Math.min(conf.radius, w / 2, h / 2);
          const sdf = (x, y) => {
            const qx = Math.abs(x - cx) - (w / 2 - rr);
            const qy = Math.abs(y - cy) - (h / 2 - rr);
            return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr;
          };
          for (let j = 0; j < H; j++) {
            for (let i = 0; i < W; i++) {
              const x = ((i + 0.5) / W) * w;
              const y = ((j + 0.5) / H) * h;
              const depth = -sdf(x, y);
              let t = depth / conf.bevel;
              if (t < 0) t = 0; else if (t > 1) t = 1;
              const prof = (1 - t) * (1 - t);
              const e = 0.75;
              const gx = sdf(x + e, y) - sdf(x - e, y);
              const gy = sdf(x, y + e) - sdf(x, y - e);
              const gl = Math.hypot(gx, gy) || 1;
              const R = 0.5 - (gx / gl) * prof * 0.5;
              const G = 0.5 - (gy / gl) * prof * 0.5;
              const k = (j * W + i) * 4;
              data[k] = Math.max(0, Math.min(255, Math.round(R * 255)));
              data[k + 1] = Math.max(0, Math.min(255, Math.round(G * 255)));
              data[k + 2] = 128;
              data[k + 3] = 255;
            }
          }
          c2d.putImageData(img, 0, 0);
          return canvas.toDataURL('image/png');
        };

        // 把某个元素（或其父级，供 ::before 继承）绑定到专属滤镜
        const setLensVar = (el, key, w, h) => {
          if (!el || !isFinite(w) || !isFinite(h) || w < 24 || h < 16) return;
          const cw = Math.round(w), ch = Math.round(h);
          const cacheKey = key + ':' + cw + 'x' + ch;
          if (el.__dshLensKey === cacheKey) return;
          const defs = document.querySelector('#dsh-glass-refraction-svg defs');
          if (!defs) return;
          const conf = lensConf[key];
          let entry = lensEntries.get(key);
          if (!entry || entry.w !== cw || entry.h !== ch) {
            const dataUrl = makeLensMap(cw, ch, conf);
            const id = 'dsh-lens-' + key;
            const markup = '<filter id="' + id + '" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">'
              + '<feImage result="dispMap" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" href="' + dataUrl + '"/>'
              + '<feDisplacementMap in="SourceGraphic" in2="dispMap" scale="' + (conf.maxDisp * 2) + '" xChannelSelector="R" yChannelSelector="G"/>'
              + '</filter>';
            const parsed = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + markup + '</svg>', 'image/svg+xml');
            const node = document.importNode(parsed.documentElement.firstChild, true);
            if (entry && entry.node && entry.node.parentNode) entry.node.parentNode.removeChild(entry.node);
            defs.appendChild(node);
            entry = { w: cw, h: ch, node };
            lensEntries.set(key, entry);
          }
          el.style.setProperty('--dsh-lens', 'url(#' + ('dsh-lens-' + key) + ')');
          el.__dshLensKey = cacheKey;
          lensEls.add(el);
        };

        const refreshLens = () => {
          try {
            // 会话头部：注入空图层
            const header = document.querySelector('[data-phase] header:not([class*="headerBlank"])');
            if (header) {
              let layer = header.querySelector(':scope > [data-dcu-glass-lens-layer]');
              if (!layer) {
                layer = document.createElement('div');
                layer.setAttribute('data-dcu-glass-lens-layer', '');
                layer.setAttribute('aria-hidden', 'true');
                header.prepend(layer);
              }
              if (lensRO && !lensObserved.has(header)) { lensObserved.add(header); lensRO.observe(header); }
              const r = header.getBoundingClientRect();
              setLensVar(layer, 'header', r.width, r.height);
            }
            // 输入卡片
            const card = document.querySelector('[data-composer-card]');
            if (card) {
              if (lensRO && !lensObserved.has(card)) { lensObserved.add(card); lensRO.observe(card); }
              const surf = card.querySelector(':scope > [data-dcu-glass-composer-surface]');
              if (surf) {
                const r = card.getBoundingClientRect();
                setLensVar(surf, 'composer', r.width, r.height);
              }
            }
            // 侧栏（var 设在容器上，::before 继承）
            const side = document.querySelector('[class*="sidebarCol"]');
            if (side) {
              if (lensRO && !lensObserved.has(side)) { lensObserved.add(side); lensRO.observe(side); }
              const r = side.getBoundingClientRect();
              setLensVar(side, 'sidebar', r.width, r.height);
            }
          } catch (e) {}
        };

        const scheduleLens = (delay) => {
          if (lensTimer) clearTimeout(lensTimer);
          lensTimer = setTimeout(() => { lensTimer = 0; refreshLens(); }, typeof delay === 'number' ? delay : 400);
        };

        const startLens = () => {
          try {
            if (typeof ResizeObserver === 'function') {
              lensRO = new ResizeObserver(() => scheduleLens(120));
            }
            lensMO = new MutationObserver(() => scheduleLens(450));
            lensMO.observe(document.body, { childList: true, subtree: true });
            refreshLens();
            setTimeout(refreshLens, 700);
            setTimeout(refreshLens, 2000);
          } catch (e) {}
        };

        const stopLens = () => {
          if (lensTimer) { clearTimeout(lensTimer); lensTimer = 0; }
          if (lensRaf) { cancelAnimationFrame(lensRaf); lensRaf = 0; }
          if (lensRO) { try { lensRO.disconnect(); } catch (e) {} lensRO = null; }
          if (lensMO) { try { lensMO.disconnect(); } catch (e) {} lensMO = null; }
          for (const el of lensEls) {
            try { el.style.removeProperty('--dsh-lens'); delete el.__dshLensKey; } catch (e) {}
          }
          lensEls.clear();
          document.querySelectorAll('[data-dcu-glass-lens-layer]').forEach((n) => n.remove());
        };

        const mount = () => {
          if (document.getElementById('dsh-glass-glow-style')) return;
          const style = document.createElement('style');
          style.id = 'dsh-glass-glow-style';
          style.setAttribute('data-dsh-glass-glow', 'v3.5');
          style.textContent = CSS;
          document.head.appendChild(style);

          // 隐藏 SVG：静态强折射（菜单/弹窗）+ 动态专用滤镜（头部/输入卡片/侧栏）
          if (!document.getElementById('dsh-glass-refraction-svg')) {
            const holder = document.createElement('div');
            holder.id = 'dsh-glass-refraction-svg';
            holder.setAttribute('aria-hidden', 'true');
            holder.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none;';
            holder.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden"><defs>`
              + `<filter id="dsh-liquid-refraction-strong" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">`
              + `<feImage result="dispMap" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" href="data:image/png;base64,${MAP_B64}"/>`
              + `<feDisplacementMap in="SourceGraphic" in2="dispMap" scale="40" xChannelSelector="R" yChannelSelector="G"/>`
              + `</filter></defs></svg>`;
            document.body.appendChild(holder);
          }

          // 最小化/隐藏时暂停滤镜，回到前台自动恢复
          onVisibilityChange = () => {
            document.documentElement.toggleAttribute('data-dsh-glass-idle', document.hidden);
          };
          document.addEventListener('visibilitychange', onVisibilityChange);
          onVisibilityChange();

          startLens();
        };

        const unmount = () => {
          stopLens();
          const el = document.getElementById('dsh-glass-glow-style');
          if (el) el.remove();
          const svg = document.getElementById('dsh-glass-refraction-svg');
          if (svg) svg.remove();
          if (onVisibilityChange) {
            document.removeEventListener('visibilitychange', onVisibilityChange);
            onVisibilityChange = null;
          }
          document.documentElement.removeAttribute('data-dsh-glass-idle');
        };

        if (ctx && typeof ctx.effect === 'function') {
          ctx.effect(() => {
            mount();
            return unmount;
          });
        } else {
          mount();
        }
      },
    };
  },
});
