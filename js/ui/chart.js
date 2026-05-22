// ECharts rendering — K-line chart + Five Elements radar

// Render the life K-line candlestick chart
export function renderKLineChart(containerId, lifeData, currentAge) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  // Dispose existing chart instance
  const existing = echarts.getInstanceByDom(container);
  if (existing) existing.dispose();

  const chart = echarts.init(container, null, {
    devicePixelRatio: window.devicePixelRatio || 1,
  });

  const { data } = lifeData;
  const ages = data.map(d => d.age);

  // Prepare candlestick data: [open, close, low, high]
  const candlestickData = data.map(d => [d.open, d.close, d.low, d.high]);

  // Prepare line data for each track
  const careerData = data.map(d => d.career);
  const loveData = data.map(d => d.love);
  const healthData = data.map(d => d.health);
  const wealthData = data.map(d => d.wealth);
  const overallData = data.map(d => d.overall);

  // Mark current age
  const currentFortune = data[Math.min(currentAge, data.length - 1)]?.overall || 50;

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(26,26,26,.92)',
      borderColor: '#D4A843',
      borderWidth: 1,
      textStyle: { color: '#F5F0E8', fontSize: 13, fontFamily: 'Noto Sans SC' },
      formatter(params) {
        const age = params[0]?.axisValue || '';
        let html = `<div style="font-weight:700;margin-bottom:6px;font-size:14px">📅 ${age}岁</div>`;
        for (const p of params) {
          if (p.seriesName === 'K线') {
            const [open, close, low, high] = p.data;
            html += `<div style="margin:2px 0">📊 运势: 开${open} 收<strong>${close}</strong> 高${high} 低${low}</div>`;
          } else if (p.seriesType === 'line') {
            html += `<div style="margin:2px 0;color:${p.color}">${p.marker} ${p.seriesName}: <strong>${p.data}</strong></div>`;
          }
        }
        return html;
      },
    },
    legend: {
      data: ['总体运势', '事业运', '感情运', '健康运', '财运'],
      bottom: 0,
      textStyle: { color: '#666', fontSize: 12, fontFamily: 'Noto Sans SC' },
      itemWidth: 16,
      itemHeight: 8,
    },
    grid: {
      top: 20,
      right: 30,
      bottom: 40,
      left: 50,
    },
    xAxis: {
      type: 'category',
      data: ages,
      axisLine: { lineStyle: { color: '#E8E0D0' } },
      axisTick: { show: false },
      axisLabel: {
        color: '#999',
        fontSize: 11,
        fontFamily: 'Noto Sans SC',
        interval: 9,
        formatter: v => v % 10 === 0 || v === currentAge ? v + '岁' : '',
      },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      interval: 20,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: '#999',
        fontSize: 11,
        fontFamily: 'Noto Sans SC',
        formatter: v => {
          if (v >= 70) return v + ' 吉';
          if (v >= 40) return v + '';
          return v + ' 凶';
        },
      },
      splitLine: { lineStyle: { color: '#F0EBE0', type: 'dashed' } },
    },
    dataZoom: [
      {
        type: 'slider',
        start: Math.max(0, ((currentAge - 15) / 80) * 100),
        end: Math.min(100, ((currentAge + 15) / 80) * 100),
        height: 16,
        bottom: 28,
        borderColor: '#E8E0D0',
        backgroundColor: '#F5F0E8',
        fillerColor: 'rgba(212,168,67,.15)',
        handleStyle: { color: '#D4A843' },
        textStyle: { color: '#999', fontSize: 10 },
      },
      { type: 'inside' },
    ],
    series: [
      {
        name: 'K线',
        type: 'candlestick',
        data: candlestickData,
        itemStyle: {
          color: '#C41E3A',
          color0: '#5B8C5A',
          borderColor: '#C41E3A',
          borderColor0: '#5B8C5A',
        },
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { color: '#D4A843', type: 'dashed', width: 1.5 },
          data: [{ xAxis: currentAge, label: { formatter: `${currentAge}岁`, color: '#D4A843', fontSize: 12 } }],
        },
        markPoint: {
          data: [{
            name: '当前',
            coord: [currentAge, currentFortune],
            value: currentFortune,
            symbol: 'pin',
            symbolSize: 36,
            itemStyle: { color: '#C41E3A' },
            label: {
              show: true,
              color: '#fff',
              fontSize: 9,
              fontFamily: 'Noto Sans SC',
              formatter: `${currentFortune}`,
            },
          }],
        },
      },
      {
        name: '总体运势', type: 'line', data: overallData,
        lineStyle: { color: '#C41E3A', width: 1.5, opacity: .6 },
        itemStyle: { color: '#C41E3A' },
        symbol: 'none',
        smooth: true,
        emphasis: { focus: 'series' },
      },
      {
        name: '事业运', type: 'line', data: careerData,
        lineStyle: { color: '#D4A843', width: 1.2, opacity: .5 },
        itemStyle: { color: '#D4A843' },
        symbol: 'none',
        smooth: true,
        emphasis: { focus: 'series' },
      },
      {
        name: '感情运', type: 'line', data: loveData,
        lineStyle: { color: '#E8849A', width: 1.2, opacity: .5 },
        itemStyle: { color: '#E8849A' },
        symbol: 'none',
        smooth: true,
        emphasis: { focus: 'series' },
      },
      {
        name: '健康运', type: 'line', data: healthData,
        lineStyle: { color: '#5B8C5A', width: 1.2, opacity: .5 },
        itemStyle: { color: '#5B8C5A' },
        symbol: 'none',
        smooth: true,
        emphasis: { focus: 'series' },
      },
      {
        name: '财运', type: 'line', data: wealthData,
        lineStyle: { color: '#4A90D9', width: 1.2, opacity: .5 },
        itemStyle: { color: '#4A90D9' },
        symbol: 'none',
        smooth: true,
        emphasis: { focus: 'series' },
      },
    ],
  };

  chart.setOption(option);

  // Resize handler
  const resizeHandler = () => chart.resize();
  window.addEventListener('resize', resizeHandler);

  // Store cleanup
  chart._cleanup = () => window.removeEventListener('resize', resizeHandler);

  return chart;
}

// Render Five Elements radar chart
export function renderWuxingRadar(containerId, elementScores) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  const existing = echarts.getInstanceByDom(container);
  if (existing) existing.dispose();

  const chart = echarts.init(container, null, {
    devicePixelRatio: window.devicePixelRatio || 1,
  });

  // elementScores = { 木: 25, 火: 20, 土: 20, 金: 15, 水: 20 }
  const elements = ['木', '火', '土', '金', '水'];
  const values = elements.map(e => elementScores[e] || 0);
  const colors = ['#5B8C5A', '#C41E3A', '#D4A843', '#B8B8B8', '#4A90D9'];

  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(26,26,26,.9)',
      borderColor: '#D4A843',
      textStyle: { color: '#F5F0E8', fontSize: 13, fontFamily: 'Noto Sans SC' },
    },
    radar: {
      center: ['50%', '50%'],
      radius: '65%',
      indicator: elements.map(e => ({ name: e, max: 40 })),
      axisName: {
        color: '#666',
        fontSize: 14,
        fontFamily: 'Noto Serif SC',
        fontWeight: 'bold',
      },
      splitArea: {
        areaStyle: { color: ['rgba(212,168,67,.03)', 'rgba(212,168,67,.06)'] },
      },
      splitLine: { lineStyle: { color: '#E8E0D0' } },
    },
    series: [{
      type: 'radar',
      data: [{
        value: values,
        name: '五行分布',
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 1, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(196,30,58,.25)' },
              { offset: 1, color: 'rgba(212,168,67,.25)' },
            ],
          },
        },
        lineStyle: { color: '#C41E3A', width: 2 },
        itemStyle: { color: '#C41E3A' },
      }],
      symbol: 'circle',
      symbolSize: 6,
    }],
  };

  chart.setOption(option);

  const resizeHandler = () => chart.resize();
  window.addEventListener('resize', resizeHandler);
  chart._cleanup = () => window.removeEventListener('resize', resizeHandler);

  return chart;
}

// Dispose chart instances
export function disposeChart(chart) {
  if (chart && chart._cleanup) {
    chart._cleanup();
    chart.dispose();
  }
}
