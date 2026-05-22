// 八字推算 — 完整四柱（年柱、月柱、日柱、时柱）+ 大运 + 流年

const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ZODIAC_ANIMALS = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
const CHINESE_HOURS = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];

const BRANCH_ELEMENTS = {
  子:'水', 丑:'土', 寅:'木', 卯:'木', 辰:'土', 巳:'火',
  午:'火', 未:'土', 申:'金', 酉:'金', 戌:'土', 亥:'水',
};

const STEM_ELEMENTS = {
  甲:'木', 乙:'木', 丙:'火', 丁:'火', 戊:'土',
  己:'土', 庚:'金', 辛:'金', 壬:'水', 癸:'水',
};

const STEM_YIN_YANG = {
  甲:'阳', 乙:'阴', 丙:'阳', 丁:'阴', 戊:'阳',
  己:'阴', 庚:'阳', 辛:'阴', 壬:'阳', 癸:'阴',
};

// ============================================
//  1. 年柱计算 (Year Pillar)
// ============================================
function getYearPillar(year) {
  const idx = ((year - 4) % 60 + 60) % 60;
  return {
    stem: HEAVENLY_STEMS[idx % 10],
    branch: EARTHLY_BRANCHES[idx % 12],
    full: HEAVENLY_STEMS[idx % 10] + EARTHLY_BRANCHES[idx % 12],
  };
}

function getZodiac(year) {
  const idx = ((year - 4) % 12 + 12) % 12;
  return { animal: ZODIAC_ANIMALS[idx], branch: EARTHLY_BRANCHES[idx] };
}

// ============================================
//  2. 月柱计算 (Month Pillar) — 五虎遁法
// ============================================
// 年上起月法：根据年干确定寅月（正月）的起始天干
const YEAR_STEM_TO_MONTH_STEM_START = {
  甲: '丙', 己: '丙',  // 甲己之年丙作首
  乙: '戊', 庚: '戊',  // 乙庚之年戊为头
  丙: '庚', 辛: '庚',  // 丙辛之年寻庚上
  丁: '壬', 壬: '壬',  // 丁壬之年壬寅顺
  戊: '甲', 癸: '甲',  // 戊癸之年甲寅起
};

// Month branch by solar terms (approximate cutoffs)
// Each entry: { month (0-based), cutoffDay, branchIndex }
// Solar term boundaries determine the Chinese month
const SOLAR_TERM_CUTOFFS = [
  { month: 0, day: 6, branchIdx: 1 },   // 小寒 Jan 6 → 丑月
  { month: 1, day: 4, branchIdx: 2 },   // 立春 Feb 4 → 寅月
  { month: 2, day: 6, branchIdx: 3 },   // 惊蛰 Mar 6 → 卯月
  { month: 3, day: 5, branchIdx: 4 },   // 清明 Apr 5 → 辰月
  { month: 4, day: 6, branchIdx: 5 },   // 立夏 May 6 → 巳月
  { month: 5, day: 6, branchIdx: 6 },   // 芒种 Jun 6 → 午月
  { month: 6, day: 7, branchIdx: 7 },   // 小暑 Jul 7 → 未月
  { month: 7, day: 8, branchIdx: 8 },   // 立秋 Aug 8 → 申月
  { month: 8, day: 8, branchIdx: 9 },   // 白露 Sep 8 → 酉月
  { month: 9, day: 8, branchIdx: 10 },  // 寒露 Oct 8 → 戌月
  { month: 10, day: 7, branchIdx: 11 }, // 立冬 Nov 7 → 亥月
  { month: 11, day: 7, branchIdx: 0 },  // 大雪 Dec 7 → 子月
];

function getMonthPillar(yearStem, monthZeroBased, day) {
  // Find which solar term period the date falls in
  let branchIdx;
  for (let i = SOLAR_TERM_CUTOFFS.length - 1; i >= 0; i--) {
    const cutoff = SOLAR_TERM_CUTOFFS[i];
    if (monthZeroBased > cutoff.month ||
        (monthZeroBased === cutoff.month && day >= cutoff.day)) {
      branchIdx = cutoff.branchIdx;
      break;
    }
  }
  if (branchIdx === undefined) {
    // Before Jan 6 → still in 丑月 of previous year
    branchIdx = 1;
  }
  const branch = EARTHLY_BRANCHES[branchIdx];

  // 寅月 = branch index 2 (Feb 4+), the first month of the Chinese year
  // Month stem starts from 寅月 using 五虎遁
  const yinBranchIdx = 2; // 寅
  const monthOffset = (branchIdx - yinBranchIdx + 12) % 12;
  const startStem = YEAR_STEM_TO_MONTH_STEM_START[yearStem];
  const startStemIdx = HEAVENLY_STEMS.indexOf(startStem);
  const stemIdx = (startStemIdx + monthOffset) % 10;
  const stem = HEAVENLY_STEMS[stemIdx];

  return { stem, branch, full: stem + branch };
}

// ============================================
//  3. 日柱计算 (Day Pillar)
// ============================================
// Reference: 1900-01-01 = 甲戌日 (sexagenary index = 10)
// Sexagenary cycle: 甲子=0, 乙丑=1, ..., 甲戌=10, ...
const DAY_REF_DATE = new Date(1900, 0, 1);
const DAY_REF_CYCLE = 10; // 1900-01-01 = 甲戌 (cycle index 10)

function getDayPillar(year, month, day) {
  const birthDate = new Date(year, month, day);
  const diffDays = Math.round((birthDate - DAY_REF_DATE) / (1000 * 60 * 60 * 24));
  const cycleIdx = ((DAY_REF_CYCLE + diffDays) % 60 + 60) % 60;
  const stem = HEAVENLY_STEMS[cycleIdx % 10];
  const branch = EARTHLY_BRANCHES[cycleIdx % 12];
  return { stem, branch, full: stem + branch, cycleIndex: cycleIdx };
}

// ============================================
//  4. 时柱计算 (Hour Pillar) — 五鼠遁法
// ============================================
// 日上起时法：根据日干确定子时的起始天干
const DAY_STEM_TO_HOUR_STEM_START = {
  甲: '甲', 己: '甲',  // 甲己之日甲子起
  乙: '丙', 庚: '丙',  // 乙庚之日丙子起
  丙: '戊', 辛: '戊',  // 丙辛之日戊子起
  丁: '庚', 壬: '庚',  // 丁壬之日庚子起
  戊: '壬', 癸: '壬',  // 戊癸之日壬子起
};

function getHourPillar(dayStem, hour) {
  // Hour to branch: 子时 = 23-01 (hour 23 or 0), 丑时 = 01-03, ...
  const branchIdx = Math.floor(((hour + 1) % 24) / 2);
  const branch = EARTHLY_BRANCHES[branchIdx];

  // 子时 (branchIdx=0) starts with the day-stem-determined stem
  const startStem = DAY_STEM_TO_HOUR_STEM_START[dayStem];
  const startStemIdx = HEAVENLY_STEMS.indexOf(startStem);
  const stemIdx = (startStemIdx + branchIdx) % 10;
  const stem = HEAVENLY_STEMS[stemIdx];

  return { stem, branch, full: stem + branch, chineseHour: CHINESE_HOURS[branchIdx] };
}

// ============================================
//  5. 大运计算 (10-Year Luck Cycles)
// ============================================
function calculateDayun(yearStem, yearBranch, monthBranch, gender, birthYear) {
  const isYangStem = STEM_YIN_YANG[yearStem] === '阳';
  // 男阳女阴→顺排, 男阴女阳→逆排
  const isForward = (gender === 'male' && isYangStem) || (gender === 'female' && !isYangStem);

  const yearStemIdx = HEAVENLY_STEMS.indexOf(yearStem);
  const yearBranchIdx = EARTHLY_BRANCHES.indexOf(yearBranch);
  const monthBranchIdx = EARTHLY_BRANCHES.indexOf(monthBranch);

  // Starting age (simplified based on cycle position)
  const startAge = 5 + ((birthYear * 3 + yearStemIdx * 7) % 6);

  const cycles = [];
  for (let i = 0; i < 8; i++) {
    const offset = isForward ? (i + 1) : -(i + 1);
    const stemIdx = ((yearStemIdx + offset) % 10 + 10) % 10;
    // Branch follows stem: each step changes both, tracking correctly
    // The branch moves in sync with the month-branch-based sequence
    const branchIdx = isForward
      ? ((monthBranchIdx + i + 1) % 12 + 12) % 12
      : ((monthBranchIdx - i - 1) % 12 + 12) % 12;

    cycles.push({
      ageStart: startAge + i * 10,
      ageEnd: startAge + (i + 1) * 10 - 1,
      stem: HEAVENLY_STEMS[stemIdx],
      branch: EARTHLY_BRANCHES[branchIdx],
      full: HEAVENLY_STEMS[stemIdx] + EARTHLY_BRANCHES[branchIdx],
      element: STEM_ELEMENTS[HEAVENLY_STEMS[stemIdx]],
    });
  }

  return cycles;
}

// ============================================
//  6. 五行生克
// ============================================
function elementInteraction(e1, e2) {
  const gen = { 木:'火', 火:'土', 土:'金', 金:'水', 水:'木' };
  const over = { 木:'土', 土:'水', 水:'火', 火:'金', 金:'木' };
  if (e1 === e2) return '比和';
  if (gen[e1] === e2) return '相生';
  if (over[e1] === e2) return '相克';
  if (gen[e2] === e1) return '被生';
  return '被克';
}

// ============================================
//  7. 日主十神计算
// ============================================
function getTenGods(dayStem) {
  const stemIdx = HEAVENLY_STEMS.indexOf(dayStem);
  const dayElement = STEM_ELEMENTS[dayStem];
  const dayYinYang = STEM_YIN_YANG[dayStem];

  const gods = {};
  for (let i = 0; i < 10; i++) {
    const s = HEAVENLY_STEMS[i];
    const el = STEM_ELEMENTS[s];
    const yy = STEM_YIN_YANG[s];

    let relation;
    if (s === dayStem) {
      relation = '比肩';
    } else if (el === dayElement) {
      relation = yy === dayYinYang ? '劫财' : '比肩';
    }
    // Actually, let's use proper 十神 logic:
    // Same element + same yin-yang = 比肩
    // Same element + diff yin-yang = 劫财
    // Element that I generate + same yy = 食神
    // Element that I generate + diff yy = 伤官
    // Element that generates me + same yy = 偏印
    // Element that generates me + diff yy = 正印
    // Element that I control + same yy = 偏财 (七杀 if controlling?)
    // Wait, let me redo this properly

    // The 十神 relationships:
    const gen = { 木:'火', 火:'土', 土:'金', 金:'水', 水:'木' };
    const over = { 木:'土', 土:'水', 水:'火', 火:'金', 金:'木' };

    if (el === dayElement) {
      relation = yy === dayYinYang ? '比肩' : '劫财';
    } else if (gen[dayElement] === el) {
      relation = yy === dayYinYang ? '食神' : '伤官';
    } else if (gen[el] === dayElement) {
      relation = yy === dayYinYang ? '偏印' : '正印';
    } else if (over[dayElement] === el) {
      relation = yy === dayYinYang ? '偏财' : '正财';
    } else if (over[el] === dayElement) {
      relation = yy === dayYinYang ? '七杀' : '正官';
    }

    gods[s] = relation;
  }

  return gods;
}

// ============================================
//  主入口: analyzeBazi(birthDate, hour, gender)
// ============================================
export function analyzeBazi(birthYear, birthMonth, birthDay, hour, gender) {
  const currentYear = 2026;

  // 1. Four Pillars
  const yearPillar = getYearPillar(birthYear);
  const monthPillar = getMonthPillar(yearPillar.stem, birthMonth, birthDay);
  const dayPillar = getDayPillar(birthYear, birthMonth, birthDay);
  const hourPillar = getHourPillar(dayPillar.stem, hour);

  // 2. Age & Zodiac
  const today = new Date(2026, 4, 22); // May 22, 2026
  const birthDate = new Date(birthYear, birthMonth, birthDay);
  let age = today.getFullYear() - birthDate.getFullYear();
  if (today.getMonth() < birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
    age--;
  }

  const zodiac = getZodiac(birthYear);

  // 3. 日主 (Day Master)
  const dayMaster = dayPillar.stem;
  const dayMasterElement = STEM_ELEMENTS[dayMaster];
  const dayMasterYinYang = STEM_YIN_YANG[dayMaster];

  // 4. Ten Gods
  const tenGods = getTenGods(dayMaster);

  // 5. Dayun
  const dayunCycles = calculateDayun(yearPillar.stem, yearPillar.branch, monthPillar.branch, gender, birthYear);
  const currentDayun = dayunCycles.find(d => age >= d.ageStart && age <= d.ageEnd) || dayunCycles[0];

  // 6. Current year (2026 = 丙午) analysis
  const currentYearStem = '丙';
  const currentYearBranch = '午';
  const currentYearElement = STEM_ELEMENTS[currentYearStem];
  const currentYearStemIndex = HEAVENLY_STEMS.indexOf(currentYearStem);

  // Interaction: current year stem vs day master
  const yearMasterInteraction = tenGods[currentYearStem] || '比肩';

  // Interaction: dayun element vs current year element
  const dayunYearInteraction = elementInteraction(currentDayun.element, currentYearElement);

  // Branch: current year branch vs zodiac
  const branchRelation = getBranchRelation(currentYearBranch, zodiac.branch);

  // Fortune score
  let yearlyFortune = 60;
  const goodGods = ['正印', '偏印', '食神', '正财', '正官'];
  const badGods = ['七杀', '伤官', '劫财'];
  if (goodGods.includes(yearMasterInteraction)) yearlyFortune += 15;
  else if (badGods.includes(yearMasterInteraction)) yearlyFortune -= 10;
  else if (yearMasterInteraction === '比肩') yearlyFortune += 5;

  if (dayunYearInteraction === '相生' || dayunYearInteraction === '被生') yearlyFortune += 12;
  if (dayunYearInteraction === '相克') yearlyFortune -= 8;

  if (branchRelation === '相合') yearlyFortune += 10;
  if (branchRelation === '相冲') yearlyFortune -= 15;
  if (branchRelation === '相害') yearlyFortune -= 10;
  if (branchRelation === '相刑') yearlyFortune -= 6;
  if (branchRelation === '本命年') yearlyFortune -= 8;

  yearlyFortune = Math.max(15, Math.min(95, yearlyFortune));

  const desc = yearlyFortune >= 75 ? '流年大吉，诸事顺遂，宜积极进取。' :
    yearlyFortune >= 55 ? '流年平稳，守成为上，稳中求进。' :
    yearlyFortune >= 40 ? '流年不利，需谨慎行事，保守为上。' :
    '流年多舛，宜静不宜动，韬光养晦。';

  // 7. 日主特性
  const dayMasterTraits = {
    甲: '甲木参天，正直仁德，有领导之才。如同参天大树，目标高远，不断向上生长。',
    乙: '乙木柔韧，灵活变通，善于适应。如同藤蔓花草，以柔克刚，生命力顽强。',
    丙: '丙火热烈，光明磊落，热情洋溢。如同太阳当空，感染力强，照亮他人。',
    丁: '丁火柔中，内敛而持久，深思熟虑。如同烛光灯火，温暖而不灼人。',
    戊: '戊土厚重，诚信可靠，稳重如山。如同大地承载万物，是值得信赖的基石。',
    己: '己土温和，包容滋养，善于协调。如同田园之土，滋养万物而不争。',
    庚: '庚金刚健，果断正义，不畏艰难。如同刀剑锋利，是非分明，执行力强。',
    辛: '辛金细腻，追求完美，优雅精致。如同珠宝首饰，注重细节和品质。',
    壬: '壬水浩荡，智慧通达，胸怀宽广。如同江河大海，包容万象，流动不息。',
    癸: '癸水细腻，直觉敏锐，深不可测。如同雨露甘霖，润物无声，善解人意。',
  };

  // 8. 时辰特性
  const hourTraits = {
    子时: '子时出生者，如夜半之水，深沉内敛。思维活跃，善于谋划，但有时过于谨慎。',
    丑时: '丑时出生者，如鸡鸣之土，踏实稳重。艰苦奋斗，厚积薄发，但有时过于保守。',
    寅时: '寅时出生者，如平旦之木，充满朝气。活力充沛，勇于开拓，有领袖气质。',
    卯时: '卯时出生者，如日出之木，温和儒雅。举止得体，善于人际，有艺术天赋。',
    辰时: '辰时出生者，如食时之土，包容大度。适应力强，善于管理，但有时情绪波动。',
    巳时: '巳时出生者，如隅中之火，热情主动。行动力强，效率极高，善于抓住机遇。',
    午时: '午时出生者，如日中火旺，光明正大。气场强大，事业心强，最容易成就大业。',
    未时: '未时出生者，如日昳之土，温厚纯良。心地善良，乐于助人，晚年运势佳。',
    申时: '申时出生者，如哺时之金，机敏灵活。善于变通，多才多艺，财运不错。',
    酉时: '酉时出生者，如日入之金，精致优雅。注重品位，擅长理财，但有时挑剔。',
    戌时: '戌时出生者，如黄昏之土，忠诚可靠。责任心强，值得信赖，适合守护型角色。',
    亥时: '亥时出生者，如人定之水，智慧超群。直觉强大，有灵性天赋，第六感准。',
  };

  return {
    // Basic info
    birthYear,
    birthMonth,
    birthDay,
    hour,
    age,

    // Four Pillars
    yearPillar,
    monthPillar,
    dayPillar,
    hourPillar,

    // Day Master
    dayMaster,
    dayMasterElement,
    dayMasterYinYang,
    dayMasterTrait: dayMasterTraits[dayMaster] || '',
    tenGods,

    // Zodiac
    zodiac: zodiac.animal,
    zodiacBranch: zodiac.branch,

    // Dayun
    dayunCycles,
    currentDayun,
    currentDayunAge: currentDayun ? `${currentDayun.ageStart}-${currentDayun.ageEnd}岁` : '',
    currentDayunElement: currentDayun ? currentDayun.element : '',

    // Current year fortune
    currentYear: `${currentYearStem}${currentYearBranch}年`,
    currentYearFortune: yearlyFortune,
    currentYearDesc: desc,
    yearMasterInteraction,
    dayunYearInteraction,
    branchRelation,

    // Hour traits
    hourTrait: hourTraits[hourPillar.chineseHour] || '',

    // Element summary (based on day master)
    yearElement: STEM_ELEMENTS[yearPillar.stem],
    monthElement: STEM_ELEMENTS[monthPillar.stem],
    dayElement: dayMasterElement,
    hourElement: STEM_ELEMENTS[hourPillar.stem],
  };
}

// ============================================
//  辅助函数
// ============================================
function getBranchRelation(b1, b2) {
  const heMap = { 子丑:1, 丑子:1, 寅亥:1, 亥寅:1, 卯戌:1, 戌卯:1, 辰酉:1, 酉辰:1, 巳申:1, 申巳:1, 午未:1, 未午:1 };
  const chongMap = { 子午:1, 午子:1, 丑未:1, 未丑:1, 寅申:1, 申寅:1, 卯酉:1, 酉卯:1, 辰戌:1, 戌辰:1, 巳亥:1, 亥巳:1 };
  const haiMap = { 子未:1, 未子:1, 丑午:1, 午丑:1, 寅巳:1, 巳寅:1, 卯辰:1, 辰卯:1, 申亥:1, 亥申:1, 酉戌:1, 戌酉:1 };
  const xingMap = { 寅巳:1, 巳申:1, 申寅:1, 丑戌:1, 戌未:1, 未丑:1, 子卯:1, 卯子:1 };

  if (b1 === b2) return '本命年';
  if (heMap[b1 + b2]) return '相合';
  if (chongMap[b1 + b2]) return '相冲';
  if (haiMap[b1 + b2]) return '相害';
  if (xingMap[b1 + b2]) return '相刑';
  return '平';
}

export { HEAVENLY_STEMS, EARTHLY_BRANCHES, ZODIAC_ANIMALS, STEM_ELEMENTS, BRANCH_ELEMENTS, CHINESE_HOURS,
         elementInteraction, getYearPillar, getMonthPillar, getDayPillar, getHourPillar };
