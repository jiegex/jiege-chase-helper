const plans = {
  reset_1: [],
  p10_100: [...Array(15).fill(3), ...Array(15).fill(6), ...Array(15).fill(10), ...Array(15).fill(13), ...Array(15).fill(16), ...Array(15).fill(18), ...Array(10).fill(26)],
  p12_120: [...Array(15).fill(2), ...Array(15).fill(4), ...Array(15).fill(6), ...Array(15).fill(9), ...Array(15).fill(12), ...Array(15).fill(15), ...Array(15).fill(18), ...Array(10).fill(16), ...Array(5).fill(19)],
  p8_120: [...Array(15).fill(3), ...Array(15).fill(6), ...Array(15).fill(9), ...Array(15).fill(12), ...Array(15).fill(16), ...Array(15).fill(20), ...Array(15).fill(24), ...Array(15).fill(22)],
  p10_jiao_100: [...Array(34).fill(1), ...Array(66).fill(2)],
  p6_120: [...Array(45).fill(1), ...Array(45).fill(2), ...Array(15).fill(3), ...Array(15).fill(4)],
  p4_120: [...Array(30).fill(1), ...Array(30).fill(2), ...Array(30).fill(3), ...Array(15).fill(4), ...Array(10).fill(5), ...Array(5).fill(6)],
  p2_jiao_gold: [...Array(30).fill(2), ...Array(30).fill(4), ...Array(30).fill(6), ...Array(30).fill(10)],
  p2_jiao_120: [...Array(44).fill(1), ...Array(76).fill(2)]
};

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.target).classList.add('active');
  });
});

document.querySelectorAll('.plan-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    document.getElementById('d-mode').innerText = card.dataset.mode;
    document.getElementById('d-cost').innerText = card.dataset.cost;
    document.getElementById('d-mult').innerText = card.dataset.mult;
    document.getElementById('d-profit').innerText = card.dataset.profit;
  });
});

document.getElementById('copy-tg').addEventListener('click', () => {
  navigator.clipboard.writeText('@jiegk');
  const btn = document.getElementById('copy-tg');
  btn.innerText = '✅ 已复制 @jiegk';
  setTimeout(() => { btn.innerText = '✈️ @jiegk'; }, 1500);
});

Object.keys(plans).forEach(id => {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.addEventListener('click', async () => {
    const isReset = id === 'reset_1';
    const label = isReset ? '归零重置 (1倍)' : btn.querySelector('.plan-title').innerText;
    const unit = parseFloat(btn.dataset.unit || '0');
    const modePrefix = isReset ? '' : btn.dataset.mode.split(' ')[0];
    executeAutoAdaptFill(id, plans[id], isReset, 0, label, unit, modePrefix);
  });
});

document.getElementById('btn-custom').addEventListener('click', () => {
  const step = Math.max(1, parseInt(document.getElementById('step-num').value, 10) || 8);
  executeAutoAdaptFill('custom', [], false, step, `自定义每 ${step} 期 +1 倍`, 0, '');
});

async function executeAutoAdaptFill(planId, mList, isReset, customStep, planName, unitCost, modePrefix) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !tab.url.startsWith('http')) {
    alert('⚠️ 产奖基地 · 杰哥追号助手：请先切换到【投注网页】标签页再点击！');
    return;
  }
  chrome.scripting.executeScript({
    target: { tabId: tab.id, allFrames: true },
    func: runUserPeriodsEngine,
    args: [planId, mList, isReset, customStep, planName, unitCost, modePrefix]
  });
  window.close();
}
async function runUserPeriodsEngine(planId, mList, isReset, customStep, planName, unitCost, modePrefix) {
  if (!document.body || !document.body.innerText.includes('生成追号单')) return;

  function showCornerCard(titleText, bodyHtml, isWarn = false) {
    const old = document.getElementById('cjjd-corner-card');
    if (old) old.remove();

    const card = document.createElement('div');
    card.id = 'cjjd-corner-card';
    Object.assign(card.style, {
      position: 'fixed', bottom: '56px', right: '16px',
      width: '320px', maxWidth: 'calc(100vw - 32px)',
      padding: '14px 16px', borderRadius: '16px', zIndex: '2147483647',
      background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.94), rgba(9, 13, 22, 0.96))',
      backdropFilter: 'blur(20px) saturate(160%)', webkitBackdropFilter: 'blur(20px) saturate(160%)',
      border: isWarn ? '1px solid rgba(245, 158, 11, 0.65)' : '1px solid rgba(56, 189, 248, 0.45)',
      boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.22)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
      color: '#f8fafc', textAlign: 'left', transition: 'all 0.35s ease',
      opacity: '1', cursor: 'pointer'
    });

    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.09);padding-bottom:8px;margin-bottom:9px;">
        <span style="font-size:12px;font-weight:800;color:#fbbf24;letter-spacing:0.2px;">🏆 产奖基地 · 乌鸦实验室</span>
        <div style="display:flex;gap:4px;">
          <a href="https://38wan.com" target="_blank" style="text-decoration:none;font-size:10px;color:#38bdf8;background:rgba(56,189,248,0.12);padding:1px 6px;border-radius:99px;">38wan.com</a>
          <a href="https://n007.top" target="_blank" style="text-decoration:none;font-size:10px;color:#34d399;background:rgba(52,211,153,0.12);padding:1px 6px;border-radius:99px;">007分析</a>
        </div>
      </div>
      <div style="font-size:13.5px;font-weight:700;margin-bottom:7px;color:${isWarn ? '#fbbf24' : '#34d399'};">${titleText}</div>
      <div style="font-size:12.5px;line-height:1.65;color:#cbd5e1;margin-bottom:12px;">${bodyHtml}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:11px;color:#64748b;">✈️ TG: @jiegk</span>
        <button id="cjjd-card-ok" style="background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;border:none;border-radius:99px;padding:5px 16px;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 3px 10px rgba(37,99,235,0.4);">知道了</button>
      </div>
    `;

    document.body.appendChild(card);

    const closeCard = (e) => {
      if (e && e.target && e.target.tagName === 'A') return;
      card.style.opacity = '0';
      card.style.transform = 'translateY(10px)';
      setTimeout(() => { if (card.parentNode) card.remove(); }, 300);
    };

    card.addEventListener('click', closeCard);
    const okBtn = card.querySelector('#cjjd-card-ok');
    if (okBtn) okBtn.addEventListener('click', closeCard);
    setTimeout(closeCard, 4000);
  }

  // 还原之前 100% 成功的无层级限制输入框定位
  const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  const allOnes = Array.from(document.querySelectorAll('input')).filter(
    el => el.offsetParent !== null && (isReset ? Number(el.value) >= 1 : el.value === '1')
  );
  const firstRowInput = allOnes[allOnes.length > 1 ? 1 : 0];
  if (!firstRowInput) {
    showCornerCard(
      '⚠️ 请先点击【生成追号单】',
      '请先在网页上输入 <b>100</b> 或 <b>120</b> 期并点击橙色 <b>【生成追号单】</b>，等列表变成 1 倍后再点插件！',
      true
    );
    return;
  }

  // 读取用户在网页上实际生成的总期数（100期 / 120期通用）
  const rawInitText = (document.body.textContent || document.body.innerText || '').replace(/\s+/g, '');
  const periodMatch = rawInitText.match(/总期数[：:]*(\d+)期/);
  const userPeriods = periodMatch ? parseInt(periodMatch[1], 10) : 120;

  let scroller = firstRowInput.parentElement;
  while (scroller && scroller !== document.body) {
    if (scroller.scrollHeight > scroller.clientHeight + 10) break;
    scroller = scroller.parentElement;
  }

  const seen = [];
  const scanAndFill = () => {
    const container = scroller || document;
    container.querySelectorAll('input').forEach(inp => {
      let box = inp.parentElement;
      while (box && box !== container && !/20\d{7,}/.test(box.innerText)) box = box.parentElement;
      const m = box ? box.innerText.match(/20\d{7,}/) : null;
      if (m) {
        if (!seen.includes(m[0])) seen.push(m[0]);
        const idx = seen.indexOf(m[0]);
        let mult = 1;
        if (!isReset) {
          if (idx >= userPeriods) {
            mult = 1;
          } else if (customStep > 0) {
            mult = Math.floor(idx / customStep) + 1;
          } else {
            mult = mList[idx] !== undefined ? mList[idx] : mList[mList.length - 1];
          }
        }
        if (inp.value !== String(mult)) {
          nativeSetter.call(inp, String(mult));
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          inp.dispatchEvent(new Event('blur', { bubbles: true }));
        }
      }
    });
  };

  if (scroller) scroller.scrollTop = 0;
  await new Promise(r => setTimeout(r, 40));

  let prevTop = -1;
  while (scroller && scroller.scrollTop !== prevTop) {
    prevTop = scroller.scrollTop;
    scanAndFill();
    scroller.scrollTop += Math.max(40, Math.floor(scroller.clientHeight * 0.5));
    await new Promise(r => setTimeout(r, 40));
  }

  if (scroller) {
    scroller.scrollTop = scroller.scrollHeight;
    await new Promise(r => setTimeout(r, 120));
    scanAndFill();
    await new Promise(r => setTimeout(r, 80));
    scanAndFill();
    scroller.scrollTop = 0;
  }

  await new Promise(r => setTimeout(r, 180));

  const rawText = (document.body.textContent || document.body.innerText || '').replace(/\s+/g, '');
  const totalMatch = rawText.match(/追号总金额[：:]*([\d.]+)元/);
  const actualNum = totalMatch ? parseFloat(totalMatch[1]) : null;
  const actualTotalStr = actualNum !== null ? `${actualNum} 元` : '请查看左下角';
  const filledCount = Math.min(seen.length, userPeriods);

  if (isReset) {
    showCornerCard(`↺ 已重置全部 ${filledCount} 期为 1 倍`, `当前追号总金额：<b style="color:#38bdf8;">${actualTotalStr}</b>`);
    return;
  }

  let expectedNums = [];
  let expectedStr = `按 ${filledCount} 期计算`;
  if (mList.length > 0 && unitCost > 0) {
    let totalMult = 0;
    for (let i = 0; i < filledCount; i++) {
      totalMult += (mList[i] !== undefined ? mList[i] : mList[mList.length - 1]);
    }
    const calcMain = parseFloat((totalMult * unitCost).toFixed(2));
    expectedNums.push(calcMain);
    if (planId === 'p12_120') {
      const calcAlt10 = parseFloat((totalMult * 0.2).toFixed(2));
      expectedNums.push(calcAlt10);
      expectedStr = `${calcMain} / ${calcAlt10} 元 (${modePrefix})`;
    } else {
      expectedStr = `${calcMain} 元 (${modePrefix})`;
    }
  }

  const isMatched = actualNum !== null && expectedNums.some(n => Math.abs(n - actualNum) < 0.05);
  const statusBadge = expectedNums.length === 0 ? '' : (isMatched
    ? `<div style="margin-top:6px;padding:5px 9px;border-radius:7px;background:rgba(16,185,129,0.16);color:#34d399;font-weight:700;font-size:11.5px;">✅ 金额核对完全一致，可放心确认！</div>`
    : `<div style="margin-top:6px;padding:5px 9px;border-radius:7px;background:rgba(239,68,68,0.2);color:#fca5a5;font-weight:700;font-size:11.5px;">⚠️ 金额与预设不同，请检查【2分/2角】或注数！</div>`);

  showCornerCard(
    `✅ 【${planName}】已填满 ${filledCount} 期`,
    `该期数理论金额：<b style="color:#fbbf24;">${expectedStr}</b><br>` +
    `当前实际总金额：<b style="color:#38bdf8;">${actualTotalStr}</b>` +
    statusBadge,
    !isMatched && expectedNums.length > 0
  );
}