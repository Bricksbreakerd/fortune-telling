// Report DOM generation — builds all fortune report cards

import { getFortuneColor, getFortuneLevel } from '../fortune/lifechart.js';
import { getElementDescriptions, getMBTIElementDetails } from '../fortune/wuxing.js';
import { CHINESE_HOURS } from '../fortune/bazi.js';

// Build the name analysis section
export function renderNameReport(containerId, nameData) {
  const el = document.getElementById(containerId);
  if (!el) return;

  const { wuge, sancai, score, dominantElement, elementTrait, summary, chars } = nameData;
  const isChinese = chars.some(c => /[一-鿿]/.test(c));

  let html = '';
  if (!isChinese) {
    html += `<p style="color:var(--text-muted);margin-bottom:16px;">检测到非中文姓名，将按字母数理进行分析。结果仅供参考。</p>`;
  }

  const scoreColor = score >= 75 ? 'var(--red)' : score >= 55 ? 'var(--gold-dark)' : 'var(--green-dark)';
  html += `<div style="text-align:center;margin-bottom:20px;">
    <div style="font-size:3rem;font-weight:900;color:${scoreColor};font-family:var(--font-serif)">${score}</div>
    <div style="font-size:.85rem;color:var(--text-muted)">姓名总评得分</div>
  </div>`;

  html += `<div class="wuge-grid">`;
  for (const w of wuge) {
    html += `<div class="wuge-item">
      <div class="wuge-name">${w.name} (${w.meaning})</div>
      <div class="wuge-count">${w.strokes}</div>
      <div class="wuge-element">五行属${w.element}</div>
    </div>`;
  }
  html += `</div>`;

  html += `<div style="margin-top:16px;padding:12px;background:var(--paper);border-radius:var(--radius-sm);text-align:center;">
    <span style="font-size:.85rem;color:var(--text-muted)">三才配置：</span>
    <span style="font-weight:700;font-size:1.1rem;font-family:var(--font-serif)">${sancai}</span>
  </div>`;

  html += `<div style="margin-top:12px;padding:12px 16px;border-left:3px solid var(--gold);background:var(--paper);border-radius:0 var(--radius-sm) var(--radius-sm) 0;">
    <strong>五行属${dominantElement}：</strong>${elementTrait}
  </div>`;

  html += `<p style="margin-top:12px;font-size:.95rem;line-height:1.8;color:var(--text);">${summary}</p>`;
  el.innerHTML = html;
}

// Build the Ba Zi section (full 四柱)
export function renderBaziReport(containerId, baziData) {
  const el = document.getElementById(containerId);
  if (!el) return;

  const b = baziData;

  // Age display
  let html = `<div style="text-align:center;margin-bottom:16px;">
    <span style="font-size:.85rem;color:var(--text-muted);">出生日期：</span>
    <span style="font-weight:600;">${b.birthYear}年${b.birthMonth + 1}月${b.birthDay}日 · ${b.hourPillar?.chineseHour || ''}</span>
    <span style="color:var(--text-muted);margin-left:8px;">(当前${b.age}岁)</span>
  </div>`;

  // Four Pillars table
  html += `<div class="pillar-table" style="grid-template-columns:repeat(4,1fr);">`;

  const pillars = [
    { label: '年柱', data: b.yearPillar, element: b.yearElement },
    { label: '月柱', data: b.monthPillar, element: b.monthElement },
    { label: '日柱', data: b.dayPillar, element: b.dayElement },
    { label: '时柱', data: b.hourPillar, element: b.hourElement },
  ];

  for (const p of pillars) {
    html += `<div class="pillar-item">
      <div class="pillar-label">${p.label}</div>
      <div class="pillar-value">${p.data.full}</div>
      <div class="pillar-element">${p.data.stem}${p.data.branch} · 五行${p.element}</div>
    </div>`;
  }
  html += `</div>`;

  // Day Master highlight
  html += `<div style="margin-top:16px;text-align:center;padding:14px;background:linear-gradient(135deg,rgba(196,30,58,.06),rgba(212,168,67,.06));border-radius:var(--radius-sm);border:1px solid var(--paper-dark);">
    <div style="font-size:.8rem;color:var(--text-muted);">日主 · 命主核心</div>
    <div style="font-size:1.6rem;font-weight:900;font-family:var(--font-serif);color:var(--black);">${b.dayMaster} · ${b.dayMasterElement}${b.dayMasterYinYang}</div>
    <p style="font-size:.85rem;color:var(--text-light);margin-top:6px;line-height:1.8;">${b.dayMasterTrait || ''}</p>
  </div>`;

  // Hour traits
  if (b.hourTrait) {
    html += `<div style="margin-top:12px;padding:10px 14px;background:var(--paper);border-radius:var(--radius-sm);font-size:.85rem;color:var(--text-light);line-height:1.8;">
      <strong>🕐 ${b.hourPillar.chineseHour}特性：</strong>${b.hourTrait}
    </div>`;
  }

  // Current year fortune
  const fortuneColor = getFortuneColor(b.currentYearFortune);
  const level = getFortuneLevel(b.currentYearFortune);
  html += `<div style="text-align:center;margin-top:16px;padding:16px;background:var(--paper);border-radius:var(--radius-sm);">
    <div style="font-size:.85rem;color:var(--text-muted);margin-bottom:4px;">流年运势 · ${b.currentYear}</div>
    <div style="font-size:2.5rem;font-weight:900;color:${fortuneColor};font-family:var(--font-serif)">${b.currentYearFortune}分 <span style="font-size:1rem">${level}</span></div>
    <div style="font-size:.85rem;color:var(--text-muted);margin-top:4px;">流年十神：<strong>${b.yearMasterInteraction}</strong> · 大运流年：<strong>${b.dayunYearInteraction}</strong></div>
    <p style="margin-top:8px;font-size:.9rem;color:var(--text-light);line-height:1.8;">${b.currentYearDesc}</p>
  </div>`;

  // Dayun cycles
  html += `<div style="margin-top:16px;"><div style="font-size:.85rem;color:var(--text-muted);margin-bottom:8px;">大运流转</div><div class="dayun-row">`;
  for (const dy of b.dayunCycles) {
    const isCurrent = dy.full === b.currentDayun.full;
    const isPast = dy.ageEnd < b.age;
    const cls = isCurrent ? 'current' : isPast ? 'past' : 'future';
    html += `<span class="dayun-tag ${cls}">${dy.ageStart}-${dy.ageEnd}岁 ${dy.full} ${dy.element}</span>`;
  }
  html += `</div></div>`;

  // Branch relation
  html += `<p style="margin-top:10px;font-size:.85rem;color:var(--text-light);">
    流年与生肖：<strong>${b.branchRelation}</strong>
  </p>`;

  el.innerHTML = html;
}

// Build the zodiac section
export function renderZodiacReport(containerId, zodiacData) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const z = zodiacData;
  if (!z) { el.innerHTML = '<p>未获取到生肖信息。</p>'; return; }

  const fortuneColor = getFortuneColor(z.currentYearFortune);

  let html = `
    <div style="text-align:center;">
      <span class="zodiac-icon">${z.emoji}</span>
      <div class="zodiac-name">属${z.name} · 五行属${z.element}</div>
    </div>
    <p style="line-height:1.9;margin-bottom:12px;">${z.traits}</p>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">
      <div style="padding:12px;background:rgba(91,140,90,.06);border-radius:var(--radius-sm);">
        <div style="font-size:.8rem;color:var(--green-dark);margin-bottom:4px;">✅ 相合生肖</div>
        <div style="font-size:1.2rem;">${z.lucky.join(' ')}</div>
      </div>
      <div style="padding:12px;background:rgba(196,30,58,.04);border-radius:var(--radius-sm);">
        <div style="font-size:.8rem;color:var(--red);margin-bottom:4px;">⚠ 不合生肖</div>
        <div style="font-size:1.2rem;">${z.unlucky.join(' ')}</div>
      </div>
    </div>

    <div style="text-align:center;padding:16px;background:var(--paper);border-radius:var(--radius-sm);">
      <div style="font-weight:700;font-size:1.1rem;color:${fortuneColor};margin-bottom:4px;">
        ${z.isBenMingNian ? '🔴 本命年' : '流年评分'}: ${z.currentYearFortune}分
      </div>
      <div style="font-size:.85rem;color:var(--text-muted);margin-bottom:4px;">${z.interaction}</div>
      <p style="font-size:.9rem;color:var(--text-light);line-height:1.8;">${z.advice}</p>
    </div>

    <div style="margin-top:12px;font-size:.85rem;color:var(--text-light);">
      <strong>💼 事业：</strong>${z.career}<br>
      <strong>💕 感情：</strong>${z.love}
    </div>
  `;
  el.innerHTML = html;
}

// Build the Zhou Yi section
export function renderZhouyiReport(containerId, hexagram, changingLine) {
  const el = document.getElementById(containerId);
  if (!el) return;

  let html = `
    <div class="hexagram-display">
      <div class="hexagram-symbol">${hexagram.symbol}</div>
      <div class="hexagram-name">第${hexagram.id}卦 · ${hexagram.name}</div>
      <div style="font-size:.85rem;color:var(--text-muted);">${hexagram.upper}上${hexagram.lower}下 · 五行属${hexagram.element}</div>

      <div style="margin-top:12px;padding:8px 16px;background:var(--paper);border-radius:20px;display:inline-block;font-family:var(--font-serif);font-size:.9rem;">
        《彖》曰：${hexagram.judgment}
      </div>
    </div>

    <div class="hexagram-interpretation">
      <div style="font-weight:700;margin-bottom:8px;">🔮 卦象解读</div>
      <p>${hexagram.interpretation}</p>
      ${changingLine ? `<div style="margin-top:12px;padding-top:12px;border-top:1px dashed var(--paper-dark);">
        <strong>动爻·第${changingLine.lineNumber}爻：</strong>${changingLine.text}
      </div>` : ''}
    </div>

    <p style="margin-top:8px;font-size:.8rem;color:var(--text-muted);text-align:center;">${hexagram.desc}</p>
  `;
  el.innerHTML = html;
}

// Build the MBTI + Five Elements section
export function renderMBTIReport(containerId, mbtiInfo, mbtiDetails) {
  const el = document.getElementById(containerId);
  if (!el) return;

  if (!mbtiInfo) {
    el.innerHTML = '<p style="color:var(--text-muted);text-align:center;padding:20px;">未提供MBTI类型，暂无此分析。您可返回填写MBTI以获取更多洞察。</p>';
    return;
  }

  let html = `
    <div style="text-align:center;margin-bottom:20px;">
      <div style="font-size:2rem;font-weight:900;font-family:var(--font-serif);color:var(--black);">${mbtiInfo.title}</div>
      <div style="font-size:.85rem;color:var(--text-muted);">MBTI人格 · 五行属${mbtiInfo.element}</div>
    </div>
    <p style="line-height:1.9;margin-bottom:16px;">${mbtiInfo.desc}</p>
    <div style="font-size:.85rem;color:var(--text-muted);margin-bottom:8px;">MBTI维度 · 五行对应</div>
    <div style="display:grid;gap:8px;">`;

  if (mbtiDetails) {
    const dimNames = { E:'外向', I:'内向', S:'实感', N:'直觉', T:'思考', F:'情感', J:'判断', P:'感知' };
    for (const d of mbtiDetails) {
      html += `<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;background:var(--paper);border-radius:var(--radius-sm);">
        <span style="font-weight:700;min-width:60px;font-size:.9rem;">${d.dimension} · ${dimNames[d.dimension] || ''}</span>
        <span style="color:var(--red);font-weight:500;">→ ${d.element}</span>
        <span style="font-size:.8rem;color:var(--text-muted);flex:1;">${d.reason}</span>
      </div>`;
    }
  }
  html += `</div>`;
  el.innerHTML = html;
}

// Build the Wuxing balance text
export function renderWuxingText(containerId, wuxingData) {
  const el = document.getElementById(containerId);
  if (!el) return;

  const { scores, strong, weak, balanced, dominantElement, weakestElement, interpretation, recommendations } = wuxingData;

  let html = `<div style="margin-bottom:16px;">
    <div style="font-size:.85rem;color:var(--text-muted);margin-bottom:8px;">元素分布</div>`;

  const elements = ['木', '火', '土', '金', '水'];
  const colors = { 木:'#5B8C5A', 火:'#C41E3A', 土:'#D4A843', 金:'#B8B8B8', 水:'#4A90D9' };

  for (const e of elements) {
    const s = scores[e] || 0;
    html += `<div class="element-score">
      <span class="el-name">${e}</span>
      <div class="el-bar"><div class="el-fill" style="width:${s}%;background:${colors[e]}"></div></div>
      <span style="font-size:.8rem;min-width:28px;text-align:right;">${s}%</span>
    </div>`;
  }
  html += `</div>`;

  html += `<div style="margin-bottom:12px;">`;
  if (strong.length > 0) {
    html += `<span style="font-size:.8rem;color:var(--text-muted);">偏旺：</span>`;
    for (const e of strong) html += `<span class="balance-tag strong">${e}旺</span>`;
  }
  if (weak.length > 0) {
    html += `<span style="font-size:.8rem;color:var(--text-muted);margin-left:8px;">偏弱：</span>`;
    for (const e of weak) html += `<span class="balance-tag weak">${e}弱</span>`;
  }
  html += `</div>`;

  html += `<p style="font-size:.85rem;color:var(--text-light);margin-bottom:12px;">
    核心五行：<strong style="color:${colors[dominantElement]}">${dominantElement}</strong> 为主，
    需补充：<strong style="color:${colors[weakestElement]}">${weakestElement}</strong>
  </p>`;

  if (recommendations.length > 0) {
    html += `<div style="font-size:.85rem;color:var(--text);line-height:2;margin-top:8px;padding:10px 14px;background:var(--paper);border-radius:var(--radius-sm);">`;
    for (const r of recommendations) html += `<div>💡 ${r}</div>`;
    html += `</div>`;
  }

  el.innerHTML = html;
}
