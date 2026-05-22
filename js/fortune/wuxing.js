// 五行平衡 — 五行分布计算与MBTI映射

const ELEMENT_DESCRIPTIONS = {
  木: {
    name: '木',
    color: '#5B8C5A',
    traits: ['仁爱', '生长', '条达', '创意'],
    organs: '肝、胆',
    direction: '东',
    season: '春',
    strong: '木气旺盛，如参天大树。您有强大的成长力和创造力，仁慈正直，但不免固执己见，有时缺乏灵活性。',
    weak: '木气不足，缺乏决断力和行动力。需要培养自信，多接触大自然，适当运动。',
    balanced: '木气平衡，既有原则又有弹性，能够在坚持与变通之间找到平衡。',
  },
  火: {
    name: '火',
    color: '#C41E3A',
    traits: ['热情', '礼仪', '升腾', '活力'],
    organs: '心、小肠',
    direction: '南',
    season: '夏',
    strong: '火气旺盛，热情如烈焰。您充满活力与感染力，但易急躁冲动，需要注意情绪管理。',
    weak: '火气不足，缺乏热情与动力。建议多参与社交活动，找到让自己热爱的目标。',
    balanced: '火气平衡，既有温暖人心的力量，又不会灼伤自己和他人。',
  },
  土: {
    name: '土',
    color: '#D4A843',
    traits: ['诚信', '包容', '承载', '稳重'],
    organs: '脾、胃',
    direction: '中',
    season: '长夏',
    strong: '土气旺盛，如大地般厚重可靠。您踏实稳重，但可能过于保守，缺乏变通。',
    weak: '土气不足，缺乏安全感和稳定性。需要建立规律的生活习惯，增强自信。',
    balanced: '土气平衡，沉稳可靠又不失灵活，是团队的基石。',
  },
  金: {
    name: '金',
    color: '#B8B8B8',
    traits: ['刚毅', '义气', '肃杀', '决断'],
    organs: '肺、大肠',
    direction: '西',
    season: '秋',
    strong: '金气旺盛，如刀剑般锋利果断。您原则性强，但可能过于刚硬，需学会以柔克刚。',
    weak: '金气不足，缺乏决断力和原则性。需要坚定立场，明确自己的边界。',
    balanced: '金气平衡，刚柔并济，既有原则又懂得适时变通。',
  },
  水: {
    name: '水',
    color: '#4A90D9',
    traits: ['智慧', '变通', '润下', '深沉'],
    organs: '肾、膀胱',
    direction: '北',
    season: '冬',
    strong: '水气旺盛，如深海般智慧深沉。您悟性极高，但可能过于深沉，让人捉摸不透。',
    weak: '水气不足，缺乏灵活性和智慧。需要多学习、多思考，拓宽视野。',
    balanced: '水气平衡，智慧灵动，能够灵活应对各种变化。',
  },
};

// MBTI to Five Elements mapping
// Each MBTI dimension corresponds to an element pair
const MBTI_ELEMENT_MAP = {
  E: { element: '火', weight: 1.5, reason: '外向性格如火焰般向外释放能量' },
  I: { element: '水', weight: 1.5, reason: '内向性格如静水般深沉内敛' },
  S: { element: '土', weight: 1.5, reason: '实感型重实际，如大地般务实' },
  N: { element: '木', weight: 1.5, reason: '直觉型富想象力，如树木般向上生长' },
  T: { element: '金', weight: 1.5, reason: '思考型理性果断，如金属般冷静' },
  F: { element: '火', weight: 1.5, reason: '情感型温暖热忱，如火焰般温暖' },
  J: { element: '金', weight: 1.5, reason: '判断型有条理，如金属般结构分明' },
  P: { element: '水', weight: 1.5, reason: '感知型灵活多变，如水般自由流动' },
};

// MBTI type descriptions with Five Elements
const MBTI_TYPE_DESCRIPTIONS = {
  INTJ: { title: '建筑师', element: '金水', desc: '金的决断力与水的深邃智慧结合。您善于长远规划，冷静而坚定，是战略型人格。五行建议：培养火元素以增强人际温暖。' },
  INTP: { title: '逻辑学家', element: '水木', desc: '水的灵动思维与木的创造力结合。您是天生的思想家，热爱探索真理。五行建议：补充土元素以增强执行力。' },
  ENTJ: { title: '指挥官', element: '火金', desc: '火的热情与金的决断结合。您天生是领导者，果敢而有远见。五行建议：培养水元素以增强同理心。' },
  ENTP: { title: '辩论家', element: '火水', desc: '火的活力与水的变通结合。您思维敏捷，善于辩论与创新。五行建议：补充土金以增强稳定性。' },
  INFJ: { title: '提倡者', element: '水火', desc: '火的情感深度与水的智慧结合。您有深刻的洞察力与理想主义。五行建议：补充木元素以增强行动力。' },
  INFP: { title: '调停者', element: '水木', desc: '水的柔性与木的生长力结合。您富有理想与同情心。五行建议：补充金元素以增强决断力。' },
  ENFJ: { title: '主人公', element: '火木', desc: '火的感染力与木的仁爱结合。您是天然的教育者和引导者。五行建议：补充水元素以增强内省。' },
  ENFP: { title: '竞选者', element: '火水', desc: '火的热情与水的灵动结合。您充满创意与感染力。五行建议：补充土元素以增强专注力。' },
  ISTJ: { title: '物流师', element: '土金', desc: '土的稳重与金的原则性结合。您是最可靠的人，注重事实与秩序。五行建议：补充木元素以增强灵活性。' },
  ISFJ: { title: '守卫者', element: '土火', desc: '土的包容与火的温暖结合。您默默守护所爱之人。五行建议：补充水元素以增强变通。' },
  ESTJ: { title: '总经理', element: '金火', desc: '金的原则与火的行动力结合。您是高效的管理者。五行建议：补充水木以增强柔性与创新。' },
  ESFJ: { title: '执政官', element: '火土', desc: '火的热情与土的包容结合。您是社交的中心，照顾他人。五行建议：补充金水以增强理性与独立。' },
  ISTP: { title: '鉴赏家', element: '金水', desc: '金的精准与水的灵活结合。您善于动手解决问题。五行建议：补充火元素以增强社交能力。' },
  ISFP: { title: '探险家', element: '木水', desc: '木的创造力与水的感性结合。您是艺术家气质的人格。五行建议：补充土金以增强稳定性。' },
  ESTP: { title: '企业家', element: '火金', desc: '火的行动力与金的果断结合。您是天生的冒险家。五行建议：补充水元素以增加深思熟虑。' },
  ESFP: { title: '表演者', element: '火木', desc: '火的活力与木的创造力结合。您是快乐的传播者。五行建议：补充金水以增强自律与深度。' },
};

// Calculate element distribution from name elements + birth element + MBTI mapping
export function calculateElements(nameElement, birthElement, mbti) {
  // Base count: start with 1 for each
  const counts = { 木: 1, 火: 1, 土: 1, 金: 1, 水: 1 };

  // Add from name element
  counts[nameElement] = (counts[nameElement] || 0) + 2;

  // Add from birth element
  counts[birthElement] = (counts[birthElement] || 0) + 2;

  // Add from MBTI
  if (mbti && mbti.length === 4) {
    for (const dim of mbti) {
      const mapping = MBTI_ELEMENT_MAP[dim];
      if (mapping) {
        counts[mapping.element] = (counts[mapping.element] || 0) + mapping.weight;
      }
    }
  }

  // Normalize to 0-100
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const normalized = {};
  for (const [elem, count] of Object.entries(counts)) {
    normalized[elem] = Math.round((count / total) * 100);
  }

  // Determine balance
  const scores = Object.entries(normalized);
  const maxElem = scores.reduce((a, b) => a[1] > b[1] ? a : b);
  const minElem = scores.reduce((a, b) => a[1] < b[1] ? a : b);

  const strong = scores.filter(([,v]) => v > 25).map(([k]) => k);
  const weak = scores.filter(([,v]) => v < 15).map(([k]) => k);
  const balanced = scores.filter(([,v]) => v >= 15 && v <= 25).map(([k]) => k);

  return {
    scores: normalized,
    strong,
    weak,
    balanced,
    dominantElement: maxElem[0],
    weakestElement: minElem[0],
    interpretation: {
      strong: strong.map(e => ELEMENT_DESCRIPTIONS[e]?.strong || '').filter(Boolean),
      weak: weak.map(e => ELEMENT_DESCRIPTIONS[e]?.weak || '').filter(Boolean),
      balanced: balanced.map(e => ELEMENT_DESCRIPTIONS[e]?.balanced || '').filter(Boolean),
    },
    recommendations: getBalanceRecommendations(strong, weak),
  };
}

// Get recommendations for balancing elements
function getBalanceRecommendations(strong, weak) {
  const recs = [];
  const controlling = { 木: '金', 火: '水', 土: '木', 金: '火', 水: '土' };
  const generating = { 木: '水', 火: '木', 土: '火', 金: '土', 水: '金' };

  for (const w of weak) {
    // Recommend activities that strengthen weak elements
    const gen = generating[w];
    if (gen) recs.push(`补充${w}元素：多接触${ELEMENT_DESCRIPTIONS[w]?.direction}方、${ELEMENT_DESCRIPTIONS[w]?.season}季的能量`);

    // Check if the controlling element is too strong
    const ctrl = controlling[w];
    if (strong.includes(ctrl)) {
      recs.push(`${ctrl}过旺克${w}，需注意${ELEMENT_DESCRIPTIONS[w]?.organs}的养护`);
    }
  }

  return recs;
}

// Get MBTI type info
export function getMBTITypeInfo(mbti) {
  if (!mbti || mbti.length !== 4) return null;
  return MBTI_TYPE_DESCRIPTIONS[mbti.toUpperCase()] || null;
}

// Get all element descriptions
export function getElementDescriptions() {
  return ELEMENT_DESCRIPTIONS;
}

// Get MBTI element mapping details
export function getMBTIElementDetails(mbti) {
  if (!mbti || mbti.length !== 4) return [];
  return [...mbti].map(dim => ({
    dimension: dim,
    ...MBTI_ELEMENT_MAP[dim],
  }));
}
