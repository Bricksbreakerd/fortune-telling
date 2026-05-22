// 生肖命理 — 12生肖特性与流年运势

const ZODIAC_DATA = {
  鼠: {
    name: '鼠',
    emoji: '🐭',
    element: '水',
    traits: '聪明机智，善于交际，具有敏锐的直觉和适应能力。但有时过于谨慎，容易错失良机。',
    lucky: ['牛', '龙', '猴'],
    unlucky: ['马', '兔', '羊'],
    career: '适合金融、科研、策划等需要精细思维的领域。',
    love: '与属牛、属龙、属猴者最为相配，彼此互补。',
    years: [2008, 1996, 1984, 1972, 1960, 1948],
  },
  牛: {
    name: '牛',
    emoji: '🐮',
    element: '土',
    traits: '勤奋踏实，有耐心和毅力，责任感强。但有时过于固执，不懂变通。',
    lucky: ['鼠', '蛇', '鸡'],
    unlucky: ['羊', '马', '狗'],
    career: '适合农业、建筑、教育等需要坚持和耐心的领域。',
    love: '与属鼠、属蛇、属鸡者最为和谐。',
    years: [2009, 1997, 1985, 1973, 1961, 1949],
  },
  虎: {
    name: '虎',
    emoji: '🐯',
    element: '木',
    traits: '勇敢自信，富有领导力与冒险精神。但有时冲动急躁，缺乏耐心。',
    lucky: ['马', '狗', '猪'],
    unlucky: ['猴', '蛇'],
    career: '适合管理、军警、创业等需要胆识与决断的领域。',
    love: '与属马、属狗、属猪者最为投缘。',
    years: [2010, 1998, 1986, 1974, 1962, 1950],
  },
  兔: {
    name: '兔',
    emoji: '🐰',
    element: '木',
    traits: '温和优雅，心思细腻，有艺术天赋。但有时过于敏感，缺乏安全感。',
    lucky: ['羊', '狗', '猪'],
    unlucky: ['鸡', '鼠', '龙'],
    career: '适合艺术、设计、医疗、教育等人文领域。',
    love: '与属羊、属狗、属猪者最为和睦。',
    years: [2011, 1999, 1987, 1975, 1963, 1951],
  },
  龙: {
    name: '龙',
    emoji: '🐲',
    element: '土',
    traits: '气度不凡，志向远大，天生具有领袖魅力。但有时过于理想化，好高骛远。',
    lucky: ['鼠', '猴', '鸡'],
    unlucky: ['狗', '牛', '兔'],
    career: '适合政治、企业高管、演艺等需要气场和影响力的领域。',
    love: '与属鼠、属猴、属鸡者最为契合。',
    years: [2012, 2000, 1988, 1976, 1964, 1952],
  },
  蛇: {
    name: '蛇',
    emoji: '🐍',
    element: '火',
    traits: '智慧深邃，直觉强大，善于谋略与规划。但有时过于神秘，让人难以接近。',
    lucky: ['牛', '鸡', '猴'],
    unlucky: ['猪', '虎'],
    career: '适合研究、哲学、投资、心理学等需要深度思考的领域。',
    love: '与属牛、属鸡者最为默契。',
    years: [2013, 2001, 1989, 1977, 1965, 1953],
  },
  马: {
    name: '马',
    emoji: '🐴',
    element: '火',
    traits: '热情奔放，行动力强，热爱自由。但有时缺乏耐心，做事三分钟热度。',
    lucky: ['虎', '羊', '狗'],
    unlucky: ['鼠', '牛'],
    career: '适合销售、旅游、体育、媒体等充满活力的领域。',
    love: '与属虎、属羊、属狗者最为般配。',
    years: [2014, 2002, 1990, 1978, 1966, 1954],
  },
  羊: {
    name: '羊',
    emoji: '🐑',
    element: '土',
    traits: '温文尔雅，心地善良，富有同情心与创造力。但有时缺乏主见，易受他人影响。',
    lucky: ['兔', '马', '猪'],
    unlucky: ['牛', '鼠'],
    career: '适合文学、音乐、护理、慈善等温柔的领域。',
    love: '与属兔、属马、属猪者最幸福。',
    years: [2015, 2003, 1991, 1979, 1967, 1955],
  },
  猴: {
    name: '猴',
    emoji: '🐵',
    element: '金',
    traits: '机智灵活，多才多艺，善于解决问题。但有时过于狡猾，缺乏恒心。',
    lucky: ['鼠', '龙', '蛇'],
    unlucky: ['虎', '猪'],
    career: '适合科技、娱乐、公关、创新领域。',
    love: '与属鼠、属龙者最为投机。',
    years: [2016, 2004, 1992, 1980, 1968, 1956],
  },
  鸡: {
    name: '鸡',
    emoji: '🐔',
    element: '金',
    traits: '勤奋守时，注重细节，追求完美。但有时过于挑剔，给人压力。',
    lucky: ['牛', '龙', '蛇'],
    unlucky: ['兔', '狗'],
    career: '适合会计、审计、编辑、质量管理等需要严谨的领域。',
    love: '与属牛、属龙、属蛇者最为和谐。',
    years: [2017, 2005, 1993, 1981, 1969, 1957],
  },
  狗: {
    name: '狗',
    emoji: '🐶',
    element: '土',
    traits: '忠诚正直，有正义感，值得信赖。但有时过于保守，不太会变通。',
    lucky: ['虎', '兔', '马'],
    unlucky: ['龙', '鸡', '羊'],
    career: '适合法律、安保、社会服务、教学等领域。',
    love: '与属虎、属兔、属马者最为投合。',
    years: [2018, 2006, 1994, 1982, 1970, 1958],
  },
  猪: {
    name: '猪',
    emoji: '🐷',
    element: '水',
    traits: '宽厚大度，诚实善良，知足常乐。但有时过于天真，容易被人利用。',
    lucky: ['虎', '兔', '羊'],
    unlucky: ['蛇', '猴'],
    career: '适合服务业、餐饮、艺术、公益等领域。',
    love: '与属虎、属兔、属羊者最为甜蜜。',
    years: [2019, 2007, 1995, 1983, 1971, 1959],
  },
};

// Get zodiac data for a specific zodiac animal
export function getZodiacData(zodiacName) {
  return ZODIAC_DATA[zodiacName] || null;
}

// Analyze zodiac fortune for current year
export function analyzeZodiac(zodiacName, yearElement) {
  const data = ZODIAC_DATA[zodiacName];
  if (!data) return null;

  // Current year (2026 = Fire Horse 丙午)
  const currentYearAnimal = '马';
  const currentYearElement = '火';

  // Check if 本命年 (same zodiac as current year)
  const isBenMingNian = zodiacName === currentYearAnimal;

  // Element interaction
  const interactions = {
    木火: '相生·吉',
    火土: '相生·吉',
    土金: '相生·吉',
    金水: '相生·吉',
    水木: '相生·吉',
    木土: '相克·凶',
    土水: '相克·凶',
    水火: '相克·凶',
    火金: '相克·凶',
    金木: '相克·凶',
  };
  const interactionKey = data.element + currentYearElement;
  const interaction = interactions[interactionKey] || '比和·平';

  let fortuneScore = 70;
  let advice = '';

  if (isBenMingNian) {
    fortuneScore -= 15;
    advice = '今年是您的本命年，传统上认为运势波动较大，建议穿红色衣物化解，凡事低调谨慎。';
  }

  if (interaction.includes('相生')) {
    fortuneScore += 15;
    if (!isBenMingNian) advice = '流年五行相生，运势较为顺畅，是发展和突破的好时机。';
  } else if (interaction.includes('相克')) {
    fortuneScore -= 10;
    if (!isBenMingNian) advice = '流年五行相克，需注意人际关系和健康问题，做事需多留余地。';
  } else {
    advice = advice || '流年运势平稳，宜按部就班，稳中求进。';
  }

  // Check if current year animal is in lucky/unlucky list
  if (data.lucky.includes(currentYearAnimal)) {
    fortuneScore += 10;
    advice += '且与太岁相合，贵人运强。';
  }
  if (data.unlucky.includes(currentYearAnimal)) {
    fortuneScore -= 10;
    advice += '且与太岁不合，需防范小人。';
  }

  fortuneScore = Math.max(25, Math.min(95, fortuneScore));

  return {
    ...data,
    isBenMingNian,
    currentYearFortune: fortuneScore,
    interaction,
    advice,
    luckyMatch: data.lucky.includes(currentYearAnimal),
    unluckyMatch: data.unlucky.includes(currentYearAnimal),
  };
}

// Get all zodiac years for display
export function getAllZodiacs() {
  return Object.entries(ZODIAC_DATA).map(([name, data]) => ({
    name,
    ...data,
  }));
}
