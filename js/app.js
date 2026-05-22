// 周易命理 — App Bootstrap

import { analyzeName, isChineseName } from './fortune/name.js';
import { analyzeBazi } from './fortune/bazi.js';
import { analyzeZodiac } from './fortune/zodiac.js';
import { calculateElements, getMBTITypeInfo, getMBTIElementDetails } from './fortune/wuxing.js';
import { getHexagram, getChangingLine } from './fortune/zhouyi.js';
import { generateLifeKLine } from './fortune/lifechart.js';
import { renderKLineChart, renderWuxingRadar } from './ui/chart.js';
import {
  renderNameReport,
  renderBaziReport,
  renderZodiacReport,
  renderZhouyiReport,
  renderMBTIReport,
  renderWuxingText,
} from './ui/report.js';

let klineChart = null;
let radarChart = null;

// ---- Date selector helpers ----

const MONTH_NAMES = [
  '正月', '二月', '三月', '四月', '五月', '六月',
  '七月', '八月', '九月', '十月', '十一月', '十二月',
];

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function populateYearSelect() {
  const sel = document.getElementById('birthYear');
  const now = new Date().getFullYear();
  for (let y = now; y >= 1940; y--) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = y + '年';
    if (y === 2001) opt.selected = true;
    sel.appendChild(opt);
  }
}

function populateMonthSelect() {
  const sel = document.getElementById('birthMonth');
  for (let m = 0; m < 12; m++) {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = MONTH_NAMES[m];
    if (m === 5) opt.selected = true; // June
    sel.appendChild(opt);
  }
}

function populateDaySelect(year, month) {
  const sel = document.getElementById('birthDay');
  const currentVal = sel.value;
  sel.innerHTML = '';
  const days = daysInMonth(year || 2001, month || 5);
  for (let d = 1; d <= days; d++) {
    const opt = document.createElement('option');
    opt.value = d;
    opt.textContent = d + '日';
    if (d === 15) opt.selected = true;
    sel.appendChild(opt);
  }
  // Try to restore previous value
  if (currentVal && parseInt(currentVal) <= days) {
    sel.value = currentVal;
  }
}

function updateDayOptions() {
  const y = parseInt(document.getElementById('birthYear').value);
  const m = parseInt(document.getElementById('birthMonth').value);
  populateDaySelect(y, m);
}

// ---- Init ----

function init() {
  populateYearSelect();
  populateMonthSelect();
  populateDaySelect(2001, 5);

  document.getElementById('birthYear').addEventListener('change', updateDayOptions);
  document.getElementById('birthMonth').addEventListener('change', updateDayOptions);

  const form = document.getElementById('fortuneForm');
  form.addEventListener('submit', handleSubmit);
}

// ---- Submit ----

async function handleSubmit(e) {
  e.preventDefault();

  // Gather inputs
  const name = document.getElementById('name').value.trim();
  const birthYear = parseInt(document.getElementById('birthYear').value);
  const birthMonth = parseInt(document.getElementById('birthMonth').value);
  const birthDay = parseInt(document.getElementById('birthDay').value);
  const birthtimeVal = document.getElementById('birthtime').value;
  const gender = document.querySelector('input[name="gender"]:checked')?.value || 'male';
  const mbti = document.getElementById('mbti').value;

  if (!name || isNaN(birthYear) || isNaN(birthMonth) || isNaN(birthDay)) return;

  // Parse birth time: default to 12 (午时) if not specified
  const hour = birthtimeVal !== '' ? parseInt(birthtimeVal, 10) * 2 : 12;

  // Show loading state
  const btn = e.target.querySelector('.btn-primary');
  const btnHTML = btn.innerHTML;
  btn.innerHTML = '<span class="loading-spinner" style="width:20px;height:20px;border-width:2px;"></span><span style="letter-spacing:.1em">测算中</span>';
  btn.disabled = true;

  await sleep(400);

  try {
    // === 1. Name Analysis ===
    const nameData = analyzeName(name);
    const nameElement = nameData.dominantElement;

    // === 2. Ba Zi (full 四柱) ===
    const baziData = analyzeBazi(birthYear, birthMonth, birthDay, hour, gender);
    const age = baziData.age;

    // === 3. Zodiac ===
    const zodiacData = analyzeZodiac(baziData.zodiac, baziData.yearElement);

    // === 4. Five Elements (use day master as primary element) ===
    const wuxingData = calculateElements(nameElement, baziData.dayMasterElement, mbti);

    // === 5. Zhou Yi ===
    const hexagram = getHexagram(name, age, gender);
    const changingLine = getChangingLine(name, age);

    // === 6. Life K-Line ===
    const lifeData = generateLifeKLine(
      name, age, gender,
      nameElement, baziData.dayMasterElement,
      baziData.dayunCycles, baziData.zodiac
    );

    // === 7. MBTI ===
    const mbtiInfo = mbti ? getMBTITypeInfo(mbti) : null;
    const mbtiDetails = mbti ? getMBTIElementDetails(mbti) : null;

    // === Render Results ===
    const results = document.getElementById('results');
    results.classList.remove('hidden');
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });

    await sleep(100);
    if (klineChart) klineChart.dispose();
    klineChart = renderKLineChart('klineChart', lifeData, age);

    if (radarChart) radarChart.dispose();
    radarChart = renderWuxingRadar('wuxingRadar', wuxingData.scores);

    renderWuxingText('wuxingText', wuxingData);
    renderNameReport('nameContent', nameData);
    renderBaziReport('baziContent', baziData);
    renderZodiacReport('zodiacContent', zodiacData);
    renderZhouyiReport('zhouyiContent', hexagram, changingLine);
    renderMBTIReport('mbtiContent', mbtiInfo, mbtiDetails);

    const mbtiCard = document.getElementById('mbtiCard');
    mbtiCard.style.display = mbti ? '' : 'none';

    await sleep(100);
    if (klineChart) klineChart.resize();
    if (radarChart) radarChart.resize();

  } catch (err) {
    console.error('算命出错：', err);
    alert('测算过程中出现错误，请稍后重试。');
  } finally {
    btn.innerHTML = btnHTML;
    btn.disabled = false;
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

window.addEventListener('resize', () => {
  if (klineChart) klineChart.resize();
  if (radarChart) radarChart.resize();
});

document.addEventListener('DOMContentLoaded', init);
