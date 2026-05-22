// 人生K线图数据生成算法

// Deterministic PRNG (mulberry32)
function createRNG(seed) {
  let state = seed;
  return function() {
    state |= 0;
    state = state + 0x6D2B79F5 | 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Hash string to number
function hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h) + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

// Generate life K-line data
// Returns array of annual candles from age 0 to 80
export function generateLifeKLine(name, age, gender, nameElement, birthElement, dayunCycles, zodiacAnimal) {
  const seed = hashStr(name + age + gender);
  const rng = createRNG(seed);

  // Element scores affect base fortune
  const elementBaseMap = { 木: 62, 火: 58, 土: 65, 金: 55, 水: 60 };
  const baseFortune = elementBaseMap[birthElement] || 60;

  // Zodiac cycle modulation (12-year cycle)
  const zodiacYears = {
    鼠: [0, 12, 24, 36, 48, 60, 72],
    牛: [1, 13, 25, 37, 49, 61, 73],
    虎: [2, 14, 26, 38, 50, 62, 74],
    兔: [3, 15, 27, 39, 51, 63, 75],
    龙: [4, 16, 28, 40, 52, 64, 76],
    蛇: [5, 17, 29, 41, 53, 65, 77],
    马: [6, 18, 30, 42, 54, 66, 78],
    羊: [7, 19, 31, 43, 55, 67, 79],
    猴: [8, 20, 32, 44, 56, 68, 80],
    鸡: [9, 21, 33, 45, 57, 69, 81],
    狗: [10, 22, 34, 46, 58, 70, 82],
    猪: [11, 23, 35, 47, 59, 71, 83],
  };

  const benMingYears = new Set(zodiacYears[zodiacAnimal] || []);

  // Dayun effect on fortune (base level shift per decade)
  const dayunEffects = [];
  for (const dy of dayunCycles) {
    const elemScore = elementBaseMap[dy.element] || 60;
    const baseline = (elemScore - 50) * 0.4;
    dayunEffects.push({
      ageStart: dy.ageStart,
      ageEnd: dy.ageEnd,
      baseline,
      element: dy.element,
    });
  }

  function getDayunEffect(age) {
    const dy = dayunEffects.find(d => age >= d.ageStart && age <= d.ageEnd);
    return dy ? dy.baseline : 0;
  }

  // Generate data for each age
  const data = [];
  for (let a = 0; a <= 80; a++) {
    // Base trend: rise in 20s-30s, peak 40s, gradual decline
    let ageFactor;
    if (a < 12) ageFactor = 40 + a * 2;           // childhood growing
    else if (a < 18) ageFactor = 64 - (a - 12) * 2; // teen dip
    else if (a < 30) ageFactor = 52 + (a - 18);    // young adult rising
    else if (a < 45) ageFactor = 64 + (a - 30) * 0.3; // peak
    else if (a < 60) ageFactor = 69 - (a - 45) * 0.2; // gradual decline
    else ageFactor = 66 - (a - 60) * 0.5;          // senior years

    // Add dayun modulation
    const dayunEffect = getDayunEffect(a);

    // Add zodiac year effect
    const zodiacMod = benMingYears.has(a) ? -8 : 0;

    // Perlin-like noise for natural variation
    const noise1 = (rng() - 0.5) * 16;
    const noise2 = (rng() - 0.5) * 14;
    const noise3 = (rng() - 0.5) * 12;
    const noise4 = (rng() - 0.5) * 14;
    const noise5 = (rng() - 0.5) * 16;

    // Overall fortune = composite signal
    const overall = Math.round(clamp(
      ageFactor + dayunEffect + zodiacMod + noise1,
      15, 95
    ));

    // Career: influenced by dayun more
    const career = Math.round(clamp(
      ageFactor + dayunEffect * 1.5 + zodiacMod * 0.7 + noise2,
      10, 98
    ));

    // Love: follows different rhythm
    const loveBase = a < 18 ? 30 + a * 2 : a < 35 ? 55 + (a - 18) * 0.8 : 69 - (a - 35) * 0.3;
    const love = Math.round(clamp(
      loveBase + zodiacMod * 0.5 + noise3,
      15, 95
    ));

    // Health: high early, gradual decline with age
    const healthBase = 90 - a * 0.5;
    const health = Math.round(clamp(
      healthBase + (rng() - 0.5) * 10,
      20, 98
    ));

    // Wealth: later bloom
    const wealthBase = a < 20 ? 20 + a * 2 : a < 50 ? 60 + (a - 20) * 0.4 : 72 - (a - 50) * 0.3;
    const wealth = Math.round(clamp(
      wealthBase + dayunEffect * 1.2 + noise5,
      10, 98
    ));

    // For candlestick: compute open, close, high, low
    // Close = current value, Open = last year's close, High/Low = variations
    const prevClose = data.length > 0 ? data[data.length - 1].close : overall - 5;

    const amplitude = 3 + rng() * 8;
    const high = Math.round(clamp(Math.max(prevClose, overall) + rng() * amplitude, 10, 100));
    const low = Math.round(clamp(Math.min(prevClose, overall) - rng() * amplitude, 5, 95));

    data.push({
      age: a,
      // Candlestick values (overall fortune)
      open: prevClose,
      close: overall,
      high: Math.max(high, prevClose, overall),
      low: Math.min(low, prevClose, overall),
      // Track values
      career,
      love,
      health,
      wealth,
      // Overall
      overall,
    });
  }

  // Calculate current age's data point for highlighting
  const currentData = data[Math.min(age, 80)];

  return {
    data,
    currentData,
    currentAge: age,
    summary: generateLifeSummary(data, age),
  };
}

// Generate a life summary based on K-line data
function generateLifeSummary(data, currentAge) {
  const past = data.slice(0, Math.min(currentAge + 1, data.length));
  const future = data.slice(Math.min(currentAge + 1, data.length));

  const pastAvg = past.reduce((s, d) => s + d.overall, 0) / past.length;
  const futureAvg = future.length > 0 ? future.reduce((s, d) => s + d.overall, 0) / future.length : pastAvg;

  const trend = futureAvg > pastAvg + 3 ? '上升' : futureAvg < pastAvg - 3 ? '调整' : '平稳';

  // Find peaks and valleys
  let peakAge = currentAge;
  let peakVal = data[currentAge]?.overall || 50;
  for (let i = currentAge + 5; i < Math.min(data.length, currentAge + 30); i++) {
    if (data[i].overall > peakVal) {
      peakVal = data[i].overall;
      peakAge = i;
    }
  }

  return {
    currentFortune: data[currentAge]?.overall || 60,
    trend,
    peakAge,
    peakVal,
    pastAvg: Math.round(pastAvg),
    futureAvg: Math.round(futureAvg),
    description: futureAvg > pastAvg + 3
      ? `运势整体呈上升趋势，${peakAge}岁左右将迎来人生高峰（${peakVal}分），当前运势处于${trend}通道中。宜积极进取，把握上升期。`
      : futureAvg < pastAvg - 3
      ? `运势处于调整期，当前宜守不宜攻。人生高峰或已在前方等待，需耐心渡过调整期。保持稳健，为下一次上升做好准备。`
      : `运势整体平稳，波动不大。适合做好中长期规划，稳扎稳打。人生运势如长河，平缓流淌亦是一种福分。`,
  };
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

// Get the color for a fortune score
export function getFortuneColor(score) {
  if (score >= 70) return '#C41E3A'; // red - good
  if (score >= 55) return '#D4A843'; // gold - ok
  if (score >= 40) return '#5B8C5A'; // green - cautious
  return '#999999'; // gray - difficult
}

// Get label for fortune level
export function getFortuneLevel(score) {
  if (score >= 80) return '大吉';
  if (score >= 65) return '吉';
  if (score >= 50) return '平';
  if (score >= 35) return '凶';
  return '大凶';
}
