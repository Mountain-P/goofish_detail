// Inject page-world interceptor
const s = document.createElement('script');
s.src = chrome.runtime.getURL('injected.js');
s.onload = () => s.remove();
(document.head || document.documentElement).prepend(s);

window.addEventListener('__goofishDetail__', (e) => {
  try { renderPanel(e.detail); } catch (_) {}
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtTs(ms) {
  if (!ms) return '—';
  const d = new Date(Number(ms));
  return d.toLocaleString('zh-TW', { timeZone: 'Asia/Shanghai' });
}

function fmtDate(str) {
  return str || '—';
}

function yuan(v) {
  return v != null ? `¥${v}` : '—';
}

function pct(v) {
  return v != null ? `${v}` : '—';
}

// ─── Panel renderer ──────────────────────────────────────────────────────────

function renderPanel(apiResp) {
  if (document.getElementById('gf-detail-panel')) return; // already rendered

  const item   = apiResp?.data?.itemDO   || {};
  const seller = apiResp?.data?.sellerDO || {};
  const remark = seller.remarkDO || {};

  const rows = [
    { section: '商品資訊' },
    { label: '上架日期',   value: fmtDate(item.GMT_CREATE_DATE_KEY) },
    { label: '瀏覽次數',   value: item.browseCnt != null ? `${item.browseCnt} 次` : '—' },
    { label: '收藏人數',   value: item.collectCnt != null ? `${item.collectCnt} 人` : '—' },
    { label: '想要人數',   value: item.wantCnt != null ? `${item.wantCnt} 人` : '—' },
    { label: '已售數量',   value: item.soldCnt != null ? `${item.soldCnt} 件` : '—' },
    { label: '庫存數量',   value: item.quantity != null ? `${item.quantity} 件` : '—' },
    { label: '原價',       value: yuan(item.originalPrice) },
    { label: '運費',       value: item.transportFee ? yuan(item.transportFee) : '免運' },
    { label: '商品狀態',   value: item.itemStatusStr || '—' },

    { section: '賣家資訊' },
    { label: '賣家城市',   value: seller.city || '—' },
    { label: '注冊時間',   value: fmtTs(seller.registerTime) },
    { label: '注冊天數',   value: seller.userRegDay != null ? `${seller.userRegDay} 天` : '—' },
    { label: '在售商品',   value: seller.itemCount != null ? `${seller.itemCount} 件` : '—' },
    { label: '已賣商品',   value: seller.hasSoldNumInteger != null ? `${seller.hasSoldNumInteger} 件` : '—' },
    { label: '最後在線',   value: seller.lastVisitTime || '—' },
    { label: '24h回覆率',  value: pct(seller.replyRatio24h) },
    { label: '平均回覆',   value: seller.replyInterval || '—' },
    { label: '好評 / 差評', value: `${remark.sellerGoodRemarkCnt ?? '—'} / ${remark.sellerBadRemarkCnt ?? '—'}` },
  ];

  // Build HTML
  let html = '';
  for (const r of rows) {
    if (r.section) {
      html += `<div class="gf-section">${r.section}</div>`;
    } else {
      html += `
        <div class="gf-row">
          <span class="gf-label">${r.label}</span>
          <span class="gf-value">${r.value}</span>
        </div>`;
    }
  }

  const panel = document.createElement('div');
  panel.id = 'gf-detail-panel';
  panel.innerHTML = `
    <div id="gf-header">
      <span>📦 閒魚詳情增強</span>
      <button id="gf-toggle" title="收起/展開">▼</button>
    </div>
    <div id="gf-body">${html}</div>
  `;

  injectStyles();
  document.body.appendChild(panel);

  // Toggle collapse
  let collapsed = false;
  document.getElementById('gf-toggle').addEventListener('click', () => {
    collapsed = !collapsed;
    document.getElementById('gf-body').style.display = collapsed ? 'none' : 'block';
    document.getElementById('gf-toggle').textContent = collapsed ? '▲' : '▼';
  });

  // Drag support
  makeDraggable(panel, document.getElementById('gf-header'));
}

// ─── Styles ───────────────────────────────────────────────────────────────────

function injectStyles() {
  if (document.getElementById('gf-styles')) return;
  const style = document.createElement('style');
  style.id = 'gf-styles';
  style.textContent = `
    #gf-detail-panel {
      position: fixed;
      top: 80px;
      right: 20px;
      z-index: 99999;
      width: 280px;
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0,0,0,.15);
      font-family: -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
      font-size: 13px;
      color: #333;
      user-select: none;
    }
    #gf-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 14px;
      background: linear-gradient(135deg, #ff6b35, #ff8c42);
      border-radius: 10px 10px 0 0;
      color: #fff;
      font-weight: 600;
      cursor: move;
    }
    #gf-toggle {
      background: none;
      border: none;
      color: #fff;
      font-size: 12px;
      cursor: pointer;
      padding: 0 4px;
      line-height: 1;
    }
    #gf-body {
      padding: 8px 0;
      max-height: 70vh;
      overflow-y: auto;
    }
    .gf-section {
      padding: 8px 14px 4px;
      font-size: 11px;
      font-weight: 700;
      color: #ff6b35;
      letter-spacing: .5px;
      text-transform: uppercase;
      border-top: 1px solid #f5f5f5;
      margin-top: 4px;
    }
    .gf-section:first-child {
      border-top: none;
      margin-top: 0;
    }
    .gf-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      padding: 4px 14px;
      gap: 8px;
    }
    .gf-row:hover {
      background: #fafafa;
    }
    .gf-label {
      color: #888;
      flex-shrink: 0;
      font-size: 12px;
    }
    .gf-value {
      color: #222;
      text-align: right;
      word-break: break-all;
    }
  `;
  document.head.appendChild(style);
}

// ─── Draggable ────────────────────────────────────────────────────────────────

function makeDraggable(el, handle) {
  let ox = 0, oy = 0, mx = 0, my = 0;
  handle.addEventListener('mousedown', (e) => {
    e.preventDefault();
    mx = e.clientX; my = e.clientY;
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', stopDrag, { once: true });
  });
  function drag(e) {
    ox = mx - e.clientX; oy = my - e.clientY;
    mx = e.clientX; my = e.clientY;
    el.style.top  = (el.offsetTop  - oy) + 'px';
    el.style.left = (el.offsetLeft - ox) + 'px';
    el.style.right = 'auto';
  }
  function stopDrag() {
    document.removeEventListener('mousemove', drag);
  }
}
