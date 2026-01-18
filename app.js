function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
// ====== 应用状态 ======
let listeningHistory = [];
let selectedMood = '';

let selectedScore = '';
let selectedGenre = '';
let selectedEra = '';
let editingId = null;
let recordToDelete = null;
let currentPage = 'home';
let currentTimeRange = 'all';

// 作品类型列表
const GENRES = [
    { id: 'symphony', name: '交响曲', icon: '🎻' },
    { id: 'concerto', name: '协奏曲', icon: '🎹' },
    { id: 'sonata', name: '奏鸣曲', icon: '🎹' },
    { id: 'chamber', name: '室内乐', icon: '🎶' },
    { id: 'opera', name: '歌剧', icon: '🎭' },
    { id: 'other', name: '其他', icon: '🎵' }
];

// ====== 成就系统 ======

// 成就定义
const ACHIEVEMENTS = {
    // 聆听成就
    first_listen: {
        id: 'first_listen',
        title: '初入殿堂',
        description: '记录第一次古典乐聆听',
        icon: '🎵',
        category: 'listening',
        points: 5,
        condition: (stats) => listeningHistory.length >= 1,
        unlockedAt: null
    },
    ten_listens: {
        id: 'ten_listens',
        title: '入门乐迷',
        description: '记录10次古典乐聆听',
        icon: '🎶',
        category: 'listening',
        points: 100,
        condition: (stats) => listeningHistory.length >= 10,
        unlockedAt: null
    },

    thirty_listens: {
        id: 'thirty_listens',
        title: '正式入坑',
        description: '记录30次古典乐聆听',
        icon: '🎹',
        category: 'listening',
        points: 400,
        condition: (stats) => listeningHistory.length >= 30,
        unlockedAt: null
    },
    hundred_listens: {
        id: 'hundred_listens',
        title: '资深乐迷',
        description: '记录100次古典乐聆听',
        icon: '🎻',
        category: 'listening',
        points: 800,
        condition: (stats) => listeningHistory.length >= 100,
        unlockedAt: null
    },

    hundred5_listens: {
        id: 'hundred5_listens',
        title: '登峰造极',
        description: '记录500次古典乐聆听',
        icon: '🎧',
        category: 'listening',
        points: 1500,
        condition: (stats) => listeningHistory.length >= 500,
        unlockedAt: null
    },

    thousand2_listens: {
        id: 'thousand2_listens',
        title: '举世无双',
        description: '记录2000次古典乐聆听',
        icon: '🥇',
        category: 'listening',
        points: 3000,
        condition: (stats) => listeningHistory.length >= 2000,
        unlockedAt: null
    },
    
    // 时长成就

    quater_hour: {
        id: 'quater_hour',
        title: '岁月如梭',
        description: '累计聆听15分钟',
        icon: '⌚️',
        category: 'duration',
        points: 5,
        condition: (stats) => stats.totalDuration >= 15,
        unlockedAt: null
    },
    one_hour: {
        id: 'one_hour',
        title: '时光流逝',
        description: '累计聆听1小时',
        icon: '⏱️',
        category: 'duration',
        points: 15,
        condition: (stats) => stats.totalDuration >= 60,
        unlockedAt: null
    },

    five_hours: {
        id: 'five_hours',
        title: '似水流年',
        description: '累计聆听5小时',
        icon: '⏰',
        category: 'duration',
        points: 100,
        condition: (stats) => stats.totalDuration >= 300,
        unlockedAt: null
    },
    ten_hours: {
        id: 'ten_hours',
        title: '时光旅人',
        description: '累计聆听10小时',
        icon: '⏳',
        category: 'duration',
        points: 150,
        condition: (stats) => stats.totalDuration >= 600,
        unlockedAt: null
    },
    hundred_hours: {
        id: 'hundred_hours',
        title: '时间大师',
        description: '累计聆听100小时',
        icon: '🕰️',
        category: 'duration',
        points: 500,
        condition: (stats) => stats.totalDuration >= 6000,
        unlockedAt: null
    },

    thousand_hours: {
        id: 'thousand_hours',
        title: '光阴似箭',
        description: '累计聆听1000小时',
        icon: '🏆',
        category: 'duration',
        points: 2000,
        condition: (stats) => stats.totalDuration >= 60000,
        unlockedAt: null
    },
    full_concert: {
        id: 'full_concert',
        title: '完整音乐会',
        description: '单次聆听超过90分钟',
        icon: '🎭',
        category: 'duration',
        points: 200,
        condition: (stats) => stats.longestRecord && stats.longestRecord.duration >= 90,
        unlockedAt: null
    },
    
    // 作曲家成就
    three_composers: {
        id: 'three_composers',
        title: '多元品味',
        description: '聆听3位不同作曲家的作品',
        icon: '👥',
        category: 'composer',
        points: 25,
        condition:(stats) => stats.composerCounts >= 3,
        unlockedAt: null
    },
    ten_composers: {
        id: 'ten_composers',
        title: '博学多闻',
        description: '聆听10位不同作曲家的作品',
        icon: '🎓',
        category: 'composer',
        points: 300,
        condition: (stats) => stats.composerCounts >= 10,
        unlockedAt: null
    },
    composer_explorer: {
        id: 'composer_explorer',
        title: '作曲家探索者',
        description: '聆听25位不同作曲家的作品',
        icon: '🗺️',
        category: 'composer',
        points: 1000,
        condition: stats.composerCounts >= 25,
        unlockedAt: null
    },
    
    // 探索成就
    all_genres: {
        id: 'all_genres',
        title: '全类型大师',
        description: '聆听所有类型的古典乐作品',
        icon: '🎭',
        category: 'variety',
        points: 300,
        condition: (stats) => stats.totalGenres >= 6, // 假设有6种类型
        unlockedAt: null
    },
    all_moods: {
        id: 'all_moods',
        title: '情感丰富',
        description: '体验所有8种聆听情绪',
        icon: '🌈',
        category: 'variety',
        points: 300,
        condition: (stats) => stats.totalMoods >= 8,
        unlockedAt: null
    },
    
    // 坚持成就
    three_days: {
        id: 'three_days',
        title: '三日之约',
        description: '连续3天记录聆听',
        icon: '📅',
        category: 'consistency',
        points: 100,
        condition: (stats) => stats.consecutiveDays >= 3,
        unlockedAt: null
    },
    weekly_listener: {
        id: 'weekly_listener',
        title: '每周乐迷',
        description: '连续7天记录聆听',
        icon: '📆',
        category: 'consistency',
        points: 300,
        condition: (stats) => stats.consecutiveDays >= 7,
        unlockedAt: null
    },
    monthly_master: {
        id: 'monthly_master',
        title: '月度大师',
        description: '连续30天记录聆听',
        icon: '🗓️',
        category: 'consistency',
        points: 1000,
        condition: (stats) => stats.consecutiveDays >= 30,
        unlockedAt: null
    },

    yearly_master: {
        id: 'yearly_master',
        title: '年度大师',
        description: '连续365天记录聆听',
        icon: '🏆',
        category: 'consistency',
        points: 4000,
        condition: (stats) => stats.consecutiveDays >= 365,
        unlockedAt: null
    },
    year_of_music: {
        id: 'year_of_music',
        title: '音乐之年',
        description: '活跃聆听超过365天',
        icon: '🎊',
        category: 'consistency',
        points: 800,
        condition: (stats) => stats.activeDays >= 365,
        unlockedAt: null
    },
    week_of_music: {
        id: 'week_of_music',
        title: '音乐之周',
        description: '活跃聆听超过7天',
        icon: '🔥',
        category: 'consistency',
        points: 100,
        condition: (stats) => stats.activeDays >= 7,
        unlockedAt: null
    },
    week_of_month: {
        id: 'week_of_month',
        title: '音乐之月',
        description: '活跃聆听超过30天',
        icon: '🤩',
        category: 'consistency',
        points: 300,
        condition: (stats) => stats.activeDays >= 30,
        unlockedAt: null
    }
};

// ====== 等级系统配置 ======

const LEVELS = [
    {
        level: 1,
        name: "入门听众",
        icon: "🎧",
        minScore: 0,
        maxScore: 500,
        description: "刚开始探索古典乐世界",
        rewards: [
            "基础聆听记录功能",
            "简单的统计图表",
            "解锁基础成就"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #6C63FF77)"
    },
    {
        level: 2,
        name: "古典乐爱好者",
        icon: "🎵",
        minScore: 501,
        maxScore: 1200,
        description: "开始形成自己的音乐品味",
        rewards: [
            "解锁作品详情页面",
            "版本比较功能",
            "更详细的统计图表"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #8a84ff77)"
    },
    {
        level: 3,
        name: "资深乐迷",
        icon: "🎻",
        minScore: 1201,
        maxScore: 2000,
        description: "对古典乐有深入了解",
        rewards: [
            "作曲家详情页面",
            "时间线分析",
            "高级筛选功能"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #a89eff77)"
    },
    {
        level: 4,
        name: "音乐鉴赏家",
        icon: "🎼",
        minScore: 2001,
        maxScore: 3000,
        description: "能够欣赏不同风格和时期的作品",
        rewards: [
            "聆听习惯分析",
            "个性化推荐",
            "数据导出功能"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #c8c4ff77)"
    },
    {
        level: 5,
        name: "音乐学者",
        icon: "📚",
        minScore: 3001,
        maxScore: 4500,
        description: "对音乐理论和历史有深入研究",
        rewards: [
            "深度数据分析",
            "对比聆听功能",
            "年度报告生成"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #e8e7ff77)"
    },
    {
        level: 6,
        name: "音乐大师",
        icon: "👑",
        minScore: 4501,
        maxScore: 9500,
        description: "在古典乐领域有卓越造诣",
        rewards: [
            "高级可视化图表",
            "音乐知识库访问",
            "专业分析工具"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #FFC10777)"
    },
    {
        level: 7,
        name: "音乐巨匠",
        icon: "🏛️",
        minScore: 9501,
        maxScore: 15500,
        description: "古典乐世界的权威",
        rewards: [
            "所有高级功能",
            "专属界面主题",
            "高级数据导出格式"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #FF980077)"
    },
    {
        level: 8,
        name: "音乐传奇",
        icon: "🌟",
        minScore: 15501,
        maxScore: 25000,
        description: "在音乐史上留下印记",
        rewards: [
            "传奇级统计报告",
            "音乐社交功能",
            "专家级分析工具"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #FF572277)"
    },
    {
        level: 9,
        name: "音乐之神",
        icon: "⚡",
        minScore: 25001,
        maxScore: 45000,
        description: "音乐领域的至高存在",
        rewards: [
            "所有功能完全解锁",
            "专属音乐神殿",
            "永恒的音乐记忆"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #9C27B077)"
    },
    {
        level: 10,
        name: "名扬天下",
        icon: "🏆",
        minScore: 45001,
        maxScore: 100000,
        description: "音乐领域的传奇人物",
        rewards: [
            "所有功能完全解锁",
            "专属音乐神殿",
            "永恒的音乐记忆"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #f91f1f77)"
    },
    {
        level: 11,
        name: "名垂青史",
        icon: "👑",
        minScore:100001,
        maxScore: Infinity,
        description: "音乐领域的第一人",
        rewards: [
            "所有功能完全解锁",
            "专属音乐神殿",
            "永恒的音乐记忆"
        ],
        color: "linear-gradient(135deg, rgba(108, 99, 255, 0.2), #fff20077)"
    }
];

// ====== 深度统计页面功能 ======

// 渲染深度统计页面
function renderDeepStatsPage() {
    const currentLevel = getCurrentLevel(calculateUserScore().totalScore);
    const isUnlocked = currentLevel.level >= 3;
    
    if (!isUnlocked) {
        // 显示锁定状态
        showDeepStatsLocked(currentLevel);
        return;
    }
    
    // 显示深度统计内容
    showDeepStatsContent();
    
    // 渲染所有深度统计图表
    renderDeepStatsCharts();
    
    // 更新个性化洞察
    updatePersonalInsights();
}

// 显示深度统计锁定状态
function showDeepStatsLocked(currentLevel) {
    const lockElement = document.getElementById('deep-stats-lock');
    const contentElement = document.getElementById('deep-stats-content');
    
    if (lockElement && contentElement) {
        lockElement.style.display = 'flex';
        contentElement.style.display = 'none';
        
        // 更新锁定信息
        document.getElementById('current-level-deep').textContent = currentLevel.level;
        document.getElementById('current-title-deep').textContent = currentLevel.name;
        
        // 计算升级进度
        const nextLevel = LEVELS.find(l => l.level === 3);
        const scoreData = calculateUserScore();
        const progress = nextLevel ? Math.min((scoreData.totalScore / nextLevel.minScore) * 100, 100) : 0;
        const pointsNeeded = nextLevel ? Math.max(0, nextLevel.minScore - scoreData.totalScore) : 0;
        
        document.getElementById('deep-lock-progress').style.width = `${progress}%`;
        document.getElementById('points-needed-deep').textContent = pointsNeeded;
    }
}

// 显示深度统计内容
function showDeepStatsContent() {
    const lockElement = document.getElementById('deep-stats-lock');
    const contentElement = document.getElementById('deep-stats-content');
    
    if (lockElement && contentElement) {
        lockElement.style.display = 'none';
        contentElement.style.display = 'block';
        
        // 添加显示动画
        setTimeout(() => {
            contentElement.classList.add('show');
        }, 100);
    }
}

// 渲染所有深度统计图表
function renderDeepStatsCharts() {
    // 渲染聆听时长趋势图
    renderDurationTrendChart();
    
    // 渲染时间分布图表
    renderTimeDistributionCharts();
    
    // 渲染聆听习惯分析
    renderHabitAnalysisCharts();
    
    // 渲染作品深度分析
    renderWorkAnalysisCharts();
}

// 渲染聆听时长趋势图
function renderDurationTrendChart() {
    const ctx = document.getElementById('duration-trend-chart');
    if (!ctx) return;
    
    const timeRange = document.getElementById('deep-time-range')?.value || 'all';
    const aggregation = document.querySelector('.agg-btn.active')?.dataset.agg || 'daily';
    
    // 获取数据
    const data = getDurationTrendData(timeRange, aggregation);
    
    // 销毁现有图表实例
    if (window.durationTrendChart) {
        window.durationTrendChart.destroy();
    }
    
    // 创建新图表
    window.durationTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: '聆听时长（分钟）',
                data: data.values,
                borderColor: '#6c63ff',
                backgroundColor: 'rgba(108, 99, 255, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6c63ff',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#fff',
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 17, 40, 0.9)',
                    titleColor: '#6c63ff',
                    bodyColor: '#fff',
                    borderColor: '#6c63ff',
                    borderWidth: 1,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${context.parsed.y}分钟`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#aaa',
                        maxRotation: 45
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.05)'
                    },
                    ticks: {
                        color: '#aaa',
                        callback: function(value) {
                            return value + '分钟';
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            animations: {
                tension: {
                    duration: 1000,
                    easing: 'easeOutCubic'
                }
            }
        }
    });
}

// 获取时长趋势数据
function getDurationTrendData(timeRange, aggregation) {
    // 根据时间范围和聚合方式筛选数据
    let filteredRecords = [...listeningHistory];
    const now = new Date();
    
    switch(timeRange) {
        case 'year':
            const oneYearAgo = new Date(now.setFullYear(now.getFullYear() - 1));
            filteredRecords = filteredRecords.filter(record => new Date(record.date) >= oneYearAgo);
            break;
        case 'month':
            const oneMonthAgo = new Date(now.setMonth(now.getMonth() - 1));
            filteredRecords = filteredRecords.filter(record => new Date(record.date) >= oneMonthAgo);
            break;
        case 'week':
            const oneWeekAgo = new Date(now.setDate(now.getDate() - 7));
            filteredRecords = filteredRecords.filter(record => new Date(record.date) >= oneWeekAgo);
            break;
    }
    
    // 按日期分组并聚合
    const groupedData = {};
    
    filteredRecords.forEach(record => {
        const date = new Date(record.date);
        let key;
        
        switch(aggregation) {
            case 'daily':
                key = date.toLocaleDateString('zh-CN');
                break;
            case 'weekly':
                const weekStart = new Date(date);
                weekStart.setDate(date.getDate() - date.getDay());
                key = `第${Math.ceil((weekStart.getDate() + 6) / 7)}周`;
                break;
            case 'monthly':
                key = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
                break;
            default:
                key = date.toLocaleDateString('zh-CN');
        }
        
        if (!groupedData[key]) {
            groupedData[key] = 0;
        }
        
        groupedData[key] += (record.duration || 0);
    });
    
    // 转换为数组并排序
    const sortedEntries = Object.entries(groupedData).sort((a, b) => {
        return new Date(a[0]) - new Date(b[0]);
    });
    
    return {
        labels: sortedEntries.map(entry => entry[0]),
        values: sortedEntries.map(entry => entry[1])
    };
}

// 渲染时间分布图表
function renderTimeDistributionCharts() {
    renderWeekDistributionChart();
    renderHourDistributionChart();
    renderSeasonDistributionChart();
}

// 渲染周内分布图
function renderWeekDistributionChart() {
    const container = document.getElementById('week-distribution-chart');
    if (!container) return;
    
    const weekData = calculateWeekDistribution();
    
    // 创建SVG图表
    const width = 300;
    const height = 180;
    const margin = { top: 20, right: 20, bottom: 40, left: 40 };
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    
    // 计算比例
    const maxValue = Math.max(...weekData.map(d => d.value));
    const xScale = width / (weekData.length + 1);
    const yScale = (height - margin.top - margin.bottom) / maxValue;
    
    // 绘制柱状图
    weekData.forEach((day, index) => {
        const x = margin.left + (index + 0.5) * xScale;
        const barWidth = xScale * 0.6;
        const barHeight = day.value * yScale;
        const y = height - margin.bottom - barHeight;
        
        // 柱状
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', x - barWidth/2);
        rect.setAttribute('y', y);
        rect.setAttribute('width', barWidth);
        rect.setAttribute('height', barHeight);
        rect.setAttribute('fill', '#6c63ff');
        rect.setAttribute('rx', 4);
        rect.setAttribute('ry', 4);
        rect.style.opacity = '0';
        
        // 添加动画
        setTimeout(() => {
            rect.style.transition = 'opacity 0.5s ease, height 0.8s ease';
            rect.style.opacity = '0.8';
        }, index * 100);
        
        svg.appendChild(rect);
        
        // 标签
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', height - margin.bottom + 20);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', '#aaa');
        text.setAttribute('font-size', '12');
        text.textContent = day.label;
        svg.appendChild(text);
        
        // 数值
        if (day.value > 0) {
            const valueText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            valueText.setAttribute('x', x);
            valueText.setAttribute('y', y - 5);
            valueText.setAttribute('text-anchor', 'middle');
            valueText.setAttribute('fill', '#FFC107');
            valueText.setAttribute('font-size', '11');
            valueText.setAttribute('font-weight', '600');
            valueText.textContent = day.value;
            svg.appendChild(valueText);
        }
    });
    
    container.innerHTML = '';
    container.appendChild(svg);
}

// 计算周内分布
function calculateWeekDistribution() {
    const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const distribution = weekDays.map(day => ({ label: day, value: 0 }));
    
    listeningHistory.forEach(record => {
        const date = new Date(record.date);
        const dayIndex = (date.getDay() + 6) % 7; // 将周日调整为最后一天
        distribution[dayIndex].value += (record.duration || 0) / 60; // 转换为小时
    });
    
    return distribution;
}

// 渲染时段分布图
function renderHourDistributionChart() {
    const container = document.getElementById('hour-distribution-chart');
    if (!container) return;
    
    const hourData = calculateHourDistribution();
    
    // 创建时钟样式的环形图
    const width = 250;
    const height = 250;
    const radius = 80;
    const centerX = width / 2;
    const centerY = height / 2;
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    
    // 计算最大值
    const maxValue = Math.max(...hourData.map(d => d.value));
    
    // 绘制24小时的刻度
    for (let i = 0; i < 24; i++) {
        const angle = (i * 15 - 90) * Math.PI / 180;
        const x1 = centerX + (radius - 10) * Math.cos(angle);
        const y1 = centerY + (radius - 10) * Math.sin(angle);
        const x2 = centerX + radius * Math.cos(angle);
        const y2 = centerY + radius * Math.sin(angle);
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x2);
        line.setAttribute('y2', y2);
        line.setAttribute('stroke', 'rgba(255, 255, 255, 0.1)');
        line.setAttribute('stroke-width', '1');
        svg.appendChild(line);
        
        // 小时标签
        if (i % 6 === 0) {
            const labelX = centerX + (radius + 15) * Math.cos(angle);
            const labelY = centerY + (radius + 15) * Math.sin(angle);
            
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', labelX);
            text.setAttribute('y', labelY);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('dominant-baseline', 'middle');
            text.setAttribute('fill', '#aaa');
            text.setAttribute('font-size', '10');
            text.textContent = i.toString().padStart(2, '0');
            svg.appendChild(text);
        }
    }
    
    // 绘制数据区域
    hourData.forEach((hour, index) => {
        if (hour.value > 0) {
            const angle = (index * 15 - 90) * Math.PI / 180;
            const valueRadius = radius + (hour.value / maxValue) * 40;
            
            const x = centerX + valueRadius * Math.cos(angle);
            const y = centerY + valueRadius * Math.sin(angle);
            
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', x);
            circle.setAttribute('cy', y);
            circle.setAttribute('r', 5);
            circle.setAttribute('fill', '#6c63ff');
            circle.setAttribute('opacity', '0.8');
            
            // 添加动画
            circle.style.opacity = '0';
            setTimeout(() => {
                circle.style.transition = 'opacity 0.5s ease, r 0.3s ease';
                circle.style.opacity = '0.8';
            }, index * 30);
            
            svg.appendChild(circle);
            
            // 连线到中心
            if (hour.value > maxValue * 0.3) {
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', centerX);
                line.setAttribute('y1', centerY);
                line.setAttribute('x2', x);
                line.setAttribute('y2', y);
                line.setAttribute('stroke', 'rgba(108, 99, 255, 0.3)');
                line.setAttribute('stroke-width', '1');
                line.setAttribute('stroke-dasharray', '3,3');
                svg.appendChild(line);
            }
        }
    });
    
    container.innerHTML = '';
    container.appendChild(svg);
}

// 计算时段分布
function calculateHourDistribution() {
    const distribution = Array(24).fill(0).map((_, i) => ({ hour: i, value: 0 }));
    
    listeningHistory.forEach(record => {
        const date = new Date(record.date);
        const hour = date.getHours();
        distribution[hour].value += (record.duration || 0) / 60; // 转换为小时
    });
    
    return distribution;
}

// 渲染季节性分布图
function renderSeasonDistributionChart() {
    const container = document.getElementById('season-distribution-chart');
    if (!container) return;
    
    const seasonData = calculateSeasonDistribution();
    const seasons = ['春', '夏', '秋', '冬'];
    const colors = ['#4CAF50', '#FF9800', '#9C27B0', '#2196F3'];
    
    // 创建径向条形图
    const width = 250;
    const height = 250;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = 80;
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    
    // 计算最大值
    const maxValue = Math.max(...seasonData.map(d => d.value));
    
    // 绘制四个季节的扇形
    seasonData.forEach((season, index) => {
        const angleStep = Math.PI * 2 / 4;
        const startAngle = index * angleStep - Math.PI / 4;
        const endAngle = (index + 1) * angleStep - Math.PI / 4;
        
        // 计算半径（根据值的大小）
        const radius = maxRadius * (season.value / maxValue);
        
        // 绘制扇形
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const x1 = centerX + radius * Math.cos(startAngle);
        const y1 = centerY + radius * Math.sin(startAngle);
        const x2 = centerX + radius * Math.cos(endAngle);
        const y2 = centerY + radius * Math.sin(endAngle);
        
        const largeArc = angleStep > Math.PI ? 1 : 0;
        
        path.setAttribute('d', `
            M${centerX},${centerY}
            L${x1},${y1}
            A${radius},${radius} 0 ${largeArc},1 ${x2},${y2}
            Z
        `);
        path.setAttribute('fill', colors[index]);
        path.setAttribute('opacity', '0.6');
        path.setAttribute('stroke', colors[index]);
        path.setAttribute('stroke-width', '1');
        
        // 添加动画
        path.style.opacity = '0';
        setTimeout(() => {
            path.style.transition = 'opacity 0.5s ease';
            path.style.opacity = '0.6';
        }, index * 200);
        
        svg.appendChild(path);
        
        // 添加季节标签
        const labelAngle = startAngle + angleStep / 2;
        const labelRadius = maxRadius + 25;
        const labelX = centerX + labelRadius * Math.cos(labelAngle);
        const labelY = centerY + labelRadius * Math.sin(labelAngle);
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', labelX);
        text.setAttribute('y', labelY);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('fill', '#fff');
        text.setAttribute('font-size', '12');
        text.setAttribute('font-weight', '600');
        text.textContent = `${seasons[index]} (${season.value}小时)`;
        svg.appendChild(text);
    });
    
    container.innerHTML = '';
    container.appendChild(svg);
}

// 计算季节性分布
function calculateSeasonDistribution() {
    const seasons = [
        { name: '春', months: [2, 3, 4], value: 0 },
        { name: '夏', months: [5, 6, 7], value: 0 },
        { name: '秋', months: [8, 9, 10], value: 0 },
        { name: '冬', months: [11, 0, 1], value: 0 }
    ];
    
    listeningHistory.forEach(record => {
        const date = new Date(record.date);
        const month = date.getMonth();
        const season = seasons.find(s => s.months.includes(month));
        if (season) {
            season.value += (record.duration || 0) / 60; // 转换为小时
        }
    });
    
    // 保留一位小数
    return seasons.map(s => ({ ...s, value: Math.round(s.value * 10) / 10 }));
}
// 在导航链接渲染逻辑中添加
function updateNavigation() {
    const currentLevel = getCurrentLevel(calculateUserScore().totalScore).level;
    const galaxyNavLink = document.getElementById('nav-galaxy');
    
    if (currentLevel >= 1) {
        // 显示星空页面链接
        if (galaxyNavLink) {
            galaxyNavLink.style.display = 'flex';
        }
    } else {
        // 隐藏星空页面链接
        if (galaxyNavLink) {
            galaxyNavLink.style.display = 'none';
        }
    }
}
// 渲染聆听习惯分析图表
function renderHabitAnalysisCharts() {
    renderMoodHeatmap();
    renderContextStats();
    renderFocusAnalysis();
}

// 渲染情绪热力图
function renderMoodHeatmap() {
    const container = document.getElementById('mood-heatmap');
    if (!container) return;
    
    const heatmapData = calculateMoodHeatmapData();
    
    // 创建热力图
    const width = 500;
    const height = 250;
    const cellSize = 20;
    const padding = 5;
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    
    // 颜色渐变
    const colors = ['#2a2744', '#6c63ff', '#FFC107'];
    
    // 计算最大值
    let maxValue = 0;
    Object.values(heatmapData).forEach(day => {
        Object.values(day).forEach(value => {
            if (value > maxValue) maxValue = value;
        });
    });
    
    // 绘制热力图
    Object.keys(heatmapData).forEach((day, dayIndex) => {
        Object.keys(heatmapData[day]).forEach((mood, moodIndex) => {
            const value = heatmapData[day][mood];
            if (value > 0) {
                const x = 50 + moodIndex * (cellSize + padding);
                const y = 30 + dayIndex * (cellSize + padding);
                
                // 计算颜色强度
                const intensity = value / maxValue;
                const colorIndex = Math.min(Math.floor(intensity * (colors.length - 1)), colors.length - 1);
                const color = colors[colorIndex];
                
                // 绘制单元格
                const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
                rect.setAttribute('x', x);
                rect.setAttribute('y', y);
                rect.setAttribute('width', cellSize);
                rect.setAttribute('height', cellSize);
                rect.setAttribute('fill', color);
                rect.setAttribute('rx', 4);
                rect.setAttribute('ry', 4);
                
                // 添加悬停效果
                rect.addEventListener('mouseenter', function() {
                    this.style.filter = 'brightness(1.2)';
                    
                    // 显示工具提示
                    const tooltip = document.createElement('div');
                    tooltip.className = 'chart-tooltip';
                    tooltip.innerHTML = `
                        <div class="tooltip-title">${day} - ${mood}</div>
                        <div class="tooltip-value">${value}次</div>
                        <div class="tooltip-label">聆听次数</div>
                    `;
                    tooltip.style.left = (x + 100) + 'px';
                    tooltip.style.top = (y + 50) + 'px';
                    document.body.appendChild(tooltip);
                    
                    setTimeout(() => {
                        tooltip.classList.add('show');
                    }, 10);
                    
                    rect.tooltip = tooltip;
                });
                
                rect.addEventListener('mouseleave', function() {
                    this.style.filter = 'brightness(1)';
                    
                    if (this.tooltip) {
                        this.tooltip.classList.remove('show');
                        setTimeout(() => {
                            if (this.tooltip.parentElement) {
                                this.tooltip.parentElement.removeChild(this.tooltip);
                            }
                        }, 300);
                    }
                });
                
                svg.appendChild(rect);
                
                // 如果值较大，显示数值
                if (value >= maxValue * 0.5) {
                    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                    text.setAttribute('x', x + cellSize/2);
                    text.setAttribute('y', y + cellSize/2);
                    text.setAttribute('text-anchor', 'middle');
                    text.setAttribute('dominant-baseline', 'middle');
                    text.setAttribute('fill', '#fff');
                    text.setAttribute('font-size', '9');
                    text.setAttribute('font-weight', '600');
                    text.textContent = value;
                    svg.appendChild(text);
                }
            }
        });
    });
    
    // 添加轴标签
    const days = Object.keys(heatmapData);
    const moods = ['平静', '激昂', '忧伤', '欢快','愤怒','新奇','感动','放松'];
    
    // X轴（情绪）
    moods.forEach((mood, index) => {
        const x = 50 + index * (cellSize + padding) + cellSize/2;
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', 20);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', '#aaa');
        text.setAttribute('font-size', '10');
        text.textContent = mood;
        svg.appendChild(text);
    });
    
    // Y轴（星期）
    days.forEach((day, index) => {
        const y = 30 + index * (cellSize + padding) + cellSize/2;
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', 30);
        text.setAttribute('y', y);
        text.setAttribute('text-anchor', 'end');
        text.setAttribute('dominant-baseline', 'middle');
        text.setAttribute('fill', '#aaa');
        text.setAttribute('font-size', '10');
        text.textContent = day;
        svg.appendChild(text);
    });
    
    container.innerHTML = '';
    container.appendChild(svg);
}

// 计算情绪热力图数据
function calculateMoodHeatmapData() {
    const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const moods = ['平静', '激昂', '忧伤', '欢快','愤怒','新奇','感动','放松'];
    
    // 初始化数据结构
    const data = {};
    weekDays.forEach(day => {
        data[day] = {};
        moods.forEach(mood => {
            data[day][mood] = 0;
        });
    });
    
    // 统计数据
    listeningHistory.forEach(record => {
        const date = new Date(record.date);
        const dayIndex = (date.getDay() + 6) % 7;
        const day = weekDays[dayIndex];
        const mood = record.mood;
        
        if (data[day] && data[day][mood] !== undefined) {
            data[day][mood]++;
        }
    });
    
    return data;
}

// 渲染情境分析
function renderContextStats() {
    const container = document.getElementById('context-stats');
    if (!container) return;
    
    const contextData = calculateContextStats();
    
    let html = '<div class="context-list">';
    
    contextData.forEach(context => {
        const percentage = Math.round(context.percentage);
        
        html += `
            <div class="context-item">
                <div class="context-info">
                    <div class="context-name">${context.name}</div>
                    <div class="context-percentage">${percentage}%</div>
                </div>
                <div class="version-count">
                    <div class="factor-bar-fill" style="width: ${percentage}%;height:5px"></div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    
    container.innerHTML = html;
    
    // 添加动画
    setTimeout(() => {
        const bars = container.querySelectorAll('.context-bar-fill');
        bars.forEach((bar, index) => {
            const currentWidth = bar.style.width;
            bar.style.width = '0%';
            setTimeout(() => {
                bar.style.width = currentWidth;
            }, index * 100);
        });
    }, 100);
}

// 计算情境统计
function calculateContextStats() {
    // 这里我们根据时间和时长推测情境
    const contexts = [
        { name: '专注欣赏', description: '长时间专注聆听', count: 0 },
        { name: '工作学习', description: '工作中作为背景音乐', count: 0 },
        { name: '休闲放松', description: '放松时欣赏', count: 0 },
        { name: '睡前聆听', description: '睡前放松', count: 0 }
    ];
    
    listeningHistory.forEach(record => {
        const date = new Date(record.date);
        const hour = date.getHours();
        const duration = record.duration || 0;
        
        if (duration >= 60) {
            // 长时间聆听，推测为专注欣赏
            contexts[0].count++;
        } else if (hour >= 9 && hour <= 17 && duration <= 30) {
            // 工作时间较短时长，推测为工作学习
            contexts[1].count++;
        } else if (hour >= 18 && hour <= 22) {
            // 晚间时间，推测为休闲放松
            contexts[2].count++;
        } else if (hour >= 22 || hour <= 6) {
            // 深夜或凌晨，推测为睡前聆听
            contexts[3].count++;
        } else {
            // 其他情况归为休闲放松
            contexts[2].count++;
        }
    });
    
    // 计算总数和百分比
    const total = contexts.reduce((sum, context) => sum + context.count, 0);
    
    return contexts.map(context => ({
        ...context,
        percentage: total > 0 ? (context.count / total) * 100 : 0
    }));
}

// 渲染专注度分析
function renderFocusAnalysis() {
    const container = document.getElementById('focus-analysis');
    if (!container) return;
    
    const focusData = calculateFocusAnalysis();
    
    container.innerHTML = `
        <div class="focus-stats">
            <div class='stat-card' style='padding:3px'>
                <div class='stat-number'>${focusData.avgDuration}分钟</div>
                <div class='stat-label'>平均单次聆听时长</div>
            </div><div class='stat-card' style='padding:3px'>
                <div class='stat-number'>${focusData.deepFocusPercentage}%</div>
                <div class='stat-label'>深度专注聆听占比</div>
            </div><div class='stat-card' style='padding:3px'>
                <div class='stat-number'>>${focusData.maxDuration}分钟</div>
                <div class='stat-label'>最长单次聆听</div>
            </div><div class='stat-card' style='padding:3px'>
                <div class='stat-number'>${focusData.trend > 0 ? 'positive' : 'neutral'}
                    ${focusData.trend > 0 ? '↑' : '→'} ${Math.abs(focusData.trend)}%</div>
                <div class='stat-label'>专注度趋势</div>
            </div>
        </div>
    `;
}

// 计算专注度分析
function calculateFocusAnalysis() {
    if (listeningHistory.length === 0) {
        return {
            avgDuration: 0,
            deepFocusPercentage: 0,
            maxDuration: 0,
            trend: 0
        };
    }
    
    const durations = listeningHistory.map(record => record.duration || 0);
    const avgDuration = Math.round(durations.reduce((a, b) => a + b, 0) / durations.length);
    const maxDuration = Math.max(...durations);
    
    // 深度专注聆听（超过30分钟）
    const deepFocusCount = durations.filter(d => d >= 30).length;
    const deepFocusPercentage = Math.round((deepFocusCount / durations.length) * 100);
    
    // 计算趋势（最近一个月 vs 之前）
    const now = new Date();
    const oneMonthAgo = new Date(now.setMonth(now.getMonth() - 1));
    
    const recentDurations = listeningHistory
        .filter(record => new Date(record.date) >= oneMonthAgo)
        .map(record => record.duration || 0);
    
    const olderDurations = listeningHistory
        .filter(record => new Date(record.date) < oneMonthAgo)
        .map(record => record.duration || 0);
    
    let trend = 0;
    if (olderDurations.length > 0 && recentDurations.length > 0) {
        const recentAvg = recentDurations.reduce((a, b) => a + b, 0) / recentDurations.length;
        const olderAvg = olderDurations.reduce((a, b) => a + b, 0) / olderDurations.length;
        
        if (olderAvg > 0) {
            trend = Math.round(((recentAvg - olderAvg) / olderAvg) * 100);
        }
    }
    
    return {
        avgDuration,
        deepFocusPercentage,
        maxDuration,
        trend
    };
}

// 渲染作品深度分析图表
function renderWorkAnalysisCharts() {
    renderComposerNetwork();
    renderGenreEvolution();
    renderVersionPreference();
}

// 渲染作曲家关系图
function renderComposerNetwork() {
    const container = document.getElementById('composer-network');
    if (!container) return;
    
    const networkData = calculateComposerNetwork();
    
    // 创建网络图
    const width = 500;
    const height = 300;
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    
    // 计算节点位置（简单的力导向布局模拟）
    const nodes = networkData.nodes;
    const links = networkData.links;
    
    // 简单的圆形布局
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = 120;
    
    nodes.forEach((node, index) => {
        const angle = (index * 2 * Math.PI) / nodes.length;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        
        node.x = x;
        node.y = y;
    });
    
    // 绘制连接线
    links.forEach(link => {
        const source = nodes.find(n => n.id === link.source);
        const target = nodes.find(n => n.id === link.target);
        
        if (source && target) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', source.x);
            line.setAttribute('y1', source.y);
            line.setAttribute('x2', target.x);
            line.setAttribute('y2', target.y);
            line.setAttribute('stroke', 'rgba(108, 99, 255, 0.3)');
            line.setAttribute('stroke-width', Math.min(link.strength, 3));
            line.setAttribute('stroke-dasharray', '3,3');
            svg.appendChild(line);
        }
    });
    
    // 绘制节点
    nodes.forEach((node, index) => {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', node.x);
        circle.setAttribute('cy', node.y);
        circle.setAttribute('r', 8 + node.value * 2);
        circle.setAttribute('fill', '#6c63ff');
        circle.setAttribute('opacity', '0.8');
        
        // 添加动画
        circle.style.opacity = '0';
        setTimeout(() => {
            circle.style.transition = 'opacity 0.5s ease, r 0.3s ease';
            circle.style.opacity = '0.8';
        }, index * 100);
        
        svg.appendChild(circle);
        
        // 节点标签
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', node.x);
        text.setAttribute('y', node.y - 15);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', '#fff');
        text.setAttribute('font-size', '10');
        text.setAttribute('font-weight', '600');
        text.textContent = node.id;
        svg.appendChild(text);
    });
    
    container.innerHTML = '';
    container.appendChild(svg);
}

// 计算作曲家关系网络
function calculateComposerNetwork() {
    // 获取前8位最常听的作曲家
    const composerCounts = {};
    listeningHistory.forEach(record => {
        composerCounts[record.composer] = (composerCounts[record.composer] || 0) + 1;
    });
    
    const topComposers = Object.entries(composerCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name, count]) => ({ id: name, value: count }));
    
    // 创建连接（基于共同出现或时间接近）
    const links = [];
    
    // 简单的连接策略：如果两个作曲家的作品在相近的时间被聆听，则建立连接
    const timeWindow = 7 * 24 * 60 * 60 * 1000; // 7天
    
    for (let i = 0; i < topComposers.length; i++) {
        for (let j = i + 1; j < topComposers.length; j++) {
            const composerA = topComposers[i].id;
            const composerB = topComposers[j].id;
            
            // 检查是否有相近时间的聆听记录
            const recordsA = listeningHistory.filter(r => r.composer === composerA);
            const recordsB = listeningHistory.filter(r => r.composer === composerB);
            
            let connectionStrength = 0;
            
            recordsA.forEach(recordA => {
                recordsB.forEach(recordB => {
                    const timeDiff = Math.abs(new Date(recordA.date) - new Date(recordB.date));
                    if (timeDiff < timeWindow) {
                        connectionStrength += 1;
                    }
                });
            });
            
            if (connectionStrength > 0) {
                links.push({
                    source: composerA,
                    target: composerB,
                    strength: Math.min(connectionStrength, 5)
                });
            }
        }
    }
    
    return {
        nodes: topComposers,
        links: links
    };
}

// 渲染类型演进图
function renderGenreEvolution() {
    const container = document.getElementById('genre-evolution-chart');
    if (!container) return;
    
    const evolutionData = calculateGenreEvolution();
    
    // 创建堆叠面积图
    const width = 300;
    const height = 200;
    const margin = { top: 20, right: 20, bottom: 30, left: 40 };
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    
    // 计算比例
    const genres = Object.keys(evolutionData[0]).filter(key => key !== 'period');
    const periods = evolutionData.map(d => d.period);
    
    // 计算每个时期的总数
    const totals = evolutionData.map(d => 
        genres.reduce((sum, genre) => sum + (d[genre] || 0), 0)
    );
    
    const maxTotal = Math.max(...totals);
    const xScale = (width - margin.left - margin.right) / (periods.length - 1);
    const yScale = (height - margin.top - margin.bottom) / maxTotal;
    
    // 绘制每个类型
    const colors = ['#6c63ff', '#FFC107', '#4CAF50', '#2196F3', '#9C27B0', '#FF5722'];
    
    genres.forEach((genre, genreIndex) => {
        const points = [];
        
        evolutionData.forEach((periodData, periodIndex) => {
            const x = margin.left + periodIndex * xScale;
            let y = margin.top;
            
            // 计算堆叠高度
            for (let i = 0; i <= genreIndex; i++) {
                const prevGenre = genres[i];
                y += (periodData[prevGenre] || 0) * yScale;
            }
            
            // 当前类型的实际Y值
            const actualY = y - (periodData[genre] || 0) * yScale;
            
            points.push(`${x},${actualY}`);
        });
        
        // 创建闭合路径
        const bottomPoints = [...evolutionData].reverse().map((periodData, index) => {
            const periodIndex = evolutionData.length - 1 - index;
            const x = margin.left + periodIndex * xScale;
            let y = margin.top;
            
            // 计算堆叠高度（包括当前类型）
            for (let i = 0; i <= genreIndex; i++) {
                const prevGenre = genres[i];
                y += (periodData[prevGenre] || 0) * yScale;
            }
            
            return `${x},${y}`;
        });
        
        const pathPoints = [...points, ...bottomPoints].join(' ');
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M${pathPoints}Z`);
        path.setAttribute('fill', colors[genreIndex % colors.length]);
        path.setAttribute('opacity', '0.6');
        path.setAttribute('stroke', colors[genreIndex % colors.length]);
        path.setAttribute('stroke-width', '1');
        
        // 添加动画
        path.style.opacity = '0';
        setTimeout(() => {
            path.style.transition = 'opacity 0.5s ease';
            path.style.opacity = '0.6';
        }, genreIndex * 200);
        
        svg.appendChild(path);
        
        // 添加图例
        const legendX = margin.left + (width - margin.left - margin.right) / 2;
        const legendY = margin.top - 10 - genreIndex * 15;
        
        const legendRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        legendRect.setAttribute('x', legendX);
        legendRect.setAttribute('y', legendY);
        legendRect.setAttribute('width', 12);
        legendRect.setAttribute('height', 12);
        legendRect.setAttribute('fill', colors[genreIndex % colors.length]);
        legendRect.setAttribute('rx', 2);
        legendRect.setAttribute('ry', 2);
        svg.appendChild(legendRect);
        
        const legendText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        legendText.setAttribute('x', legendX + 20);
        legendText.setAttribute('y', legendY + 9);
        legendText.setAttribute('fill', '#aaa');
        legendText.setAttribute('font-size', '9');
        legendText.textContent = genre;
        svg.appendChild(legendText);
    });
    
    container.innerHTML = '';
    container.appendChild(svg);
}

// 计算类型演进
function calculateGenreEvolution() {
    if (listeningHistory.length === 0) {
        return [
            { period: '早期', 交响曲: 0, 协奏曲: 0, 奏鸣曲: 0, 室内乐: 0, 歌剧: 0, 其他: 0 },
            { period: '中期', 交响曲: 0, 协奏曲: 0, 奏鸣曲: 0, 室内乐: 0, 歌剧: 0, 其他: 0 },
            { period: '近期', 交响曲: 0, 协奏曲: 0, 奏鸣曲: 0, 室内乐: 0, 歌剧: 0, 其他: 0 }
        ];
    }
    
    // 将聆听历史分为三个时期
    const sortedRecords = [...listeningHistory].sort((a, b) => new Date(a.date) - new Date(b.date));
    const totalRecords = sortedRecords.length;
    const recordsPerPeriod = Math.ceil(totalRecords / 3);
    
    const periods = [
        { name: '早期', records: sortedRecords.slice(0, recordsPerPeriod) },
        { name: '中期', records: sortedRecords.slice(recordsPerPeriod, recordsPerPeriod * 2) },
        { name: '近期', records: sortedRecords.slice(recordsPerPeriod * 2) }
    ];
    
    // 统计每个时期的类型分布
    return periods.map(period => {
        const stats = { period: period.name };
        const allGenres = ['交响曲', '协奏曲', '奏鸣曲', '室内乐', '歌剧', '其他'];
        
        allGenres.forEach(genre => {
            stats[genre] = period.records.filter(record => record.genre === genre).length;
        });
        
        return stats;
    });
}

// 渲染版本偏好分析
function renderVersionPreference() {
    const container = document.getElementById('version-preference');
    if (!container) return;
    
    const preferenceData = calculateVersionPreference();
    
    let html = '<div class="version-preferences">';
    
    preferenceData.forEach(pref => {
        html += `
            <div class="preference-item">
                <div class="preference-header">
                    <div class="preference-composer">${pref.composer}</div>
                    <div class="preference-piece">${pref.piece}</div>
                </div>
                <div class="preference-versions">
                    ${pref.versions.map(version => `
                        <div class="version-item">
                            <div class="version-name">${version.name}</div>
                            <div class="version-stats">
                                <span class="version-count">${version.count}次</span>
                                <span class="version-percentage">${version.percentage}%</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    
    container.innerHTML = html;
}

// 计算版本偏好
function calculateVersionPreference() {
    // 找出有多个版本的作品
    const works = {};
    
    listeningHistory.forEach(record => {
        const key = `${record.composer}||${record.piece}`;
        if (!works[key]) {
            works[key] = {
                composer: record.composer,
                piece: record.piece,
                versions: {}
            };
        }
        
        const version = record.version || '未指定版本';
        works[key].versions[version] = (works[key].versions[version] || 0) + 1;
    });
    
    // 过滤出有多个版本的作品
    const multiVersionWorks = Object.values(works).filter(work => 
        Object.keys(work.versions).length > 1
    );
    
    // 转换为数组格式并计算百分比
    return multiVersionWorks.map(work => {
        const total = Object.values(work.versions).reduce((a, b) => a + b, 0);
        const versions = Object.entries(work.versions)
            .map(([name, count]) => ({
                name: name,
                count: count,
                percentage: Math.round((count / total) * 100)
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 3); // 只显示前3个版本
        
        return {
            composer: work.composer,
            piece: work.piece,
            versions: versions
        };
    }).slice(0, 3); // 只显示前3个作品
}

// 更新个性化洞察
function updatePersonalInsights() {
    const insights = calculatePersonalInsights();
    
    // 更新洞察卡片
    document.getElementById('insight-1').querySelector('p').textContent = insights.listeningPattern;
    document.getElementById('insight-2').querySelector('p').textContent = insights.preferenceChange;
    document.getElementById('insight-3').querySelector('p').textContent = insights.periodicPattern;
    document.getElementById('insight-4').querySelector('p').textContent = insights.explorationSuggestion;
}

// 计算个性化洞察
function calculatePersonalInsights() {
    if (listeningHistory.length === 0) {
        return {
            listeningPattern: '暂无足够数据进行分析',
            preferenceChange: '请继续记录你的聆听',
            periodicPattern: '建立聆听习惯后会发现规律',
            explorationSuggestion: '尝试记录不同类型的作品'
        };
    }
    
    // 分析聆听模式
    const durations = listeningHistory.map(r => r.duration || 0);
    const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
    
    let listeningPattern = '';
    if (avgDuration >= 45) {
        listeningPattern = '你倾向于长时间深度聆听，享受完整的音乐体验';
    } else if (avgDuration >= 20) {
        listeningPattern = '你喜欢中等时长的聆听，能专注欣赏重要乐章';
    } else {
        listeningPattern = '你偏好短时间的聆听，适合快速欣赏精彩片段';
    }
    
    // 分析偏好变化
    const sortedRecords = [...listeningHistory].sort((a, b) => new Date(a.date) - new Date(b.date));
    const firstThird = sortedRecords.slice(0, Math.floor(sortedRecords.length / 3));
    const lastThird = sortedRecords.slice(-Math.floor(sortedRecords.length / 3));
    
    const earlyGenres = new Set(firstThird.map(r => r.genre));
    const recentGenres = new Set(lastThird.map(r => r.genre));
    const newGenres = [...recentGenres].filter(g => !earlyGenres.has(g));
    
    let preferenceChange = '你的音乐品味保持稳定';
    if (newGenres.length > 0) {
        preferenceChange = `你的音乐探索有所扩展，最近开始欣赏${newGenres.join('、')}`;
    }
    
    // 分析周期性规律
    const weekDistribution = calculateWeekDistribution();
    const maxDay = weekDistribution.reduce((max, day) => day.value > max.value ? day : max, weekDistribution[0]);
    const minDay = weekDistribution.reduce((min, day) => day.value < min.value ? day : min, weekDistribution[0]);
    
    let periodicPattern = `你在${maxDay.label}聆听最多，${minDay.label}聆听相对较少`;
    
    // 探索建议
    const allGenres = ['交响曲', '协奏曲', '奏鸣曲', '室内乐', '歌剧', '其他'];
    const listenedGenres = new Set(listeningHistory.map(r => r.genre));
    const missingGenres = allGenres.filter(g => !listenedGenres.has(g));
    
    let explorationSuggestion = '你已经探索了大多数作品类型';
    if (missingGenres.length > 0) {
        explorationSuggestion = `建议尝试欣赏${missingGenres.join('或')}，拓展你的音乐体验`;
    }
    
    return {
        listeningPattern,
        preferenceChange,
        periodicPattern,
        explorationSuggestion
    };
}

// 数据导出函数
function exportDetailedCSV() {
    if (listeningHistory.length === 0) {
        showMessage('没有数据可导出', 'error');
        return;
    }
    
    // 创建CSV内容
    let csvContent = '日期,作曲家,作品,类型,版本,情绪,时长(分钟)\n';
    
    listeningHistory.forEach(record => {
        const row = [
            new Date(record.date).toLocaleDateString('zh-CN'),
            record.composer,
            record.piece,
            record.genre,
            record.version || '',
            record.mood,
            record.duration || 0
        ].map(field => `"${field}"`).join(',');
        
        csvContent += row + '\n';
    });
    
    // 添加统计摘要
    csvContent += '\n\n统计摘要\n';
    csvContent += `总聆听次数,${listeningHistory.length}\n`;
    csvContent += `总聆听时长,${Math.round(listeningHistory.reduce((sum, r) => sum + (r.duration || 0), 0) / 60)}小时\n`;
    csvContent += `不同作曲家数量,${new Set(listeningHistory.map(r => r.composer)).size}\n`;
    csvContent += `不同作品类型,${new Set(listeningHistory.map(r => r.genre)).size}\n`;
    
    // 创建下载链接
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const dateStr = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `古典乐聆听深度统计_${dateStr}.csv`;
    link.click();
    
    URL.revokeObjectURL(url);
    
    showMessage('CSV报告导出成功', 'success');
}

function exportAnalysisPDF() {
    showMessage('PDF报告功能开发中', 'info');
}

function exportVisualization() {
    showMessage('图表导出功能开发中', 'info');
}

// 更新侧边栏成就徽章
function updateSidebarAchievementBadge() {
    const currentLevel = getCurrentLevel(calculateUserScore().totalScore);
    const deepStatsBadge = document.getElementById('deep-stats-badge');
    
    if (deepStatsBadge) {
        if (currentLevel.level >= 3) {
            deepStatsBadge.textContent = '✨';
            deepStatsBadge.style.color = '#FFC107';
        } else {
            deepStatsBadge.textContent = '🔒';
            deepStatsBadge.style.color = '#888';
        }
    }
}

// ====== 等级计算函数 ======

// 计算用户综合分数
function calculateUserScore() {
    const stats = calculateAchievementStats();
    const durationStats = calculateDurationStats();
    const achievements = calculateAchievementPoints();
    
    // 计算各因素得分
    const factors = {
        // 成就点数
        achievementPoints: achievements.totalPoints,
        
        // 聆听次数
        listeningCount: listeningHistory.length,
        
        // 聆听时长（小时）
        listeningHours: durationStats.totalDuration / 60,
        
        // 作曲家多样性
        composerVariety: new Set(listeningHistory.map(r => r.composer)).size,
        
        // 作品类型多样性
        genreVariety: new Set(listeningHistory.map(r => r.genre)).size,
        
        // 情绪多样性
        moodVariety: new Set(listeningHistory.map(r => r.mood)).size
    };
    
    // 标准化得分（确保不超过最大值）
    const normalizedScores = {};
    let totalScore = 0;
    
    Object.keys(factors).forEach(key => {
        const maxScore = MAX_SCORES[key] || 100;
        let normalized = (factors[key] / maxScore) * 100; // 转换为0-100分
        
        normalizedScores[key] = {
            raw: factors[key],
            normalized: normalized,
            weighted: normalized * (SCORE_WEIGHTS[key] || 0.1)
        };
        
        totalScore += normalizedScores[key].weighted;
    });
    
    // 转换为0-20000分制的综合分数
    const finalScore = Math.round(totalScore * 200);
    return {
        totalScore: finalScore,
        factors: normalizedScores,
        rawFactors: factors
    };
}

// 计算成就总点数
function calculateAchievementPoints() {
    let totalPoints = 0;
    let unlockedCount = 0;
    
    Object.values(achievements).forEach(achievement => {
        if (achievement.unlocked) {
            totalPoints += achievement.points;
            unlockedCount++;
        }
    });
    
    return {
        totalPoints,
        unlockedCount,
        totalAchievements: Object.keys(ACHIEVEMENTS).length
    };
}

// 根据分数获取当前等级
function getCurrentLevel(score) {
    for (let i = LEVELS.length - 1; i >= 0; i--) {
        if (score >= LEVELS[i].minScore) {
            return {
                ...LEVELS[i],
                isMaxLevel: i === LEVELS.length - 1,
                nextLevel: LEVELS[i + 1] || null
            };
        }
    }
    return LEVELS[0]; // 默认返回最低等级
}

// 计算等级进度
function calculateLevelProgress(score, level) {
    const levelScoreRange = level.maxScore - level.minScore;
    const userScoreInLevel = score - level.minScore;
    const progressPercentage = Math.min(Math.round((userScoreInLevel / levelScoreRange) * 100), 100);

    return {
        percentage: progressPercentage,
        currentScoreInLevel: userScoreInLevel,
        totalScoreInLevel: levelScoreRange,
        scoreToNextLevel: levelScoreRange - userScoreInLevel
    };
}

// 计算超越百分比（模拟数据）
function calculateRankingPercentile(score) {
    // 这里我们模拟一个用户分布
    // 假设用户分数大致符合正态分布
    const percentile = Math.min(99, Math.round((score / 10000) * 100));
    return percentile;
}

// 更新等级显示
function updateLevelDisplays() {
    const scoreData = calculateUserScore();
    const currentLevel = getCurrentLevel(scoreData.totalScore);
    const levelProgress = calculateLevelProgress(scoreData.totalScore, currentLevel);
    const achievementPoints = calculateAchievementPoints();
    const rankingPercentile = calculateRankingPercentile(scoreData.totalScore);
    
    // 更新侧边栏
    updateSidebarLevel(currentLevel, scoreData, achievementPoints);
    
    // 更新统计页面等级卡片
    updateStatsPageLevel(currentLevel, levelProgress, scoreData);
    
    // 更新等级页面（如果当前在等级页面）
    if (currentPage === 'levels') {
        updateLevelsPage();
    }
    
    // 检查等级升级
    checkLevelUp(currentLevel.level);
}

// 更新侧边栏等级显示
function updateSidebarLevel(level, scoreData, achievementPoints) {
    const userHours = Math.round(scoreData.rawFactors.listeningHours);
    
    // 更新用户信息
    document.getElementById('user-total-listens').textContent = scoreData.rawFactors.listeningCount;
    document.getElementById('user-total-hours').textContent = userHours;
    document.getElementById('user-points').textContent = achievementPoints.totalPoints;
    
    // 更新等级徽章
    document.getElementById('level-text').textContent = `等级 ${level.level}`;
    document.getElementById('level-title').textContent = level.name;
    
    // 更新用户头像图标
    document.getElementById('user-level-icon').textContent = level.icon;
}

// 更新统计页面等级卡片
function updateStatsPageLevel(level, progress, scoreData) {
    // 更新主等级卡片
    document.getElementById('level-name-main').textContent = level.name;
    document.getElementById('level-desc-main').textContent = level.description;
    document.getElementById('level-icon-main').textContent = level.icon;
    
    // 更新进度条
    document.getElementById('level-progress-fill').style.width = `${progress.percentage}%`;
    document.getElementById('current-level').textContent = level.level;
    document.getElementById('next-level').textContent = level.nextLevel ? level.nextLevel.level : 'MAX';
    document.getElementById('progress-text').textContent = `${progress.currentScoreInLevel}/${progress.totalScoreInLevel} 点`;
    
    // 更新等级构成因素
    updateLevelFactors(scoreData.factors);
    
    // 更新当前等级特权
    updateCurrentLevelRewards(level);
    
    // 更新下一个等级信息
    updateNextLevelInfo(level);
}

// 更新等级构成因素
function updateLevelFactors(factors) {
    const container = document.getElementById('factors-grid');
    if (!container) return;
    
    const factorNames = {
        achievementPoints: '成就点数',
        listeningCount: '聆听次数', 
        listeningHours: '聆听时长',
        composerVariety: '作曲家多样性',
        genreVariety: '作品类型多样性',
        moodVariety: '情绪多样性'
    };
    
    container.innerHTML = Object.keys(factors).map(key => {
        const factor = factors[key];
        const percentage = Math.round(factor.normalized);
        const weightPercentage = Math.round(SCORE_WEIGHTS[key] * 100);
        
        return `
            <div class="factor-item">
                <div class="factor-name">
                    <span class="factor-label">${factorNames[key]}</span>
                    <span class="factor-score">${Math.round(factor.weighted)}分</span>
                </div>
                <div class="factor-bar">
                    <div class="factor-bar-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="factor-percentage">
                    权重: ${weightPercentage}% • 得分: ${percentage}%
                </div>
            </div>
        `;
    }).join('');
}

// 更新当前等级特权
function updateCurrentLevelRewards(level) {
    const container = document.getElementById('rewards-list');
    if (!container) return;
    
    container.innerHTML = level.rewards.map(reward => `
        <div class="reward-item">
            <div class="reward-icon">✓</div>
            <div class="reward-text">${reward}</div>
        </div>
    `).join('');
}

// 更新下一个等级信息
function updateNextLevelInfo(currentLevel) {
    if (!currentLevel.nextLevel) {
        // 如果是最高等级
        document.querySelector('.next-level-card').innerHTML = `
            <div class="next-level-header">
                <h4>🎉 最高等级达成</h4>
            </div>
            <div class="next-level-desc">
                恭喜你已达到最高等级！继续享受古典乐的魅力吧！
            </div>
            <div class="next-level-rewards">
                ${currentLevel.rewards.map(reward => `
                    <div class="next-level-reward-item">
                        <div class="next-level-reward-icon">★</div>
                        <div class="next-level-reward-text">${reward}</div>
                    </div>
                `).join('')}
            </div>
        `;
        return;
    }
    
    document.getElementById('next-level-name').textContent = currentLevel.nextLevel.name;
    document.getElementById('next-level-desc').textContent = currentLevel.nextLevel.description;
    
    // 下一个等级特权
    const rewardsContainer = document.getElementById('next-level-rewards');
    rewardsContainer.innerHTML = currentLevel.nextLevel.rewards.map(reward => `
        <div class="next-level-reward-item">
            <div class="next-level-reward-icon">🔓</div>
            <div class="next-level-reward-text">${reward}</div>
        </div>
    `).join('');
    
    // 下一个等级要求
    const requirementsContainer = document.getElementById('next-level-requirements');
    const scoreData = calculateUserScore();
    const nextLevelMinScore = currentLevel.nextLevel.minScore;
    const currentScore = scoreData.totalScore;
    const scoreNeeded = nextLevelMinScore - currentScore;
    
    requirementsContainer.innerHTML = `
        <div class="requirement-item">
            <span class="requirement-label">需要总分</span>
            <span class="requirement-value ${scoreNeeded <= 0 ? 'achieved' : 'not-achieved'}">
                ${scoreNeeded <= 0 ? '✓ 已达成' : `还需 ${scoreNeeded} 分`}
            </span>
        </div>
        <div class="requirement-item">
            <span class="requirement-label">预估聆听次数</span>
            <span class="requirement-value">约 ${Math.ceil(scoreNeeded / 20)} 次</span>
        </div>
        <div class="requirement-item">
            <span class="requirement-label">预估聆听时长</span>
            <span class="requirement-value">约 ${Math.ceil(scoreNeeded / 25)} 小时</span>
        </div>
    `;
}

// 更新等级页面
function updateLevelsPage() {
    // 更新大号等级卡片
    const currentLevel=    getCurrentLevel(calculateUserScore().totalScore);
    const progress=   calculateLevelProgress(calculateUserScore().totalScore, getCurrentLevel(calculateUserScore().totalScore));
    const scoreData=   calculateUserScore();
    const  rankingPercentile=   calculateRankingPercentile(calculateUserScore().totalScore);
    
    document.getElementById('level-icon-large').textContent = currentLevel.icon;
    document.getElementById('level-number-large').textContent = currentLevel.level;
    document.getElementById('level-name-large').textContent = currentLevel.name;
    document.getElementById('level-desc-large').textContent = currentLevel.description;
    document.getElementById('level-badge-large').textContent = `等级 ${currentLevel.level}`;
    document.getElementById('level-badge').style.background = currentLevel.color;

    document.getElementById('level-badge-large').style.background = currentLevel.color;
    
    document.getElementById('total-score-large').textContent = scoreData.totalScore;
    document.getElementById('next-level-progress-large').textContent = `${progress.percentage}%`;
    document.getElementById('ranking-percentile-large').textContent = `${rankingPercentile}%`;
    
    document.getElementById('level-progress-fill-large').style.width = `${progress.percentage}%`;
    document.getElementById('current-level-large').textContent = currentLevel.level;
    document.getElementById('next-level-large').textContent = currentLevel.nextLevel ? currentLevel.nextLevel.level : 'MAX';
    
    // 更新所有等级列表
    updateAllLevelsList(currentLevel.level, scoreData.totalScore);
    
    // 更新等级构成分析
    updateLevelBreakdown(scoreData);
}

// 更新所有等级列表
function updateAllLevelsList(currentLevelNumber, totalScore) {
    const container = document.getElementById('levels-grid');
    if (!container) return;
    
    container.innerHTML = LEVELS.map(level => {
        const isCurrent = level.level === currentLevelNumber;
        const isUnlocked = totalScore >= level.minScore;
        const isLocked = !isUnlocked;
        
        // 计算该等级的要求
        const hoursNeeded = Math.round(level.minScore * 0.25);
        const listensNeeded = Math.round(level.minScore * 0.2);
        
        return `
            <div class="level-card-small ${isCurrent ? 'current' : ''} ${isLocked ? 'locked' : ''}">
                <div class="level-card-small-header">
                    <div class="level-icon-small">${level.icon}</div>
                    <div class="level-info-small">
                        <div class="level-number-small">等级 ${level.level}</div>
                        <div class="level-name-small">${level.name}</div>
                        <div class="level-desc-small">${level.description}</div>
                    </div>
                </div>
                ${isLocked ? `
                    <div class="level-requirements-small">
                        <div class="requirement-small">需要 ${level.minScore} 分</div>
                        <div class="requirement-small">约 ${listensNeeded} 次聆听</div>
                        <div class="requirement-small">约 ${hoursNeeded} 小时</div>
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

// 更新等级构成分析
function updateLevelBreakdown(scoreData) {
    // 更新分数构成表格
    updateScoreBreakdownTable(scoreData);
    
    // 更新分数分布饼图
    updateScoreBreakdownChart(scoreData);
    
    // 更新因素雷达图
    updateFactorsRadarChart(scoreData);
}

// 更新分数构成表格
function updateScoreBreakdownTable(scoreData) {
    const container = document.getElementById('score-breakdown-table');
    if (!container) return;
    
    const factorNames = {
        achievementPoints: '成就点数',
        listeningCount: '聆听次数', 
        listeningHours: '聆听时长',
        composerVariety: '作曲家多样性',
        genreVariety: '作品类型多样性',
        moodVariety: '情绪多样性'
    };
    
    let totalWeighted = 0;
    Object.keys(scoreData.factors).forEach(key => {
        totalWeighted += scoreData.factors[key].weighted;
    });
    
    container.innerHTML = Object.keys(scoreData.factors).map(key => {
        const factor = scoreData.factors[key];
        const weightPercentage = Math.round(SCORE_WEIGHTS[key] * 100);
        const scorePercentage = Math.round((factor.weighted / totalWeighted) * 100);
        
        return `
            <tr>
                <td class="factor-name-cell">${factorNames[key]}</td>
                <td>${weightPercentage}%</td>
                <td class="score-cell">${Math.round(factor.weighted)}</td>
                <td>${Math.round(100 * SCORE_WEIGHTS[key])}</td>
                <td class="percentage-cell">${scorePercentage}%</td>
            </tr>
        `;
    }).join('');
}

// 更新分数分布饼图
function updateScoreBreakdownChart(scoreData) {
    const container = document.getElementById('score-breakdown-chart');
    if (!container) return;
    
    const colors = ['#6c63ff', '#8a84ff', '#a89eff', '#c8c4ff', '#e8e7ff', '#FFC107'];
    const factorNames = {
        achievementPoints: '成就点数',
        listeningCount: '聆听次数', 
        listeningHours: '聆听时长',
        composerVariety: '作曲家多样性',
        genreVariety: '作品类型多样性',
        moodVariety: '情绪多样性'
    };
    
    const factors = Object.keys(scoreData.factors);
    let totalWeighted = 0;
    factors.forEach(key => {
        totalWeighted += scoreData.factors[key].weighted;
    });
    
    // 创建SVG饼图
    let svgHTML = `<svg width="200" height="200" viewBox="0 0 200 200">`;
    
    let startAngle = 0;
    factors.forEach((key, index) => {
        const factor = scoreData.factors[key];
        const percentage = factor.weighted / totalWeighted;
        const angle = percentage * 360;
        const endAngle = startAngle + angle;
        
        if (percentage > 0) {
            // 计算弧线
            const startRad = (startAngle - 90) * Math.PI / 180;
            const endRad = (endAngle - 90) * Math.PI / 180;
            
            const x1 = 100 + 70 * Math.cos(startRad);
            const y1 = 100 + 70 * Math.sin(startRad);
            const x2 = 100 + 70 * Math.cos(endRad);
            const y2 = 100 + 70 * Math.sin(endRad);
            
            const largeArc = angle > 180 ? 1 : 0;
            
            svgHTML += `
                <path d="M100,100 L${x1},${y1} A70,70 0 ${largeArc},1 ${x2},${y2} Z" 
                      fill="${colors[index % colors.length]}" 
                      opacity="0.8">
                    <title>${factorNames[key]}: ${Math.round(percentage * 100)}%</title>
                </path>
            `;
            
            startAngle = endAngle;
        }
    });
    
    svgHTML += `<circle cx="100" cy="100" r="40" fill="#0a1128" />`;
    svgHTML += `</svg>`;
    
    // 添加图例
    let legendHTML = `<div class="chart-legend">`;
    factors.forEach((key, index) => {
        const factor = scoreData.factors[key];
        const percentage = Math.round((factor.weighted / totalWeighted) * 100);
        
        if (percentage > 0) {
            legendHTML += `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${colors[index % colors.length]}"></div>
                    <div class="legend-text">
                        <span class="legend-label">${factorNames[key]}</span>
                        <span class="legend-percentage">${percentage}%</span>
                    </div>
                </div>
            `;
        }
    });
    legendHTML += `</div>`;
    
    container.innerHTML = svgHTML + legendHTML;
}

// 更新因素雷达图
function updateFactorsRadarChart(scoreData) {
    const container = document.getElementById('factors-radar-chart');
    if (!container) return;
    
    const factors = [
        { name: '成就', key: 'achievementPoints' },
        { name: '聆听次数', key: 'listeningCount' },
        { name: '聆听时长', key: 'listeningHours' },
        { name: '作曲家', key: 'composerVariety' },
        { name: '作品类型', key: 'genreVariety' },
        { name: '情绪', key: 'moodVariety' }
    ];
    
    // 创建雷达图
    const centerX = 100;
    const centerY = 100;
    const radius = 70;
    const factorCount = factors.length;
    const angleStep = (2 * Math.PI) / factorCount;
    
    let svgHTML = `<svg width="200" height="200" viewBox="0 0 200 200">`;
    
    // 画网格
    for (let i = 0; i <= 4; i++) {
        const gridRadius = radius * (i + 1) / 4;
        let polygonPoints = '';
        
        for (let j = 0; j < factorCount; j++) {
            const angle = j * angleStep - Math.PI / 2;
            const x = centerX + gridRadius * Math.cos(angle);
            const y = centerY + gridRadius * Math.sin(angle);
            polygonPoints += `${x},${y} `;
        }
        
        svgHTML += `<polygon points="${polygonPoints}" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1" />`;
    }
    
    // 画轴线
    for (let i = 0; i < factorCount; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        
        svgHTML += `<line x1="${centerX}" y1="${centerY}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,0.2)" stroke-width="1" />`;
        
        // 标签
        const labelAngle = angle;
        const labelX = centerX + (radius + 15) * Math.cos(labelAngle);
        const labelY = centerY + (radius + 15) * Math.sin(labelAngle);
        
        svgHTML += `<text x="${labelX}" y="${labelY}" text-anchor="middle" dominant-baseline="middle" fill="#aaa" font-size="10">${factors[i].name}</text>`;
    }
    
    // 画数据区域
    let dataPoints = '';
    for (let i = 0; i < factorCount; i++) {
        const factor = factors[i];
        const score = scoreData.factors[factor.key].normalized / 100; // 0-1
        const dataRadius = radius * score;
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + dataRadius * Math.cos(angle);
        const y = centerY + dataRadius * Math.sin(angle);
        dataPoints += `${x},${y} `;
    }
    
    svgHTML += `<polygon points="${dataPoints}" fill="rgba(108, 99, 255, 0.3)" stroke="#6c63ff" stroke-width="2" />`;
    
    // 画数据点
    for (let i = 0; i < factorCount; i++) {
        const factor = factors[i];
        const score = scoreData.factors[factor.key].normalized / 100;
        const dataRadius = radius * score;
        const angle = i * angleStep - Math.PI / 2;
        const x = centerX + dataRadius * Math.cos(angle);
        const y = centerY + dataRadius * Math.sin(angle);
        
        svgHTML += `<circle cx="${x}" cy="${y}" r="3" fill="#6c63ff" />`;
    }
    
    svgHTML += `</svg>`;
    
    container.innerHTML = svgHTML;
}

// 检查等级升级
let lastLevel = 1;

function checkLevelUp(currentLevel) {
    if (currentLevel > lastLevel) {
        // 等级提升
        showLevelUpNotification(currentLevel);
        lastLevel = currentLevel;
    }
}

// 显示等级升级通知
function showLevelUpNotification(newLevel) {
    const levelInfo = LEVELS.find(level => level.level === newLevel);
    if (!levelInfo) return;
    
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
        <button class="notification-close" onclick="this.parentElement.remove()">×</button>
        <div class="notification-content">
            <div class="notification-icon">${levelInfo.icon}</div>
            <div class="notification-text">
                <h4>⭐ 等级提升！</h4>
                <p><strong>${levelInfo.name}</strong><br>${levelInfo.description}</p>
                <div style="margin-top: 10px; color: #FFC107; font-weight: 600;">
                    解锁了 ${levelInfo.rewards.length} 个新特权！
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // 显示通知
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // 8秒后自动关闭
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentElement) {
                notification.parentElement.removeChild(notification);
            }
        }, 500);
    }, 8000);
}

// 等级计算权重
const SCORE_WEIGHTS = {
    achievementPoints: 0.35,    // 成就点数权重
    listeningCount: 0.20,       // 聆听次数权重
    listeningHours: 0.25,       // 聆听时长权重
    composerVariety: 0.10,      // 作曲家多样性权重
    genreVariety: 0.05,         // 作品类型多样性权重
    moodVariety: 0.05           // 情绪多样性权重
};

// 各因素最大得分（用于标准化）
const MAX_SCORES = {
    achievementPoints: 7000,    // 假设成就点数最多1000点
    listeningCount: 160,        // 每次25分
    listeningHours: 50,        // 每小时100分
    composerVariety: 20,        // 每位作曲家100分
    genreVariety: 6,            // 最多6种类型,全满1000分
    moodVariety: 8              // 每个125分
};

// 成就状态管理
let achievements = {};

// 初始化成就系统
function initAchievements() {
    // 从本地存储加载成就状态
    const saved = localStorage.getItem('classicalAchievements');
    if(saved){
        const newachievements=JSON.parse(saved);
        Object.keys(ACHIEVEMENTS).forEach(key => {
            if(Object.keys( newachievements).includes(key.toString())){
            achievements[key] = {
                ...ACHIEVEMENTS[key],
                unlocked: newachievements[key].unlocked,
                unlockedAt: newachievements[key].unlockedAt,
                progress: newachievements[key].progress,
                maxProgress: 1
            };}
            else{
               achievements[key] = {
                ...ACHIEVEMENTS[key],
                unlocked: false,
                unlockedAt: null,
                progress: 0,
                maxProgress: 1
            }; 
            }
        });
        Object.keys(achievements).forEach(key => {
            if(!Object.keys(ACHIEVEMENTS).includes(key.toString())){
                delete achievements[key];
            }
        });

    }else{
        // 初始化所有成就为未解锁状态
        Object.keys(ACHIEVEMENTS).forEach(key => {
            achievements[key] = {
                ...ACHIEVEMENTS[key],
                unlocked: false,
                unlockedAt: null,
                progress: 0,
                maxProgress: 1
            };
        });
    }

    saveAchievements();
}

// 保存成就状态
function saveAchievements() {
    localStorage.setItem('classicalAchievements', JSON.stringify(achievements));
}

// 计算成就统计
function calculateAchievementStats() {

    const stats = calculateGenreStats();

    const durationStats = calculateDurationStats();


    const daysSet = new Set();
    listeningHistory.forEach(record => {
        const date = new Date(record.date);
        const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        daysSet.add(dayKey);
    });
    // 合并统计
    return {
        ...stats,
        ...durationStats,
        activeDays : daysSet.size,
        composerCounts : new Set(listeningHistory.map(r => r.composer)).size,
        // 计算连续天数
        consecutiveDays: calculateConsecutiveDays(),
        // 计算最大版本数
        maxVersions: durationStats.maxVersions || 0,
        // 计算情绪种类
        totalMoods: new Set(listeningHistory.map(r => r.mood)).size,
        // 计算类型种类
        totalGenres: new Set(listeningHistory.map(r => r.genre)).size
    };
}

// 计算连续天数
function calculateConsecutiveDays() {
    if (listeningHistory.length === 0) return 0;
    
    // 按日期排序
    const dates = listeningHistory.map(r => new Date(r.date).toDateString());
    const uniqueDates = [...new Set(dates)].sort();
    
    let maxConsecutive = 0;
    let currentConsecutive = 1;
    
    for (let i = 1; i < uniqueDates.length; i++) {
        const prevDate = new Date(uniqueDates[i-1]);
        const currDate = new Date(uniqueDates[i]);
        const diffDays = Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            currentConsecutive++;
            maxConsecutive = Math.max(maxConsecutive, currentConsecutive);
        } else if (diffDays > 1) {
            currentConsecutive = 1;
        }
    }
    
    return Math.max(maxConsecutive, currentConsecutive);
}

// 检查成就
function checkAchievements() {
    const stats = calculateAchievementStats();
    const unlockedAchievements = [];
    
    Object.keys(achievements).forEach(key => {
        const achievement = achievements[key];
        
        // 如果已经解锁，跳过
        if (achievement.unlocked) return;
        
        // 检查条件
        const condition = ACHIEVEMENTS[key].condition;
        if (condition && condition(stats)) {
            // 解锁成就
            achievement.unlocked = true;
            achievement.unlockedAt = new Date().toISOString();
            unlockedAchievements.push(achievement);
            
            // 显示成就解锁通知
            showAchievementNotification(achievement);
        }
        
        // 计算进度
        achievement.progress = calculateAchievementProgress(key, stats);
    });
    
    // 如果有新解锁的成就，保存并更新显示
    if (unlockedAchievements.length > 0) {
        saveAchievements();
        updateAchievementDisplays();
        showMessage(`解锁了 ${unlockedAchievements.length} 个新成就！`, 'success');
        updateLevelDisplays();
    }
    
    return unlockedAchievements;
}

// 计算成就进度
function calculateAchievementProgress(achievementId, stats) {
    const achievement = ACHIEVEMENTS[achievementId];
    if (!achievement) return 0;
    
    switch(achievementId) {
        case 'ten_listens':
            return Math.min(listeningHistory.length / 10, 1);
        case 'hundred_listens':
            return Math.min(listeningHistory.length / 100, 1);
        case 'one_hour':
            return Math.min(stats.totalDuration / 60, 1);
        case 'ten_hours':
            return Math.min(stats.totalDuration / 600, 1);
        case 'hundred_hours':
            return Math.min(stats.totalDuration / 6000, 1);
        case 'three_composers':
            return Math.min(stats.composerCounts / 3, 1);
        case 'ten_composers':
            return Math.min(stats.composerCounts / 10, 1);
        case 'composer_explorer':
            return Math.min(stats.composerCounts / 25, 1);
        case 'three_days':
            return Math.min(stats.consecutiveDays / 3, 1);
        case 'weekly_listener':
            return Math.min(stats.consecutiveDays / 7, 1);
        case 'monthly_master':
            return Math.min(stats.consecutiveDays / 30, 1);
        case 'full_concert':
            return stats.longestRecord && stats.longestRecord.duration >= 90 ? 1 : 
                   stats.longestRecord ? stats.longestRecord.duration / 90 : 0;
        case 'all_genres':
            return Math.min(stats.totalGenres / 6, 1);
        case 'all_moods':
            return Math.min(stats.totalMoods / 8, 1);
        case 'version_collector':
            return Math.min((stats.maxVersions || 0) / 3, 1);
        case 'year_of_music':
            return Math.min(stats.activeDays / 365, 1);

        case 'week_of_music':
            return Math.min(stats.activeDays / 7, 1);
        default:
            return achievements[achievementId]?.unlocked ? 1 : 0;
    }
}

// 显示成就解锁通知
function showAchievementNotification(achievement) {
    const notification = document.createElement('div');
    notification.className = 'achievement-notification';
    notification.innerHTML = `
        <button class="notification-close" onclick="this.parentElement.remove()">×</button>
        <div class="notification-content">
            <div class="notification-icon">${achievement.icon}</div>
            <div class="notification-text">
                <h4>🎉 成就解锁！</h4>
                <p><strong>${achievement.title}</strong><br>${achievement.description}</p>
                <div style="margin-top: 10px; color: #FFC107; font-weight: 600;">
                    +${achievement.points} 成就点
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // 显示通知
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // 5秒后自动关闭
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentElement) {
                notification.parentElement.removeChild(notification);
            }
        }, 500);
    }, 5000);
}

// 更新成就显示
function updateAchievementDisplays() {
    updateAchievementsPage();
    updateAchievementsPreview();
    updateSidebarAchievementCount();
}

// 更新成就页面
function updateAchievementsPage() {
    const container = document.getElementById('achievements-grid');
    if (!container) return;
    
    const category = document.querySelector('.category-btn.active')?.dataset.category || 'all';
    
    // 筛选成就
    let filteredAchievements = Object.values(achievements);
    if (category !== 'all') {
        filteredAchievements = filteredAchievements.filter(a => a.category === category);
    }
    
    // 按解锁状态和点数排序
    filteredAchievements.sort((a, b) => {
        if (a.unlocked && !b.unlocked) return -1;
        if (!a.unlocked && b.unlocked) return 1;
        return b.points - a.points;
    });
    
    // 计算解锁数量
    const unlockedCount = Object.values(achievements).filter(a => a.unlocked).length;
    const totalCount = Object.keys(achievements).length;
    
    // 更新进度
    document.getElementById('achievement-progress').textContent = unlockedCount;

    document.getElementById('achievement-all').textContent = "/"+totalCount;
    document.getElementById('unlocked-count').textContent = unlockedCount;
    
    // 更新进度圆圈
    const progressCircle = document.querySelector('.progress-circle circle:last-child');
    if (progressCircle) {
        const circumference = 2 * Math.PI * 36;
        const offset = circumference - (unlockedCount / totalCount) * circumference;
        progressCircle.style.strokeDashoffset = offset;
    }
    
    // 生成成就卡片
    container.innerHTML = filteredAchievements.map(achievement => {
        const progress = achievement.progress || 0;
        const progressPercent = Math.round(progress * 100);
        
        return `
            <div class="achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'} ${achievement.unlockedAt && Date.now() - new Date(achievement.unlockedAt).getTime() < 86400000 ? 'unlocked-new' : ''}">
                <div class="achievement-card-header">
                    <div class="achievement-icon ${achievement.unlocked ? '' : 'locked'}">
                        ${achievement.icon}
                    </div>
                    <div class="achievement-info">
                        <div class="achievement-title">${achievement.title}</div>
                        <div class="achievement-description">${achievement.description}</div>
                        
                        ${!achievement.unlocked ? `
                            <div class="achievement-progress-bar">
                                <div class="achievement-progress-fill" style="width: ${progressPercent}%"></div>
                            </div>
                        ` : ''}
                    </div>
                </div>
                <div class="achievement-card-footer">
                    <div class="achievement-progress-text">
                        ${achievement.unlocked ? 
                            `解锁于 ${new Date(achievement.unlockedAt).toLocaleDateString('zh-CN')}` : 
                            `${progressPercent}% 完成`
                        }
                    </div>
                    <div class="achievement-points">${achievement.points}点</div>
                </div>
            </div>
        `;
    }).join('');
}

// 更新成就预览
function updateAchievementsPreview() {
    const container = document.getElementById('achievements-preview');
    if (!container) return;
    
    // 获取最近解锁的3个成就
    const recentAchievements = Object.values(achievements)
        .filter(a => a.unlocked && a.unlockedAt)
        .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt))
        .slice(0, 3);
    
    if (recentAchievements.length === 0) {
        container.innerHTML = `
            <div class="preview-item" style="justify-content: center; color: #666; font-style: italic;">
                暂无成就
            </div>
        `;
        return;
    }
    
    container.innerHTML = recentAchievements.map(achievement => `
        <div class="preview-item">
            <div class="preview-item-icon">${achievement.icon}</div>
            <div class="preview-item-info">
                <div class="preview-item-name">${achievement.title}</div>
                <div class="preview-item-date">${new Date(achievement.unlockedAt).toLocaleDateString('zh-CN')}</div>
            </div>
        </div>
    `).join('');
}

// 更新侧边栏成就计数
function updateSidebarAchievementCount() {
    const unlockedCount = Object.values(achievements).filter(a => a.unlocked).length;
    const element = document.getElementById('sidebar-achievements');
    if (element) {
        element.textContent = unlockedCount;
    }
}

// 渲染成就页面
function renderAchievementsPage() {
    // 添加成就分类点击事件
    const categoryButtons = document.querySelectorAll('.category-btn');
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            categoryButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            updateAchievementsPage();
        });
    });
    
    updateAchievementsPage();
}

function initSidebarAndPages() {
    // 侧边栏切换
    document.getElementById('sidebar-toggle').addEventListener('click', toggleSidebar);
    
    // 导航链接点击事件
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.dataset.page;
            navigateToPage(page);
        });
    });
    
    // 时间范围按钮
    document.querySelectorAll('.time-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentTimeRange = this.dataset.range;
            updateStatistics();
        });
    });
    
    // 搜索框
    document.getElementById('history-search')?.addEventListener('input', function() {
        filterHistory(this.value);
    });
    
    // 初始化日期显示
    updateDateDisplay();
}

// 切换侧边栏
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('main-content');
    
    if (window.innerWidth > 1200) {
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('expanded');
    } else {
        sidebar.classList.toggle('show');
    }
}

// 导航到页面
function navigateToPage(page) {// 清理当前页面的资源
    if (currentPage === 'galaxy') {
        cleanupGalaxyPage();
    }
    // 更新当前页面
    currentPage = page;
    
    // 更新导航链接状态
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page) {
            link.classList.add('active');
        }
    });
    
    // 隐藏所有页面
    document.querySelectorAll('.page').forEach(pageEl => {
        pageEl.classList.remove('active');
    });
    
    // 显示目标页面
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // 更新面包屑
    updateBreadcrumb(page);
    
    // 更新页面内容
    switch(page) {
        case 'home':
            updateTodayRecords();
            break;
        case 'history':
            renderHistoryPage();
            break;
        case 'stats':
            updateStatistics();
            break;
        case 'composers':
            renderComposersPage();
            break;
        case 'works':
            renderWorksPage();
            break;
        case 'explore':
            renderExplorePage();
            break; 
        case 'deep-stats':
            renderDeepStatsPage();
            break;
        case 'galaxy':
            renderGalaxyPage();
            break;
        case 'timeline':
            renderTimelinePage();
            break;
        case 'learning':
            renderLearningPage();
            break;
        case 'museum':
            renderMuseumPage();
            break;
    }
    
    // 在移动端自动关闭侧边栏
    if (window.innerWidth <= 1200) {
        document.getElementById('sidebar').classList.remove('show');
    }
}

// 更新面包屑
function updateBreadcrumb(page) {
    const breadcrumb = document.getElementById('breadcrumb');
    const pageTitles = {
        'home': '快速记录',
        'history': '聆听历史',
        'stats': '统计概览',
        'explore': '探索发现',
        'composers': '作曲家',
        'works': '作品库',
        'settings': '设置',
        'achievements': '成就系统'
    };
    
    breadcrumb.innerHTML = `
        <span class="breadcrumb-item active">${pageTitles[page] || page}</span>
    `;
}

// 更新日期显示
function updateDateDisplay() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    const dateStr = now.toLocaleDateString('zh-CN', options);
    document.getElementById('date-display').textContent = dateStr;
}

// ====== 今日记录 ======

// 更新今日记录
function updateTodayRecords() {
    const container = document.getElementById('today-records');
    const today = new Date().toDateString();
    
    const todayRecords = listeningHistory.filter(record => {
        const recordDate = new Date(record.date).toDateString();
        return recordDate === today;
    }).reverse(); // 最新的在前面
    
    if (todayRecords.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎵</div>
                <div class="empty-text">今天还没有记录呢</div>
                <div class="empty-subtext">开始记录你的第一次聆听吧！</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = todayRecords.map(record => `
        <div class="today-record-item">
            <div class="today-record-info">
                <div class="today-record-composer">${record.composer}-${record.era}</div>
                <div class="today-record-piece">${record.piece}-${record.duration}分钟</div>
                <div class="today-record-meta">
                    <div class="today-record-time">
                        ${new Date(record.date).toLocaleTimeString('zh-CN', {hour: '2-digit', minute: '2-digit'})}
                    </div>
                    <div class="today-record-mood">${record.mood}${record.score}</div>
                </div>
            </div>
            <div class="today-record-actions">
                <button class="action-btn edit-btn" onclick="editRecord(${record.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="openDeleteModal(${record.id})">删除</button>
            </div>
        </div>
    `).join('');
}
// ====== 历史记录页面 ======

// 渲染历史记录页面
function renderHistoryPage() {
    renderHistoryFilters();
    renderHistoryList();
}

// 渲染历史记录筛选器
function renderHistoryFilters() {
    const container = document.querySelector('.history-filters');
    
    // 获取所有作曲家、类型、情绪
    const composers = [...new Set(listeningHistory.map(r => r.composer))].sort();
    const genres = [...new Set(listeningHistory.map(r => r.genre))].sort();
    const moods = ['平静', '激昂', '忧伤', '欢快','愤怒','新奇','感动','放松'];
    
    container.innerHTML = `
        <div class="filter-section">
            <div class="filter-group">
                <label>作曲家</label>
                <div class="filter-buttons">
                    <button class="filter-btn active" data-filter="all" data-type="composer">全部</button>
                    ${composers.map(composer => `
                        <button class="filter-btn" data-filter="${composer}" data-type="composer">${composer}</button>
                    `).join('')}
                </div>
            </div>
            <div class="filter-group">
                <label>作品类型</label>
                <div class="filter-buttons">
                    <button class="filter-btn active" data-filter="all" data-type="genre">全部</button>
                    ${genres.map(genre => `
                        <button class="filter-btn" data-filter="${genre}" data-type="genre">${genre}</button>
                    `).join('')}
                </div>
            </div>
            <div class="filter-group">
                <label>情绪</label>
                <div class="filter-buttons">
                    <button class="filter-btn active" data-filter="all" data-type="mood">全部</button>
                    ${moods.map(mood => `
                        <button class="filter-btn" data-filter="${mood}" data-type="mood">${mood}</button>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    // 添加筛选器事件
    container.addEventListener('click', function(e) {
        if (e.target.classList.contains('filter-btn')) {
            // 移除同类型的所有激活状态
            const type = e.target.dataset.type;
            container.querySelectorAll(`[data-type="${type}"]`).forEach(btn => {
                btn.classList.remove('active');
            });
            // 激活当前按钮
            e.target.classList.add('active');
            
            // 重新渲染历史记录列表
            renderHistoryList();
        }
    });
}

// 渲染历史记录列表
function renderHistoryList() {
    const container = document.getElementById('page-history-list');
    const sortBy = document.getElementById('history-sort')?.value || 'newest';
    const searchText = document.getElementById('history-search')?.value.toLowerCase() || '';
    
    // 获取当前筛选器状态
    const activeFilters = {
        composer: document.querySelector('.history-filters [data-type="composer"].active')?.dataset.filter || 'all',
        genre: document.querySelector('.history-filters [data-type="genre"].active')?.dataset.filter || 'all',
        mood: document.querySelector('.history-filters [data-type="mood"].active')?.dataset.filter || 'all'
    };
    
    // 筛选记录
    let filteredRecords = listeningHistory.filter(record => {
        // 文本搜索
        if (searchText && !record.composer.toLowerCase().includes(searchText) && 
            !record.piece.toLowerCase().includes(searchText)) {
            return false;
        }
        
        // 作曲家筛选
        if (activeFilters.composer !== 'all' && record.composer !== activeFilters.composer) {
            return false;
        }
        
        // 类型筛选
        if (activeFilters.genre !== 'all' && record.genre !== activeFilters.genre) {
            return false;
        }
        
        // 情绪筛选
        if (activeFilters.mood !== 'all' && record.mood !== activeFilters.mood) {
            return false;
        }
        
        return true;
    });
    
    // 排序
    filteredRecords.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        
        switch(sortBy) {
            case 'newest':
                return dateB - dateA;
            case 'oldest':
                return dateA - dateB;
            case 'composer':
                return a.composer.localeCompare(b.composer);
            case 'piece':
                return a.piece.localeCompare(b.piece);
            default:
                return dateB - dateA;
        }
    });
    
    if (filteredRecords.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📖</div>
                <div class="empty-text">没有找到记录</div>
                <div class="empty-subtext">尝试调整筛选条件</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredRecords.map(record => `
        <div class="history-item">
            <div class="history-date">
                ${new Date(record.date).toLocaleString('zh-CN', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                })}-  ${record.duration}mins
            </div>
            <div class="history-content">
                <div class="history-main">
                    <div class="history-composer clickable" onclick="showComposerDetail('${escapeHtml(record.composer)}')">
                        <h3>${record.composer}-${record.era}</h3>
                    </div>
                    <div class="history-piece clickable" onclick="showPieceDetail('${escapeHtml(record.composer)}', '${escapeHtml(record.piece)}')">
                        ${record.piece}
                    </div>
                </div>
                <div class="history-meta">
                    <div class="meta-tag">
                        ${getGenreIcon(record.genre)} ${record.genre}
                    </div>
                    <div class="meta-tag mood-tag">
                        ${record.mood}${record.score}
                    </div>
                    ${record.version ? `
                        <div class="meta-tag version-tag">
                            📀 ${record.version.substring(0, 20)}${record.version.length > 20 ? '...' : ''}
                        </div>
                        <div class="history-date">${record.note}
                        </div>
                    ` : ''}
                </div>
            </div>
            <div class="history-actions">
                <button class="action-btn edit-btn" onclick="editRecord(${record.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="openDeleteModal(${record.id})">删除</button>
            </div>
        </div>
    `).join('');
}

// ====== 作曲家页面 ======

// 渲染作曲家页面
function renderComposersPage() {
    const container = document.getElementById('composers-grid');
    const searchText = document.getElementById('composer-search')?.value.toLowerCase() || '';
    
    // 统计作曲家数据
    const composersMap = {};
    listeningHistory.forEach(record => {
        if (!composersMap[record.composer]) {
            composersMap[record.composer] = {
                name: record.composer,
                records: [],
                works: new Set(),
                genres: new Set(),
                moods: new Set()
            };
        }
        composersMap[record.composer].records.push(record);
        composersMap[record.composer].works.add(record.piece);
        composersMap[record.composer].genres.add(record.genre);
        composersMap[record.composer].moods.add(record.mood);
    });
    
    // 转换为数组并排序
    const composersArray = Object.values(composersMap)
        .filter(composer => 
            !searchText || 
            composer.name.toLowerCase().includes(searchText)
        )
        .sort((a, b) => b.records.length - a.records.length);
    
    if (composersArray.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">👤</div>
                <div class="empty-text">${searchText ? '没有找到匹配的作曲家' : '还没有记录任何作曲家'}</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = composersArray.map(composer => `
        <div class="composer-card" onclick="showComposerDetail('${escapeHtml(composer.name)}')">
            <div class="composer-card-header">
                <div class="composer-avatar">
                    ${composer.name.substring(0, 2)}
                </div>
                <div class="composer-name">
                    <h3>${composer.name}</h3>
                    <div class="composer-period">${composer.genres.size} 种类型</div>
                </div>
            </div>
            <div class="composer-stats">
                <div class="composer-stat">
                    <div class="composer-stat-number">${composer.records.length}</div>
                    <div class="composer-stat-label">聆听次数</div>
                </div>
                <div class="composer-stat">
                    <div class="composer-stat-number">${composer.works.size}</div>
                    <div class="composer-stat-label">作品数量</div>
                </div>
                <div class="composer-stat">
                    <div class="composer-stat-number">${composer.genres.size}</div>
                    <div class="composer-stat-label">作品类型</div>
                </div>
                <div class="composer-stat">
                    <div class="composer-stat-number">${composer.moods.size}</div>
                    <div class="composer-stat-label">情绪种类</div>
                </div>
            </div>
        </div>
    `).join('');
}

// ====== 作品库页面 ======

// 渲染作品库页面
function renderWorksPage() {
    const container = document.getElementById('works-grid');
    const searchText = document.getElementById('works-search')?.value.toLowerCase() || '';
    const filterType = document.getElementById('works-filter')?.value || 'all';
    
    // 统计作品数据
    const worksMap = {};
    listeningHistory.forEach(record => {
        const key = `${record.composer}|||${record.piece}`;
        if (!worksMap[key]) {
            worksMap[key] = {
                composer: record.composer,
                name: record.piece,
                genre: record.genre,
                records: [],
                versions: new Set(),
                moods: new Set()
            };
        }
        worksMap[key].records.push(record);
        if (record.version && record.version.trim()) {
            worksMap[key].versions.add(record.version);
        }
        worksMap[key].moods.add(record.mood);
    });
    
    // 转换为数组并筛选
    const worksArray = Object.values(worksMap)
        .filter(work => {
            // 文本搜索
            if (searchText && 
                !work.composer.toLowerCase().includes(searchText) && 
                !work.name.toLowerCase().includes(searchText)) {
                return false;
            }
            
            // 类型筛选
            if (filterType !== 'all' && work.genre !== filterType) {
                return false;
            }
            
            return true;
        })
        .sort((a, b) => b.records.length - a.records.length);
    
    if (worksArray.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎶</div>
                <div class="empty-text">${searchText || filterType !== 'all' ? '没有找到匹配的作品' : '还没有记录任何作品'}</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = worksArray.map(work => `
        <div class="work-card" onclick="showPieceDetail('${escapeHtml(work.composer)}', '${escapeHtml(work.name)}')">
            <div class="work-card-header">
                <div class="work-title">
                    <h3>${work.name}</h3>
                    <div class="work-composer">${work.composer}</div>
                </div>
                <div class="work-times">${work.records.length}次</div>
            </div>
            <div class="work-meta">
                <div class="work-genre">${work.genre}</div>
                <div class="work-version-count">
                    📀 ${work.versions.size} 个版本
                </div>
                <div class="work-mood-count">
                    😌 ${work.moods.size} 种情绪
                </div>
            </div>
            <div class="work-dates">
                首次: ${new Date(work.records[work.records.length - 1].date).toLocaleDateString('zh-CN')} |
                最近: ${new Date(work.records[0].date).toLocaleDateString('zh-CN')}
            </div>
        </div>
    `).join('');
}

// ====== 探索发现页面 ======

// 渲染探索发现页面
function renderExplorePage() {
    renderNewComposers();
    renderRevisitList();
    renderGenreSuggestions();
}

// 渲染新作曲家推荐
function renderNewComposers() {
    const container = document.getElementById('explore-composers');
    
    // 这里可以扩展为从外部API获取推荐
    // 暂时显示一条提示
    container.innerHTML = `
        <div class="explore-message">
            <div class="explore-icon">🎵</div>
            <div class="explore-text">继续记录你的聆听历史，系统将基于你的喜好推荐新的作曲家！</div>
        </div>
    `;
}

// 渲染重温旧爱列表
function renderRevisitList() {
    const container = document.getElementById('revisit-list');
    
    if (listeningHistory.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">❤️</div>
                <div class="empty-text">还没有任何记录</div>
            </div>
        `;
        return;
    }
    
    // 找出30天前听过但最近30天没听过的作品
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // 按作品分组
    const worksMap = {};
    listeningHistory.forEach(record => {
        const key = `${record.composer}|||${record.piece}`;
        if (!worksMap[key]) {
            worksMap[key] = {
                composer: record.composer,
                name: record.piece,
                records: []
            };
        }
        worksMap[key].records.push(record);
    });
    
    // 找出需要重温的作品
    const revisitWorks = Object.values(worksMap)
        .filter(work => {
            // 最近一次聆听时间
            const lastListen = new Date(work.records[0].date);
            return lastListen < thirtyDaysAgo;
        })
        .sort((a, b) => new Date(a.records[0].date) - new Date(b.records[0].date))
        .slice(0, 5); // 只显示前5个
    
    if (revisitWorks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎶</div>
                <div class="empty-text">所有作品都在近期聆听过</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = revisitWorks.map(work => `
        <div class="revisit-item" onclick="showPieceDetail('${escapeHtml(work.composer)}', '${escapeHtml(work.name)}')">
            <div class="revisit-info">
                <div class="revisit-composer">${work.composer}</div>
                <div class="revisit-piece">${work.name}</div>
                <div class="revisit-time">
                    上次聆听: ${new Date(work.records[0].date).toLocaleDateString('zh-CN')}
                </div>
            </div>
            <div class="revisit-actions">
                <button class="action-btn" onclick="markAsListened('${escapeHtml(work.composer)}', '${escapeHtml(work.name)}', '')">标记已听</button>
            </div>
        </div>
    `).join('');
}

// 渲染类型建议
function renderGenreSuggestions() {
    const container = document.getElementById('genre-suggestions');
    
    // 统计当前类型分布
    const genreCounts = {};
    listeningHistory.forEach(record => {
        genreCounts[record.genre] = (genreCounts[record.genre] || 0) + 1;
    });
    
    const allGenres = ['交响曲', '协奏曲', '奏鸣曲', '室内乐', '歌剧', '其他'];
    const suggestions = allGenres
        .filter(genre => !genreCounts[genre] || genreCounts[genre] < 3)
        .slice(0, 3);
    
    if (suggestions.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎭</div>
                <div class="empty-text">已经探索了所有作品类型</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="suggestion-text">
            你还没有充分探索这些作品类型，尝试听听看：
        </div>
        <div class="genre-suggestions-list">
            ${suggestions.map(genre => `
                <div class="genre-suggestion">
                    <div class="genre-icon">${getGenreIcon(genre)}</div>
                    <div class="genre-name">${genre}</div>
                </div>
            `).join('')}
        </div>
    `;
}

// ====== 快速统计面板 ======

// 显示快速统计
function showQuickStats() {
    const panel = document.getElementById('quick-stats');
    panel.classList.add('show');
    
    // 更新今日统计
    const today = new Date().toDateString();
    const todayRecords = listeningHistory.filter(record => 
        new Date(record.date).toDateString() === today
    );
    
    document.getElementById('today-count').textContent = todayRecords.length;
    
    const todayComposers = new Set(todayRecords.map(r => r.composer)).size;
    document.getElementById('today-composers').textContent = todayComposers;
    
    const todayMoods = new Set(todayRecords.map(r => r.mood)).size;
    document.getElementById('today-moods').textContent = todayMoods;
}

// 隐藏快速统计
function hideQuickStats() {
    document.getElementById('quick-stats').classList.remove('show');
}

// ====== 更新侧边栏统计 ======

// 更新侧边栏统计信息
function updateSidebarStats() {
    if (listeningHistory.length === 0) {
        document.getElementById('user-total-listens').textContent = '0';
        document.getElementById('sidebar-composers').textContent = '0';
        document.getElementById('sidebar-genres').textContent = '0';
        document.getElementById('sidebar-days').textContent = '0';
        
        document.getElementById('sidebar-duration').textContent = '0';
        
        document.getElementById('sidebar-points').textContent = '0';
        return;
    }
    
    const totalListens = listeningHistory.length;
    const composers = new Set(listeningHistory.map(r => r.composer)).size;
    const genres = new Set(listeningHistory.map(r => r.genre)).size;
    
    // 计算活跃天数
    const daysSet = new Set();
    listeningHistory.forEach(record => {
        const date = new Date(record.date);
        const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        daysSet.add(dayKey);
    });
    const activeDays = daysSet.size;
    const stats = calculateDurationStats();
    // 计算成就点数
    const achievementPoints = calculateAchievementPoints().totalPoints;
    document.getElementById('user-total-listens').textContent = totalListens;
    document.getElementById('sidebar-composers').textContent = composers;
    document.getElementById('sidebar-genres').textContent = genres;
    document.getElementById('sidebar-days').textContent = activeDays;

    // 更新侧边栏统计（如果需要）
    
    document.getElementById('sidebar-points').textContent = achievementPoints;
    document.getElementById('sidebar-duration').textContent = `${Math.round(stats.totalDuration / 60)}h`;
}
// ====== 数据导出/导入 ======

// 导出数据
function exportData() {
    const data = {
        listeningHistory: listeningHistory,
        exportDate: new Date().toISOString(),
        totalRecords: listeningHistory.length,
        version: '1.0.0'
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `classical-listening-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showMessage('数据导出成功', 'success');
}

// 导入数据
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.listeningHistory && Array.isArray(data.listeningHistory)) {
                    // 合并数据
                    listeningHistory = [...data.listeningHistory, ...listeningHistory];
                    
                    // 去重（基于id）
                    const seen = new Set();
                    listeningHistory = listeningHistory.filter(record => {
                        if (seen.has(record.id)) return false;
                        seen.add(record.id);
                        return true;
                    });
                    
                    // 保存到本地存储
                    saveToLocalStorage();
                    
                    // 更新所有内容
                    updateEverything();
                    
                    showMessage(`成功导入 ${data.listeningHistory.length} 条记录`, 'success');
                } else {
                    showMessage('导入的文件格式不正确', 'error');
                }
            } catch (err) {
                showMessage('导入失败：' + err.message, 'error');
            }
        };
        reader.readAsText(file);
    };
    
    input.click();
}

// 清除所有数据
function clearAllData() {
    if (confirm('⚠️ 警告：这将删除所有数据，且无法恢复！\n\n确定要清除所有数据吗？')) {
        listeningHistory = [];
        localStorage.removeItem('classicalHistory');
        localStorage.removeItem('classicalAchievements');
        updateEverything();
        showMessage('所有数据已清除', 'success');
    }
}

// 计算时长统计
function calculateDurationStats() {
    const totalDuration = listeningHistory.reduce((sum, record) => sum + (record.duration || 0), 0);
    const avgDuration = listeningHistory.length > 0 ? Math.round(totalDuration / listeningHistory.length) : 0;
    
    // 计算时长分布
    const durationRanges = {
        '短曲 (1-10分钟)': 0,
        '中等 (11-30分钟)': 0,
        '较长 (31-60分钟)': 0,
        '完整作品 (60+分钟)': 0
    };
    
    listeningHistory.forEach(record => {
        const duration = record.duration || 0;
        if (duration <= 10) {
            durationRanges['短曲 (1-10分钟)']++;
        } else if (duration <= 30) {
            durationRanges['中等 (11-30分钟)']++;
        } else if (duration <= 60) {
            durationRanges['较长 (31-60分钟)']++;
        } else {
            durationRanges['完整作品 (60+分钟)']++;
        }
    });
    
    // 计算最长和最短聆听
    let longestRecord = null;
    let shortestRecord = null;
    
    listeningHistory.forEach(record => {
        if (record.duration > 0) {
            if (!longestRecord || record.duration > longestRecord.duration) {
                longestRecord = record;
            }
            if (!shortestRecord || record.duration < shortestRecord.duration) {
                shortestRecord = record;
            }
        }
    });
    
    return {
        totalDuration,
        avgDuration,
        durationRanges,
        longestRecord,
        shortestRecord,
        recordsWithDuration: listeningHistory.filter(r => r.duration && r.duration > 0).length,
        durationPercentage: listeningHistory.length > 0 ? 
            Math.round((listeningHistory.filter(r => r.duration && r.duration > 0).length / listeningHistory.length) * 100) : 0
    };
}

// 更新时长统计显示
function updateDurationStats() {
    const stats = calculateDurationStats();
    
    // 更新概览卡片
    document.getElementById('total-duration').textContent = `${Math.round(stats.totalDuration)}`;
    document.getElementById('avg-duration').textContent = `${stats.avgDuration}`;
    
    
    // 渲染时长分布图
    renderDurationChart(stats.durationRanges);
    // 更新时长详情统计
    updateDurationDetails(stats);
}

// 渲染时长分布图
function renderDurationChart(durationRanges) {

    const container = document.getElementById('duration-chart');
    
    const total = Object.values(durationRanges).reduce((sum, val) => sum + val, 0);
    
    if (total === 0) {
        container.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">⏱️</div>
                <div>记录时长数据后，分布图将在这里显示</div>
            </div>
        `;
        return;
    }
    
    // 创建柱状图
    const ranges = Object.keys(durationRanges);
    const maxCount = Math.max(...Object.values(durationRanges));
    
    const barsHTML = ranges.map(range => {
        const count = durationRanges[range] || 0;
        const percentage = maxCount > 0 ? (count / maxCount) * 90 : 0;
        const percentageOfTotal = total > 0 ? Math.round((count / total) * 100) : 0;
        
        return `
            <div class="mood-bar-container">
                <div class="mood-bar" style="height: ${percentage}%">
                    <div class="mood-bar-value">${count}</div>
                </div>
                <div class="mood-label">${range}</div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = barsHTML;
    
    // 添加动画效果
    setTimeout(() => {
        const bars = container.querySelectorAll('.duration-bar');
        bars.forEach(bar => {
            const currentHeight = bar.style.height;
            bar.style.height = '0%';
            setTimeout(() => {
                bar.style.height = currentHeight;
            }, 150);
        });
    }, 150);
}

// 更新时长详情统计
function updateDurationDetails(stats) {
    const container = document.getElementById('duration-details');
    if (!container) return;
    
    container.innerHTML = `
        <div class="duration-details-grid">
            <div class="duration-detail-item">
                <div class="detail-number">${stats.recordsWithDuration}</div>
                <div class="detail-label">有时长记录</div>
            </div>
            <div class="duration-detail-item">
                <div class="detail-number">${stats.durationPercentage}%</div>
                <div class="detail-label">时长记录率</div>
            </div>
            <div class="duration-detail-item">
                <div class="detail-number">${stats.longestRecord ? stats.longestRecord.duration + '分钟' : '-'}</div>
                <div class="detail-label">最长聆听</div>
            </div>
            <div class="duration-detail-item">
                <div class="detail-number">${stats.shortestRecord ? stats.shortestRecord.duration + '分钟' : '-'}</div>
                <div class="detail-label">最短聆听</div>
            </div>
        </div>
    `;
}
// 应用初始化
function initApp() {
    const validPages = ['home', 'history', 'stats', 'explore', 'composers', 'works', 'settings', 'achievements', 'levels', 'timeline','galaxy','deep-stats','learning'];
    loadHistory();
    initAchievements();
    initSidebarAndPages();
    initMuseum();
    setupEventListeners(); // 原有的表单事件监听器
    setupSmartFill(); // 新增：设置智能填充
    updateDataLists(); // 新增：更新数据列表
    setupDeepStatsEvents();
    updateEverything();
    renderLevelsPage();
    // 检查URL hash
    const hash = window.location.hash.replace('#', '');
    if (hash && validPages.includes(hash)) {
        navigateToPage(hash);
    }else{
        navigateToPage("home");
    }
    // 每次应用启动时检查成就
    checkAchievements();
    updateLevelDisplays();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initApp);

// 设置事件监听器
function setupEventListeners() {
    // 点击模态框外部关闭
    document.addEventListener('click', function(event) {
        // 作曲家选择模态框
        const composerModal = document.getElementById('composer-selection-modal');
        if (composerModal.classList.contains('show')) {
            const modalContent = composerModal.querySelector('.selection-modal-content');
            if (!modalContent.contains(event.target) && !event.target.closest('.dropdown-btn')) {
                closeSelectionModal('composer');
            }
        }
        
        // 作品选择模态框
        const pieceModal = document.getElementById('piece-selection-modal');
        if (pieceModal.classList.contains('show')) {
            const modalContent = pieceModal.querySelector('.selection-modal-content');
            if (!modalContent.contains(event.target) && !event.target.closest('.dropdown-btn')) {
                closeSelectionModal('piece');
            }
        }
        
        // 版本选择模态框
        const versionModal = document.getElementById('version-selection-modal');
        if (versionModal.classList.contains('show')) {
            const modalContent = versionModal.querySelector('.selection-modal-content');
            if (!modalContent.contains(event.target) && !event.target.closest('.dropdown-btn')) {
                closeSelectionModal('version');
            }
        }
    });
    // 情绪按钮
    document.querySelectorAll('.mood').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.mood').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            selectedMood = this.dataset.mood;
        });
    });
    // 评分按钮
    document.querySelectorAll('.score').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.score').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            selectedScore = this.dataset.score;
        });
    });
    
    // 作品类型按钮
    document.querySelectorAll('.genre').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.genre').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            selectedGenre = this.dataset.genre;
        });
    });

    // 作品时代按钮
    document.querySelectorAll('.era').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.era').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            selectedEra = this.dataset.era;
        });
    });
    
    // 保存/更新按钮
    document.getElementById('save-btn').addEventListener('click', saveOrUpdateListening);
    
    // 监听回车键
    document.getElementById('piece').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') saveOrUpdateListening();
    });
    
    // 删除相关
    //document.getElementById('cancel-delete').addEventListener('click', closeModal);
    //document.getElementById('confirm-delete').addEventListener('click', confirmDelete);
    
    // 筛选器点击事件（事件委托）
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('filter-btn') && !e.target.classList.contains('clear-filters')) {
            const filterType = e.target.dataset.type;
            const filterValue = e.target.dataset.filter;
            
            if (filterType && filterValue) {
                // 移除同类型筛选器的激活状态
                document.querySelectorAll(`[data-type="${filterType}"]`).forEach(btn => {
                    btn.classList.remove('active');
                });
                
                // 激活当前按钮
                e.target.classList.add('active');
                
                // 更新筛选器
                currentFilters[filterType] = filterValue;
                
                // 重新渲染历史记录
                renderHistory();
            }
        }
    });
}

// 设置示例点击处理
function setupExampleClickHandlers() {
    document.querySelectorAll('.version-examples span').forEach(span => {
        span.addEventListener('click', function() {
            document.getElementById('version').value = this.textContent;
        });
    });
}

// 加载历史记录
function loadHistory() {
    const saved = localStorage.getItem('classicalHistory');
    if (saved) {
        try {
            listeningHistory = JSON.parse(saved);
            // 为旧数据添加默认类型
            listeningHistory = listeningHistory.map(record => ({
                ...record,
                genre: record.genre || '其他',
                version: record.version || ''
            }));
        } catch (e) {
            listeningHistory = [];
            console.error('解析历史记录失败:', e);
        }
    }
    updateEverything();
}
function updateEverything() {

    updateSidebarStats();
    updateTodayRecords();
    updateDateDisplay();
    updateDurationStats();
    updateAchievementDisplays();
    updateLevelDisplays();
    updateSidebarAchievementBadge();
    updateNavigation();
    checkAchievements();
    updateDataLists(); // 新增：更新数据列表

    // 更新当前页面内容
    switch(currentPage) {
        case 'history':
            renderHistoryPage();
            break;
        case 'stats':
            updateStatistics();
            break;
        case 'composers':
            renderComposersPage();
            break;
        case 'works':
            renderWorksPage();
            break;
        case 'explore':
            renderExplorePage();
            break;
        case 'achievements':
            renderAchievementsPage();
            break;
        case 'levels':
            renderLevelsPage();
            break;
        case 'deep-stats':
            renderDeepStatsPage();
            break;
        case 'galaxy':
            renderGalaxyPage();
            break;
        case 'learning':
            renderLearningPage();
            break;
        case 'museum':
            renderMuseumPage();
            break;
    
    }
}

// 添加深度统计页面的事件监听
function setupDeepStatsEvents() {
    // 时间范围选择
    const timeRangeSelect = document.getElementById('deep-time-range');
    if (timeRangeSelect) {
        timeRangeSelect.addEventListener('change', function() {
            renderDurationTrendChart();
        });
    }
    
    // 视图切换按钮
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('view-btn')) {
            // 移除所有激活状态
            e.target.parentElement.querySelectorAll('.view-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            // 激活当前按钮
            e.target.classList.add('active');
            
            // 更新图表类型
            const viewType = e.target.dataset.view;
            updateChartView(viewType);
        }
        
        if (e.target.classList.contains('agg-btn')) {
            // 移除所有激活状态
            e.target.parentElement.querySelectorAll('.agg-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            // 激活当前按钮
            e.target.classList.add('active');
            
            // 重新渲染趋势图
            renderDurationTrendChart();
        }
    });
}

// 更新图表视图类型
function updateChartView(viewType) {
    if (!window.durationTrendChart) return;
    
    // 更新图表类型
    window.durationTrendChart.config.type = viewType;
    
    // 更新数据集配置
    const dataset = window.durationTrendChart.data.datasets[0];
    
    switch(viewType) {
        case 'line':
            dataset.fill = true;
            dataset.tension = 0.4;
            dataset.pointRadius = 4;
            break;
        case 'bar':
            dataset.fill = false;
            dataset.tension = 0;
            dataset.pointRadius = 0;
            break;
        case 'area':
            dataset.fill = true;
            dataset.tension = 0;
            dataset.pointRadius = 0;
            break;
    }
    
    // 重新渲染图表
    window.durationTrendChart.update();
}
// 渲染等级页面
function renderLevelsPage() {
    updateLevelsPage();
}

function updateStatistics(){
    
    updateStats();
    renderCharts();
    updateDurationStats();

}
// 保存或更新记录
function saveOrUpdateListening() {
    const composer = document.getElementById('composer').value.trim();
    const piece = document.getElementById('piece').value.trim();
    const versionInput = document.getElementById('version').value.trim();

    const noteInput = document.getElementById('note').value.trim();
    const durationInput = parseInt(document.getElementById('duration').value) || 0;
    const saveBtn = document.getElementById('save-btn');
    
    
    if (!composer || !piece) {
        alert('请填写作曲家和作品名称');
        return;
    }
    
    if (!selectedMood) {
        alert('请选择聆听感受');
        return;
    }
    if (!selectedScore) {
        alert('请选择聆听评分');
        return;
    }
    if (!selectedEra) {
        alert('请选择作品时代');
        return;
    }
    
    if (!selectedGenre) {
        alert('请选择作品类型');
        return;
    }
    if (!durationInput) {
        alert('请输入时长');
        return;
    }
    
    const now = new Date();
    const formattedDate = now.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    if (editingId) {
        // 更新现有记录
        const index = listeningHistory.findIndex(record => record.id === editingId);
        if (index !== -1) {
            listeningHistory[index] = {
                ...listeningHistory[index],
                composer,
                piece,
                mood: selectedMood,
                genre: selectedGenre,
                version: versionInput,
                duration: durationInput,
                date: now.toISOString(),
                updatedAt: formattedDate,
                note: noteInput,
                era:selectedEra,
                score:selectedScore
            };
            
            saveToLocalStorage();
            updateEverything();
            resetForm();
            
            saveBtn.textContent = '✓ 已更新！';
            saveBtn.style.background = 'linear-gradient(135deg, #2196F3, #1976D2)';
            
            setTimeout(() => {
                saveBtn.textContent = '记下这次聆听';
                saveBtn.style.background = 'linear-gradient(135deg, #6c63ff, #4a40e4)';
                saveBtn.classList.remove('editing');
            }, 1500);
        }
    } else {
        // 创建新记录
        const newRecord = {
            id: Date.now(),
            composer,
            piece,
            mood: selectedMood,
            genre: selectedGenre,
            version: versionInput,
            duration: durationInput,
            date: now.toISOString(),
            createdAt: formattedDate,
            updatedAt: formattedDate,
            note: noteInput,
            era:selectedEra,
            score:selectedScore
        };
        
        listeningHistory.unshift(newRecord);
        saveToLocalStorage();
        updateEverything();
        resetForm();
        
        saveBtn.textContent = '✓ 已保存！';
        saveBtn.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
        
        setTimeout(() => {
            saveBtn.textContent = '记下这次聆听';
            saveBtn.style.background = 'linear-gradient(135deg, #6c63ff, #4a40e4)';
        }, 1500);
        
    }

    // 检查成就
    const unlockedAchievements = checkAchievements();
}

// 保存到本地存储
function saveToLocalStorage() {
    localStorage.setItem('classicalHistory', JSON.stringify(listeningHistory));
}

// 渲染历史记录
function renderHistory() {
    const container = document.getElementById('history-list');
    
    if (listeningHistory.length === 0) {
        container.innerHTML = `
            <div class="empty-history">
                <p>还没有任何记录</p>
                <p style="margin-top:10px;font-size:0.9em">开始记录你的第一次聆听吧！</p>
            </div>
        `;
        return;
    }
    
    // 应用筛选器
    let filteredHistory = listeningHistory;
    
    if (currentFilters.genre !== 'all') {
        filteredHistory = filteredHistory.filter(record => record.genre === currentFilters.genre);
    }
    
    if (currentFilters.composer !== 'all') {
        filteredHistory = filteredHistory.filter(record => record.composer === currentFilters.composer);
    }
    
    if (currentFilters.mood !== 'all') {
        filteredHistory = filteredHistory.filter(record => record.mood === currentFilters.mood);
    }
    
    if (filteredHistory.length === 0) {
        container.innerHTML = `
            <div class="empty-history">
                <p>没有找到匹配的记录</p>
                <button class="filter-btn" onclick="clearFilters()" style="margin-top:15px">清除筛选</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredHistory.map(record => `
        <div class="listen-item" data-id="${record.id}">
            <div class="listen-date">
                ${record.createdAt}
                ${record.createdAt !== record.updatedAt ? '<span style="color:#666;margin-left:8px">(已编辑)</span>' : ''}
            </div>
            <div class="listen-content">
                <div>
                    
    <div class="composer clickable" onclick="showComposerDetail('${escapeHtml(record.composer)}')">
        ${record.composer}
    </div>
                     <div class="piece clickable" onclick="showPieceDetail('${escapeHtml(record.composer)}', '${escapeHtml(record.piece)}')">
        ${record.piece}
    </div>
                </div>
                <div class="mood-tag">${record.mood}</div>
            </div>
            <div class="listen-meta">
                <div class="meta-tag">
                    ${getGenreIcon(record.genre)} ${record.genre}
                </div>
                ${record.version ? `
                    <div class="meta-tag version-tag">
                        📀 ${record.version}
                    </div>
                ` : ''}
            </div>
            <div class="listen-actions">
                <button class="action-btn edit-btn" onclick="editRecord(${record.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="openDeleteModal(${record.id})">删除</button>
            </div>
        </div>
    `).join('');

}

// 获取作品类型图标
function getGenreIcon(genreName) {
    const genre = GENRES.find(g => g.name === genreName);
    return genre ? genre.icon : '🎵';
}

// 编辑记录
function editRecord(id) {
    const record = listeningHistory.find(r => r.id === id);
    if (!record) return;
    
    // 填充表单
    document.getElementById('composer').value = record.composer;
    document.getElementById('piece').value = record.piece;
    document.getElementById('version').value = record.version || '';
    
    // 设置情绪按钮
    document.querySelectorAll('.mood').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mood === record.mood) {
            btn.classList.add('active');
        }
    });
    
    // 设置作品类型按钮
    document.querySelectorAll('.genre').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.genre === record.genre) {
            btn.classList.add('active');
        }
    });
    
    selectedMood = record.mood;
    selectedGenre = record.genre;
    selectedEra = record.era;
    selectedScore=record.score;
    editingId = id;
    
    // 更新保存按钮
    const saveBtn = document.getElementById('save-btn');
    saveBtn.textContent = '更新记录';
    saveBtn.classList.add('editing');
    
    document.querySelector('.record-card').scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
    });
}

// 删除相关函数
function openDeleteModal(id) {
    recordToDelete = id;
    const modal = document.getElementById('delete-modal');
    const record = listeningHistory.find(r => r.id === id);
    
    if (record) {
        document.getElementById('delete-message').textContent = 
            `确定要删除 "${record.composer} - ${record.piece}" 这条记录吗？`;
    }
    
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('delete-modal').style.display = 'none';
    recordToDelete = null;
}

function confirmDelete() {
    if (!recordToDelete) return;
    
    listeningHistory = listeningHistory.filter(record => record.id !== recordToDelete);
    saveToLocalStorage();
    updateEverything();
    closeModal();
    showMessage('记录已删除', 'success');
}

// 重置表单
function resetForm() {
    document.getElementById('composer').value = '';
    document.getElementById('piece').value = '';
    document.getElementById('version').value = '';
    
    document.querySelectorAll('.mood').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.genre').forEach(btn => btn.classList.remove('active'));
    
    selectedMood = '';
    selectedGenre = '';
    selectedEra="";
    selectedScore='';
    editingId = null;
    
    const saveBtn = document.getElementById('save-btn');
    saveBtn.textContent = '记下这次聆听';
    saveBtn.classList.remove('editing');
    saveBtn.style.background = 'linear-gradient(135deg, #6c63ff, #4a40e4)';
}

// 更新统计信息
function updateStats() {
    const statsElement = document.getElementById('stats');
    
    if (listeningHistory.length === 0) {
        statsElement.innerHTML = '';
        document.getElementById('total-listens').textContent = '0';
        document.getElementById('total-composers').textContent = '0';
        document.getElementById('active-days').textContent = '0';
        document.getElementById('top-mood').textContent = '-';
        return;
    }
    
    const total = listeningHistory.length;
    const composers = new Set(listeningHistory.map(r => r.composer)).size;
    
    const daysSet = new Set();
    listeningHistory.forEach(record => {
        const date = new Date(record.date);
        const dayKey = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
        daysSet.add(dayKey);
    });
    const activeDays = daysSet.size;
    
    const moodCounts = {};
    listeningHistory.forEach(record => {
        moodCounts[record.mood] = (moodCounts[record.mood] || 0) + 1;
    });
    
    let topMood = '-';
    let maxCount = 0;
    Object.keys(moodCounts).forEach(mood => {
        if (moodCounts[mood] > maxCount) {
            maxCount = moodCounts[mood];
            topMood = mood;
        }
    });
    
    document.getElementById('total-listens').textContent = total;
    document.getElementById('total-composers').textContent = composers;
    document.getElementById('active-days').textContent = activeDays;
    document.getElementById('top-mood').textContent = topMood;
    
    statsElement.innerHTML = `
        <span class="stats-item">${total} 次聆听</span>
        <span class="stats-item">${composers} 位作曲家</span>
    `;

}

// 渲染所有图表
function renderCharts() {
    renderMoodChart(calculateMoodStats());
    renderComposerChart(calculateComposerStats());
    renderGenreChart(calculateGenreStats());
    renderVersionStats(calculateVersionStats());
}

// 计算情绪统计
function calculateMoodStats() {
    const moodCounts = {};
    listeningHistory.forEach(record => {
        moodCounts[record.mood] = (moodCounts[record.mood] || 0) + 1;
    });
    return moodCounts;
}

// 计算作曲家统计
function calculateComposerStats() {
    const composerCounts = {};
    listeningHistory.forEach(record => {
        composerCounts[record.composer] = (composerCounts[record.composer] || 0) + 1;
    });
    
    const composerArray = Object.keys(composerCounts).map(composer => ({
        name: composer,
        count: composerCounts[composer]
    }));
    
    composerArray.sort((a, b) => b.count - a.count);
    return composerArray.slice(0, 10);
}

// 计算作品类型统计
function calculateGenreStats() {
    const genreCounts = {};
    listeningHistory.forEach(record => {
        genreCounts[record.genre] = (genreCounts[record.genre] || 0) + 1;
    });
    
    const genreArray = Object.keys(genreCounts).map(genre => ({
        name: genre,
        count: genreCounts[genre],
        icon: getGenreIcon(genre)
    }));
    
    genreArray.sort((a, b) => b.count - a.count);
    return genreArray;
}

// 计算版本统计
function calculateVersionStats() {
    // 统计有版本信息的记录数量
    const recordsWithVersion = listeningHistory.filter(record => record.version && record.version.trim() !== '');
    const uniqueVersions = new Set(listeningHistory.map(r => r.version).filter(v => v && v.trim() !== ''));
    
    // 统计同一作品的不同版本
    const pieceVersions = {};
    listeningHistory.forEach(record => {
        if (record.version && record.version.trim() !== '') {
            const key = `${record.composer} - ${record.piece}`;
            if (!pieceVersions[key]) pieceVersions[key] = new Set();
            pieceVersions[key].add(record.version);
        }
    });
    
    // 找出有最多版本的作品
    let maxVersions = 0;
    let mostVersatilePiece = '';
    Object.keys(pieceVersions).forEach(key => {
        if (pieceVersions[key].size > maxVersions) {
            maxVersions = pieceVersions[key].size;
            mostVersatilePiece = key;
        }
    });
    
    return {
        totalWithVersion: recordsWithVersion.length,
        uniqueVersions: uniqueVersions.size,
        mostVersatilePiece: mostVersatilePiece,
        maxVersions: maxVersions
    };
}

// 渲染情绪图表
function renderMoodChart(moodCounts) {
    const container = document.getElementById('mood-chart');
    
    if (Object.keys(moodCounts).length === 0) {
        container.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">📊</div>
                <div>记录几次聆听后，情绪分布图将在这里显示</div>
            </div>
        `;
        return;
    }
    const allMoods = ['平静', '激昂', '忧伤', '欢快','愤怒','新奇','感动','放松'];
    const maxCount = Math.max(...Object.values(moodCounts));
    
    const barsHTML = allMoods.map(mood => {
        const count = moodCounts[mood] || 0;
        const percentage = maxCount > 0 ? (count / maxCount) * 90 : 0;
        
        return `
            <div class="mood-bar-container">
                <div class="mood-bar" style="height: ${percentage}%">
                    <div class="mood-bar-value">${count}</div>
                </div>
                <div class="mood-label">${mood}</div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = barsHTML;
    
    setTimeout(() => {
        const bars = container.querySelectorAll('.mood-bar');
        bars.forEach(bar => {
            const currentHeight = bar.style.height;
            bar.style.height = '0%';
            setTimeout(() => {
                bar.style.height = currentHeight;
            }, 100);
        });
    }, 100);
}

// 渲染作曲家图表
function renderComposerChart(composerStats) {
    const container = document.getElementById('composer-chart');
    
    if (composerStats.length === 0) {
        container.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">🎵</div>
                <div>记录几位作曲家后，排行榜将在这里显示</div>
            </div>
        `;
        return;
    }
    
    const maxCount = composerStats[0].count;
    
    const chartHTML = composerStats.map((composer, index) => {
        const percentage = (composer.count / maxCount) * 100;
        
        return `
            <div class="composer-item">
                <div class="composer-rank">${index + 1}</div>
                <div class="composer-info">
                    <div class="composer-name">${composer.name}</div>
                    <div class="composer-count">${composer.count} 次聆听</div>
                    <div class="composer-bar">
                        <div class="composer-bar-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
                <div class="composer-number">${composer.count}</div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = chartHTML;
    
    setTimeout(() => {
        const fills = container.querySelectorAll('.composer-bar-fill');
        fills.forEach(fill => {
            const currentWidth = fill.style.width;
            fill.style.width = '0%';
            setTimeout(() => {
                fill.style.width = currentWidth;
            }, 200);
        });
    }, 200);
}

// 渲染作品类型图表
function renderGenreChart(genreStats) {
    const container = document.getElementById('genre-chart');
    
    if (genreStats.length === 0) {
        container.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">🎶</div>
                <div>记录几种作品类型后，分布图将在这里显示</div>
            </div>
        `;
        return;
    }
    
    const maxCount = Math.max(...genreStats.map(g => g.count));
    
    const chartHTML = genreStats.map(genre => {
        const percentage = maxCount > 0 ? (genre.count / maxCount) * 100 : 0;
        
        return `
            <div class="genre-item">
                <div class="genre-icon">${genre.icon}</div>
                <div class="genre-name">${genre.name}</div>
                <div class="genre-bar">
                    <div class="genre-bar-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="genre-count">${genre.count}</div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = chartHTML;
    
    setTimeout(() => {
        const fills = container.querySelectorAll('.genre-bar-fill');
        fills.forEach(fill => {
            const currentWidth = fill.style.width;
            fill.style.width = '0%';
            setTimeout(() => {
                fill.style.width = currentWidth;
            }, 300);
        });
    }, 300);
}

// 渲染版本统计
function renderVersionStats(versionStats) {
    const container = document.getElementById('version-stats');
    
    if (listeningHistory.length === 0) {
        container.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">📀</div>
                <div>记录版本信息后，统计将在这里显示</div>
            </div>
        `;
        return;
    }
    
    const totalRecords = listeningHistory.length;
    const percentageWithVersion = totalRecords > 0 
        ? Math.round((versionStats.totalWithVersion / totalRecords) * 100) 
        : 0;
    
    container.innerHTML = `
        <div class="version-stat-card">
            <div class="version-stat-number">${versionStats.totalWithVersion}</div>
            <div class="version-stat-label">有版本记录的聆听</div>
        </div>
        <div class="version-stat-card">
            <div class="version-stat-number">${versionStats.uniqueVersions}</div>
            <div class="version-stat-label">不同版本数量</div>
        </div>
        <div class="version-stat-card">
            <div class="version-stat-number">${percentageWithVersion}%</div>
            <div class="version-stat-label">版本记录率</div>
        </div>
        <div class="version-stat-card">
            <div class="version-stat-number">${versionStats.maxVersions}</div>
            <div class="version-stat-label">${versionStats.mostVersatilePiece || '无'}的最多版本</div>
        </div>
    `;
}

// 渲染筛选器
function renderFilters() {
    // 作品类型筛选器
    const genreFiltersContainer = document.getElementById('genre-filters');
    const genreCounts = calculateGenreStats();
    const genreFilterHTML = genreCounts.map(genre => `
        <button class="filter-btn" data-filter="${genre.name}" data-type="genre">
            ${genre.icon} ${genre.name} (${genre.count})
        </button>
    `).join('');
    
    genreFiltersContainer.innerHTML = `
        <button class="filter-btn ${currentFilters.genre === 'all' ? 'active' : ''}" 
                data-filter="all" data-type="genre">全部类型</button>
        ${genreFilterHTML}
    `;
    
    // 作曲家筛选器
    const composerFiltersContainer = document.getElementById('composer-filters');
    const composerStats = calculateComposerStats();
    const composerFilterHTML = composerStats.slice(0, 5).map(composer => `
        <button class="filter-btn" data-filter="${composer.name}" data-type="composer">
            ${composer.name} (${composer.count})
        </button>
    `).join('');
    
    composerFiltersContainer.innerHTML = `
        <button class="filter-btn ${currentFilters.composer === 'all' ? 'active' : ''}" 
                data-filter="all" data-type="composer">全部作曲家</button>
        ${composerFilterHTML}
    `;
    
    // 情绪筛选器
    const moodFiltersContainer = document.getElementById('mood-filters');
    const moodStats = calculateMoodStats();
    const moodFilterHTML = Object.keys(moodStats).map(mood => `
        <button class="filter-btn" data-filter="${mood}" data-type="mood">
            ${mood} (${moodStats[mood]})
        </button>
    `).join('');
    
    moodFiltersContainer.innerHTML = `
        <button class="filter-btn ${currentFilters.mood === 'all' ? 'active' : ''}" 
                data-filter="all" data-type="mood">全部情绪</button>
        ${moodFilterHTML}
    `;
}

// 清除所有筛选器
function clearFilters() {
    currentFilters = {
        genre: 'all',
        composer: 'all',
        mood: 'all'
    };
    
    // 重置筛选按钮状态
    document.querySelectorAll('.filter-btn').forEach(btn => {
        if (btn.dataset.filter === 'all') {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderHistory();
}

// 显示消息
function showMessage(text, type = 'info') {
    const message = document.createElement('div');
    message.textContent = text;
    message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 24px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1001;
        animation: slideIn 0.3s ease;
    `;
    
    if (type === 'success') {
        message.style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
    } else if (type === 'error') {
        message.style.background = 'linear-gradient(135deg, #f44336, #d32f2f)';
    } else {
        message.style.background = 'linear-gradient(135deg, #2196F3, #1976D2)';
    }
    
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(message);
        }, 300);
    }, 3000);
}
// ====== 作曲家详情页面功能 ======

// 显示作曲家详情页面
function showComposerDetail(composerName) {
    // 隐藏主页面
    document.querySelector('.app').style.display = 'none';
    
    // 显示详情页面
    const detailPage = document.getElementById('composer-detail');
    detailPage.classList.add('active');
    
    // 加载作曲家数据
    loadComposerData(composerName);
    // 更新浏览器历史记录（可选，为了支持返回按钮）
    history.pushState({ page: 'composer-detail', composer: composerName }, '', `#composer/${encodeURIComponent(composerName)}`);
}

// 加载作曲家数据
function loadComposerData(composerName) {
    // 筛选该作曲家的所有记录
    const composerRecords = listeningHistory.filter(record => record.composer === composerName);
    
    if (composerRecords.length === 0) {
        return;
    }
    
    // 更新标题
    document.getElementById('detail-composer-name').textContent = composerName;
    
    // 更新基本信息
    updateComposerBasicInfo(composerName, composerRecords);
    
    // 更新图表
    updateComposerCharts(composerName, composerRecords);
    
    // 更新作品列表
    updateComposerWorksList(composerName, composerRecords);
}

// 更新作曲家基本信息
function updateComposerBasicInfo(composerName, records) {
    const basicInfoElement = document.getElementById('composer-basic-info');
    
    // 计算统计信息
    const totalListens = records.length;
    const uniquePieces = new Set(records.map(record => record.piece)).size;
    const firstListen = records[records.length - 1]; // 最早的记录在最后
    const lastListen = records[0]; // 最新的记录在最前
    
    // 计算聆听跨度（天数）
    const firstDate = new Date(firstListen.date);
    const lastDate = new Date(lastListen.date);
    const daysSpan = Math.round((lastDate - firstDate) / (1000 * 60 * 60 * 24)) + 1;
    
    // 计算最常聆听的作品
    const pieceCounts = {};
    records.forEach(record => {
        pieceCounts[record.piece] = (pieceCounts[record.piece] || 0) + 1;
    });
    
    let topPiece = '';
    let maxCount = 0;
    Object.keys(pieceCounts).forEach(piece => {
        if (pieceCounts[piece] > maxCount) {
            maxCount = pieceCounts[piece];
            topPiece = piece;
        }
    });
    
    // 生成HTML
    basicInfoElement.innerHTML = `
        <div class="composer-stat">
            <div class="composer-stat-number">${totalListens}</div>
            <div class="composer-stat-label">总聆听次数</div>
        </div>
        <div class="composer-stat">
            <div class="composer-stat-number">${uniquePieces}</div>
            <div class="composer-stat-label">不同作品数</div>
        </div>
        <div class="composer-stat">
            <div class="composer-stat-number">${daysSpan}</div>
            <div class="composer-stat-label">聆听跨度(天)</div>
        </div>
        <div class="composer-stat">
            <div class="composer-stat-number">${topPiece}</div>
            <div class="composer-stat-label">最常聆听的作品</div>
        </div>
    `;
}

// 更新作曲家图表
function updateComposerCharts(composerName, records) {
    // 作品类型分布
    updateComposerGenreChart(records);
    
    // 情绪分布
    updateComposerMoodChart(records);
    
    // 版本统计
    updateComposerVersionStats(records);
    
    // 时间线
    updateComposerTimeline(records);
}

// 更新作曲家作品类型分布图
function updateComposerGenreChart(records) {
    const container = document.getElementById('composer-genre-chart');
    
    if (records.length === 0) {
        container.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">🎵</div>
                <div>暂无数据</div>
            </div>
        `;
        return;
    }
    
    // 统计作品类型
    const genreCounts = {};
    records.forEach(record => {
        genreCounts[record.genre] = (genreCounts[record.genre] || 0) + 1;
    });
    
    const genreArray = Object.keys(genreCounts).map(genre => ({
        name: genre,
        count: genreCounts[genre],
        icon: getGenreIcon(genre)
    }));
    
    // 按数量排序
    genreArray.sort((a, b) => b.count - a.count);
    
    // 计算颜色
    const colors = ['#6c63ff', '#8a84ff', '#a89eff', '#c8c4ff', '#e8e7ff'];
    
    // 生成环形图
    let totalAngle = 0;
    const svgCircles = genreArray.map((genre, index) => {
        const percentage = (genre.count / records.length) * 100;
        const angle = (genre.count / records.length) * 360;
        
        // 创建环形图段
        const circleHTML = `
            <div class="genre-donut" style="
                background: conic-gradient(
                    ${colors[index % colors.length]} ${totalAngle}deg,
                    transparent ${totalAngle}deg ${totalAngle + angle}deg
                );
            ">
                <div class="genre-donut-inner">
                    <div class="genre-donut-text">
                        <span class="genre-donut-number">${genre.count}</span>
                        <span class="genre-donut-label">${Math.round(percentage)}%</span>
                    </div>
                </div>
            </div>
        `;
        
        totalAngle += angle;
        return circleHTML;
    });
    
    // 生成图例
    const legendHTML = genreArray.map((genre, index) => `
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <div style="width: 12px; height: 12px; background: ${colors[index % colors.length]}; border-radius: 2px;"></div>
            <span style="color: #ccc; font-size: 0.9rem;">${genre.icon} ${genre.name}</span>
        </div>
    `).join('');
    
    container.innerHTML = svgCircles.join('') + `
        <div style="flex: 1; padding-left: 20px;">
            ${legendHTML}
        </div>
    `;
}

// 更新作曲家情绪分布图
function updateComposerMoodChart(records) {
    const container = document.getElementById('composer-mood-chart');
    
    if (records.length === 0) {
        container.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">😌</div>
                <div>暂无数据</div>
            </div>
        `;
        return;
    }
    
    // 统计情绪
    const moodCounts = {};
    records.forEach(record => {
        moodCounts[record.mood] = (moodCounts[record.mood] || 0) + 1;
    });
    
    const allMoods = ['平静', '激昂', '忧伤', '欢快'];
    const maxCount = Math.max(...Object.values(moodCounts));
    
    const barsHTML = allMoods.map(mood => {
        const count = moodCounts[mood] || 0;
        const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
        
        return `
            <div class="composer-mood-bar">
                <div class="mood-bar-sm" style="height: ${percentage}%">
                    <div class="mood-bar-sm-value">${count}</div>
                </div>
                <div class="mood-bar-sm-label">${mood}</div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = barsHTML;
    
    // 添加动画
    setTimeout(() => {
        const bars = container.querySelectorAll('.mood-bar-sm');
        bars.forEach(bar => {
            const currentHeight = bar.style.height;
            bar.style.height = '0%';
            setTimeout(() => {
                bar.style.height = currentHeight;
            }, 100);
        });
    }, 100);
}

// 更新作曲家版本统计
function updateComposerVersionStats(records) {
    const container = document.getElementById('composer-version-stats');
    
    // 统计版本信息
    const recordsWithVersion = records.filter(record => record.version && record.version.trim() !== '');
    const uniqueVersions = new Set(records.map(r => r.version).filter(v => v && v.trim() !== ''));
    
    // 统计同一作品的不同版本
    const pieceVersions = {};
    records.forEach(record => {
        if (record.version && record.version.trim() !== '') {
            const key = record.piece;
            if (!pieceVersions[key]) pieceVersions[key] = new Set();
            pieceVersions[key].add(record.version);
        }
    });
    
    // 找出有最多版本的作品
    let maxVersions = 0;
    Object.keys(pieceVersions).forEach(key => {
        if (pieceVersions[key].size > maxVersions) {
            maxVersions = pieceVersions[key].size;
        }
    });
    
    container.innerHTML = `
        <div class="composer-version-stat">
            <div class="composer-version-number">${recordsWithVersion.length}</div>
            <div class="composer-version-label">有版本记录</div>
        </div>
        <div class="composer-version-stat">
            <div class="composer-version-number">${uniqueVersions.size}</div>
            <div class="composer-version-label">不同版本</div>
        </div>
        <div class="composer-version-stat">
            <div class="composer-version-number">${records.length > 0 ? Math.round((recordsWithVersion.length / records.length) * 100) : 0}%</div>
            <div class="composer-version-label">版本记录率</div>
        </div>
        <div class="composer-version-stat">
            <div class="composer-version-number">${maxVersions}</div>
            <div class="composer-version-label">作品最多版本数</div>
        </div>
    `;
}

// 更新作曲家时间线
function updateComposerTimeline(records) {
    const container = document.getElementById('composer-timeline');
    
    if (records.length === 0) {
        container.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">📅</div>
                <div>暂无数据</div>
            </div>
        `;
        return;
    }
    
    // 按日期排序（最新的在前面）
    const sortedRecords = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // 只显示最近的10条记录
    const recentRecords = sortedRecords.slice(0, 10);
    
    const timelineHTML = recentRecords.map(record => {
        const date = new Date(record.date);
        const formattedDate = date.toLocaleDateString('zh-CN', {
            month: '2-digit',
            day: '2-digit'
        });
        
        return `
            <div class="timeline-item">
                <div class="timeline-date">${formattedDate}</div>
                <div class="timeline-piece">${record.piece}</div>
                <div class="timeline-mood">${record.mood}</div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = timelineHTML;
}

// 更新作曲家作品列表
function updateComposerWorksList(composerName, records) {
    const container = document.getElementById('composer-works-list');
    const countElement = document.getElementById('works-count');
    
    if (records.length === 0) {
        container.innerHTML = `
            <div class="empty-works">
                <div class="empty-works-icon">🎵</div>
                <div>暂无作品记录</div>
            </div>
        `;
        countElement.textContent = '0 部作品';
        return;
    }
    
    // 按作品分组
    const worksMap = {};
    records.forEach(record => {
        const key = record.piece;
        if (!worksMap[key]) {
            worksMap[key] = {
                name: record.piece,
                genre: record.genre,
                records: [],
                firstDate: new Date(record.date),
                lastDate: new Date(record.date)
            };
        }
        
        worksMap[key].records.push(record);
        
        const recordDate = new Date(record.date);
        if (recordDate < worksMap[key].firstDate) {
            worksMap[key].firstDate = recordDate;
        }
        if (recordDate > worksMap[key].lastDate) {
            worksMap[key].lastDate = recordDate;
        }
    });
    
    // 转换为数组并按聆听次数排序
    const worksArray = Object.values(worksMap).map(work => ({
        ...work,
        times: work.records.length,
        moods: [...new Set(work.records.map(r => r.mood))],
        versions: [...new Set(work.records.map(r => r.version).filter(v => v && v.trim() !== ''))],
        // 计算最常出现的情绪
        topMood: (() => {
            const moodCounts = {};
            work.records.forEach(record => {
                moodCounts[record.mood] = (moodCounts[record.mood] || 0) + 1;
            });
            let topMood = '';
            let maxCount = 0;
            Object.keys(moodCounts).forEach(mood => {
                if (moodCounts[mood] > maxCount) {
                    maxCount = moodCounts[mood];
                    topMood = mood;
                }
            });
            return topMood;
        })()
    }));
    
    worksArray.sort((a, b) => b.times - a.times);
    
    // 更新作品数量
    countElement.textContent = `${worksArray.length} 部作品`;
    
    // 生成作品列表HTML
    const worksHTML = worksArray.map(work => {
        const firstDateStr = work.firstDate.toLocaleDateString('zh-CN');
        const lastDateStr = work.lastDate.toLocaleDateString('zh-CN');
        
        return `
            <div class="work-item">
                <div class="work-header">
                    <div class="work-title">
                        <div class="work-name clickable" onclick="showPieceDetail('${escapeHtml(composerName)}', '${escapeHtml(work.name)}')">${work.name}</div>
                        <div class="work-meta">
                            <div class="work-meta-tag">
                                ${getGenreIcon(work.genre)} ${work.genre}
                            </div>
                            <div class="work-mood-tag">
                                ${work.topMood}
                            </div>
                            ${work.versions.length > 0 ? `
                                <div class="work-meta-tag work-version-tag">
                                    📀 ${work.versions.length}个版本
                                </div>
                            ` : ''}
                        </div>
                    </div>
                    <div class="work-times">${work.times}次</div>
                </div>
                <div class="work-footer">
                    <div class="work-dates">
                        首次：${firstDateStr} | 最近：${lastDateStr}
                    </div>
                    <div class="work-actions">
                        <button class="work-action-btn work-edit-btn" onclick="editWorkRecord(${work.records[0].id})">
                            编辑
                        </button>
                        <button class="work-action-btn work-delete-btn" onclick="deleteWork('${escapeHtml(work.name)}')">
                            删除
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = worksHTML;
}

// 编辑作品记录（跳转到第一条记录进行编辑）
function editWorkRecord(recordId) {
    // 隐藏详情页面
    document.getElementById('composer-detail').classList.remove('active');
    
    // 显示主页面
    document.querySelector('.app').style.display = 'block';
    
    // 找到并编辑该记录
    const record = listeningHistory.find(r => r.id === recordId);
    if (record) {
        editRecord(recordId);
    }
}

// 删除作曲家的所有该作品记录
function deleteWork(workName) {
    if (confirm(`确定要删除所有 "${workName}" 的记录吗？这将会删除 ${listeningHistory.filter(r => r.piece === workName).length} 条记录。`)) {
        // 删除所有该作品的记录
        listeningHistory = listeningHistory.filter(record => record.piece !== workName);
        
        // 保存到本地存储
        saveToLocalStorage();
        
        // 重新加载当前作曲家的详情页面
        const currentComposer = document.getElementById('detail-composer-name').textContent;
        loadComposerData(currentComposer);
        
        // 更新主页面的统计
        updateEverything();
        
        showMessage(`已删除作品 "${workName}" 的所有记录`, 'success');
    }
}

// 返回主页面
function setupBackButton() {
    document.getElementById('back-btn').addEventListener('click', function() {
        // 隐藏详情页面
        document.getElementById('composer-detail').classList.remove('active');
        
        // 显示主页面
        document.querySelector('.app').style.display = 'block';
        
        // 更新浏览器历史记录
        history.pushState({ page: 'main' }, '', '#');
    });
}

// 处理浏览器返回按钮
window.addEventListener('popstate', function(event) {
    if (event.state && event.state.page === 'composer-detail') {
        showComposerDetail(event.state.composer);
    } else {
        document.getElementById('composer-detail').classList.remove('active');
        document.querySelector('.app').style.display = 'block';
    }
});

// ====== 作品详情页面功能 ======

// 显示作品详情页面
function showPieceDetail(composerName, pieceName) {
    // 如果是从作曲家详情页面跳转，隐藏作曲家详情页面
    document.getElementById('composer-detail').classList.remove('active');
    
    // 隐藏主页面
    document.querySelector('.app').style.display = 'none';
    
    // 显示作品详情页面
    const detailPage = document.getElementById('piece-detail');
    detailPage.classList.add('active');
    
    // 加载作品数据
    loadPieceData(composerName, pieceName);
    
    // 更新浏览器历史记录
    history.pushState({ 
        page: 'piece-detail', 
        composer: composerName, 
        piece: pieceName 
    }, '', `#piece/${encodeURIComponent(composerName)}/${encodeURIComponent(pieceName)}`);
}

// 加载作品数据
function loadPieceData(composerName, pieceName) {
    // 筛选该作品的所有记录
    const pieceRecords = listeningHistory.filter(record => 
        record.composer === composerName && record.piece === pieceName
    );
    
    if (pieceRecords.length === 0) {
        return;
    }
    
    // 更新标题
    document.getElementById('detail-piece-name').innerHTML = `
        ${pieceName} <small>by ${composerName}</small>
    `;
    
    // 更新基本信息
    updatePieceBasicInfo(composerName, pieceName, pieceRecords);
    
    // 更新版本比较
    updateVersionComparison(composerName, pieceName, pieceRecords);
    
    // 更新侧边栏统计
    updatePieceSidebarStats(composerName, pieceName, pieceRecords);
}

// 更新作品基本信息
function updatePieceBasicInfo(composerName, pieceName, records) {
    const basicInfoElement = document.getElementById('piece-basic-info');
    
    // 计算统计信息
    const totalListens = records.length;
    const uniqueVersions = new Set(records.map(record => record.version).filter(v => v && v.trim() !== '')).size;
    const firstListen = records[records.length - 1]; // 最早的记录在最后
    const lastListen = records[0]; // 最新的记录在最前
    
    // 计算聆听跨度（天数）
    const firstDate = new Date(firstListen.date);
    const lastDate = new Date(lastListen.date);
    const daysSpan = Math.round((lastDate - firstDate) / (1000 * 60 * 60 * 24)) + 1;
    
    // 计算最常出现的情绪
    const moodCounts = {};
    records.forEach(record => {
        moodCounts[record.mood] = (moodCounts[record.mood] || 0) + 1;
    });
    
    let topMood = '';
    let maxCount = 0;
    Object.keys(moodCounts).forEach(mood => {
        if (moodCounts[mood] > maxCount) {
            maxCount = moodCounts[mood];
            topMood = mood;
        }
    });
    
    // 作品类型
    const pieceGenre = records[0].genre;
    
    // 生成HTML
    basicInfoElement.innerHTML = `
        <div class="piece-stat">
            <div class="piece-stat-number">${totalListens}</div>
            <div class="piece-stat-label">总聆听次数</div>
        </div>
        <div class="piece-stat">
            <div class="piece-stat-number">${uniqueVersions}</div>
            <div class="piece-stat-label">不同版本</div>
        </div>
        <div class="piece-stat">
            <div class="piece-stat-number">${daysSpan}</div>
            <div class="piece-stat-label">聆听跨度(天)</div>
        </div>
        <div class="piece-stat">
            <div class="piece-stat-number">${topMood}</div>
            <div class="piece-stat-label">最常情绪</div>
        </div>
        <div class="piece-stat">
            <div class="piece-stat-number">${pieceGenre}</div>
            <div class="piece-stat-label">作品类型</div>
        </div>
    `;
}

// 更新版本比较
function updateVersionComparison(composerName, pieceName, records) {
    const versionCountElement = document.getElementById('version-count');
    const versionsGridElement = document.getElementById('versions-grid');
    const comparisonTableElement = document.getElementById('comparison-table');
    const tbody = comparisonTableElement.querySelector('tbody');
    
    // 按版本分组
    const versionsMap = {};
    records.forEach(record => {
        const version = record.version || '未指定版本';
        if (!versionsMap[version]) {
            versionsMap[version] = {
                name: version,
                records: [],
                moods: {}
            };
        }
        versionsMap[version].records.push(record);
        
        // 统计情绪
        versionsMap[version].moods[record.mood] = (versionsMap[version].moods[record.mood] || 0) + 1;
    });
    const versionsArray = Object.values(versionsMap);
    
    // 更新版本数量
    versionCountElement.textContent = `${versionsArray.length} 个版本`;
    
    if (versionsArray.length === 0) {
        versionsGridElement.innerHTML = `
            <div class="empty-versions">
                <div class="empty-versions-icon">📀</div>
                <div>暂无版本信息</div>
            </div>
        `;
        tbody.innerHTML = '';
        return;
    }
    // 按聆听次数排序
    versionsArray.sort((a, b) => b.records.length - a.records.length);
    // 计算情绪分布
        const moodColors = {
            '平静': '#6c63ff',
            '激昂': '#ff6b6b', 
            '忧伤': '#4dabf7',
            '欢快': '#ffd43b'
        };
    // 生成版本网格
    versionsGridElement.innerHTML = versionsArray.map((version, index) => {
        const versionRecords = version.records;
        const totalListens = versionRecords.length;
        const firstListen = versionRecords[versionRecords.length - 1];
        const lastListen = versionRecords[0];
        
        
        let moodDistributionHTML = '';
        let moodDistributionMiniHTML = '';
        
        if (totalListens > 0) {
            const moodDistribution = Object.keys(moodColors).map(mood => {
                const count = version.moods[mood] || 0;
                const percentage = totalListens > 0 ? (count / totalListens) * 100 : 0;
                return {
                    mood,
                    percentage,
                    color: moodColors[mood],
                    count
                };
            }).filter(item => item.percentage > 0);
            
            moodDistributionHTML = `
                <div class="mood-distribution-bars">
                    ${moodDistribution.map(item => `
                        <div class="mood-distribution-segment" 
                             style="width: ${item.percentage}%; background: ${item.color};"
                             data-mood="${item.mood}" 
                             data-percentage="${Math.round(item.percentage)}%">
                        </div>
                    `).join('')}
                </div>
            `;
            
            moodDistributionMiniHTML = `
                <div class="mood-distribution-mini">
                    ${moodDistribution.map(item => `
                        <div class="mood-distribution-mini-segment" 
                             style="width: ${item.percentage}%; background: ${item.color};">
                        </div>
                    `).join('')}
                </div>
            `;
        }
        // 找到一条记录的ID用于编辑
        const recordId = versionRecords[0].id;
        
        return `
            <div class="version-card">
                <div class="version-card-header">
                    <div class="version-name">${version.name}</div>
                    ${index === 0 ? '<div class="version-tag">最多聆听</div>' : ''}
                </div>
                
                <div class="version-stat-grid">
                    <div class="version-stat-item">
                        <div class="version-stat-value">${totalListens}</div>
                        <div class="version-stat-label">聆听次数</div>
                    </div>
                    <div class="version-stat-item">
                        <div class="version-stat-value">${versionRecords.length > 0 ? 
                            new Date(firstListen.date).toLocaleDateString('zh-CN', {month: '2-digit', day: '2-digit'}) : 
                            '-'}</div>
                        <div class="version-stat-label">首次聆听</div>
                    </div>
                </div>
                
                ${totalListens > 0 ? `
                    <div class="version-mood-distribution">
                        <div class="mood-distribution-title">
                            <span>情绪分布</span>
                            <span>${Object.keys(version.moods).length} 种情绪</span>
                        </div>
                        ${moodDistributionHTML}
                    </div>
                ` : ''}
                
                <div class="version-actions">
                    <button class="version-action-btn version-listen-btn" onclick="markAsListened('${escapeHtml(composerName)}', '${escapeHtml(pieceName)}', '${escapeHtml(version.name)}')">
                        标记为已听
                    </button>
                    <button class="version-action-btn version-edit-btn" onclick="editRecord(${recordId})">
                        编辑记录
                    </button>
                </div>
            </div>
        `;
    }).join('');
    // 生成对比表格
    tbody.innerHTML = versionsArray.map(version => {
        const versionRecords = version.records;
        const totalListens = versionRecords.length;
        const firstListen = versionRecords[versionRecords.length - 1];
        const lastListen = versionRecords[0];
        // 计算情绪分布
        const moodDistributionMini = Object.keys(moodColors).map(mood => {
            const count = version.moods[mood] || 0;
            const percentage = totalListens > 0 ? (count / totalListens) * 100 : 0;
            
            return {
                mood,
                percentage,
                color: moodColors[mood]
            };
        }).filter(item => item.percentage > 0);
        const moodDistributionMiniHTML = `
            <div class="mood-distribution-mini">
                ${moodDistributionMini.map(item => `
                    <div class="mood-distribution-mini-segment" 
                         style="width: ${item.percentage}%; background: ${item.color};"
                         title="${item.mood}: ${Math.round(item.percentage)}%">
                    </div>
                `).join('')}
            </div>
        `;
        return `
            <tr>
                <td class="version-cell">${version.name}</td>
                <td>${totalListens}</td>
                <td>${firstListen ? new Date(firstListen.date).toLocaleDateString('zh-CN') : '-'}</td>
                <td>${lastListen ? new Date(lastListen.date).toLocaleDateString('zh-CN') : '-'}</td>
                <td class="mood-distribution-cell">
                    <div>${Object.keys(version.moods).join(', ')}</div>
                    ${moodDistributionMiniHTML}
                </td>
                <td>
                    <button class="version-action-btn version-edit-btn" 
                            onclick="editRecord(${versionRecords[0].id})"
                            style="padding: 6px 12px; font-size: 0.8rem;">
                        编辑
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// 更新侧边栏统计
function updatePieceSidebarStats(composerName, pieceName, records) {
    // 更新作品统计
    updatePieceStats(records);
    
    // 更新情绪时间线
    updateEmotionTimeline(records);
    
    // 更新记录列表
    updatePieceRecordsList(records);
}

// 更新作品统计
function updatePieceStats(records) {
    const statsElement = document.getElementById('piece-stats');
    
    const totalListens = records.length;
    const uniqueVersions = new Set(records.map(record => record.version).filter(v => v && v.trim() !== '')).size;
    
    // 计算情绪种类
    const uniqueMoods = new Set(records.map(record => record.mood)).size;
    
    // 计算平均聆听间隔（天）
    let averageInterval = 0;
    if (records.length > 1) {
        const sortedDates = records.map(r => new Date(r.date)).sort((a, b) => a - b);
        let totalDays = 0;
        for (let i = 1; i < sortedDates.length; i++) {
            totalDays += Math.round((sortedDates[i] - sortedDates[i-1]) / (1000 * 60 * 60 * 24));
        }
        averageInterval = Math.round(totalDays / (sortedDates.length - 1));
    }
    
    // 计算最常聆听的版本
    const versionCounts = {};
    records.forEach(record => {
        const version = record.version || '未指定版本';
        versionCounts[version] = (versionCounts[version] || 0) + 1;
    });
    
    let topVersion = '';
    let maxCount = 0;
    Object.keys(versionCounts).forEach(version => {
        if (versionCounts[version] > maxCount) {
            maxCount = versionCounts[version];
            topVersion = version;
        }
    });
    
    statsElement.innerHTML = `
        <div class="piece-stat-item">
            <div class="piece-stat-value">${totalListens}</div>
            <div class="piece-stat-desc">总聆听次数</div>
        </div>
        <div class="piece-stat-item">
            <div class="piece-stat-value">${uniqueVersions}</div>
            <div class="piece-stat-desc">不同版本数</div>
        </div>
        <div class="piece-stat-item">
            <div class="piece-stat-value">${uniqueMoods}</div>
            <div class="piece-stat-desc">情绪种类</div>
        </div>
        <div class="piece-stat-item">
            <div class="piece-stat-value">${averageInterval}</div>
            <div class="piece-stat-desc">平均间隔(天)</div>
        </div>
        <div class="piece-stat-item">
            <div class="piece-stat-value">${topVersion.substring(0, 10)}${topVersion.length > 10 ? '...' : ''}</div>
            <div class="piece-stat-desc">最常聆听版本</div>
        </div>
        <div class="piece-stat-item">
            <div class="piece-stat-value">${records[0].genre}</div>
            <div class="piece-stat-desc">作品类型</div>
        </div>
    `;
}

// 更新情绪时间线
function updateEmotionTimeline(records) {
    const timelineElement = document.getElementById('emotion-timeline');
    
    if (records.length === 0) {
        timelineElement.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">😌</div>
                <div>暂无情绪记录</div>
            </div>
        `;
        return;
    }
    
    // 按日期倒序排序（最新的在前面）
    const sortedRecords = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // 只显示最近的15条记录
    const recentRecords = sortedRecords.slice(0, 15);
    
    const moodColors = {
        '平静': '#6c63ff',
        '激昂': '#ff6b6b', 
        '忧伤': '#4dabf7',
        '欢快': '#ffd43b'
    };
    
    const moodClassMap = {
        '平静': 'calm',
        '激昂': 'excited',
        '忧伤': 'sad',
        '欢快': 'happy'
    };
    
    timelineElement.innerHTML = recentRecords.map(record => {
        const date = new Date(record.date);
        const formattedDate = date.toLocaleDateString('zh-CN', {
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const moodClass = moodClassMap[record.mood] || 'calm';
        const versionDisplay = record.version ? record.version.substring(0, 20) : '未指定版本';
        
        return `
            <div class="emotion-timeline-item">
                <div class="emotion-timeline-date">${formattedDate}</div>
                <div class="emotion-timeline-mood">
                    <div class="mood-indicator ${moodClass}"></div>
                    <span>${record.mood}</span>
                </div>
                <div class="emotion-timeline-version" title="${record.version || '未指定版本'}">
                    📀 ${versionDisplay}${record.version && record.version.length > 20 ? '...' : ''}
                </div>
            </div>
        `;
    }).join('');
}

// 更新作品记录列表
function updatePieceRecordsList(records) {
    const listElement = document.getElementById('piece-records-list');
    
    if (records.length === 0) {
        listElement.innerHTML = `
            <div class="empty-chart">
                <div class="empty-chart-icon">📝</div>
                <div>暂无聆听记录</div>
            </div>
        `;
        return;
    }
    
    // 按日期倒序排序（最新的在前面）
    const sortedRecords = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    listElement.innerHTML = sortedRecords.map(record => {
        const date = new Date(record.date);
        const formattedDate = date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        return `
            <div class="piece-record-item">
                <div class="piece-record-header">
                    <div class="piece-record-date">${formattedDate}</div>
                    <div class="piece-record-mood">${record.mood}</div>
                </div>
                <div class="piece-record-meta">
                    ${record.version ? `
                        <div class="piece-record-version">
                            <span>📀</span>
                            <span>${record.version}</span>
                        </div>
                    ` : ''}
                    <div class="piece-record-version">
                        <span>🎵</span>
                        <span>${record.genre}</span>
                    </div>
                </div>
                <div class="piece-record-actions">
                    <button class="version-action-btn version-edit-btn" onclick="editRecord(${record.id})">
                        编辑记录
                    </button>
                    <button class="version-action-btn version-listen-btn" onclick="deleteSingleRecord(${record.id})">
                        删除记录
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// 标记为已听（快速添加记录）
function markAsListened(composerName, pieceName, versionName) {
    // 隐藏作品详情页面
    document.getElementById('piece-detail').classList.remove('active');
    
    // 显示主页面
    document.querySelector('.app').style.display = 'block';
    
    // 填充表单
    document.getElementById('composer').value = composerName;
    document.getElementById('piece').value = pieceName;
    document.getElementById('version').value = versionName === '未指定版本' ? '' : versionName;
    
    // 焦点放在情绪选择上
    setTimeout(() => {
        document.querySelector('.mood-buttons button').focus();
    }, 100);
}

// 删除单条记录
function deleteSingleRecord(recordId) {
    const record = listeningHistory.find(r => r.id === recordId);
    if (!record) return;
    
    if (confirm(`确定要删除这条记录吗？\n${record.composer} - ${record.piece}\n${new Date(record.date).toLocaleString('zh-CN')}`)) {
        // 删除记录
        listeningHistory = listeningHistory.filter(r => r.id !== recordId);
        
        // 保存到本地存储
        saveToLocalStorage();
        
        // 重新加载当前作品的详情页面
        const currentComposer = document.getElementById('detail-piece-name').textContent.split(' by ')[1]?.trim();
        const currentPiece = document.getElementById('detail-piece-name').textContent.split(' by ')[0]?.trim();
        
        if (currentComposer && currentPiece) {
            loadPieceData(currentComposer, currentPiece);
        }
        
        // 更新主页面的统计
        updateEverything();
        
        showMessage('记录已删除', 'success');
    }
}

// 返回按钮设置
function setupPieceBackButton() {
    document.getElementById('piece-back-btn').addEventListener('click', function() {
        // 隐藏作品详情页面
        document.getElementById('piece-detail').classList.remove('active');
        
        // 显示主页面
        document.querySelector('.app').style.display = 'block';
        
        // 更新浏览器历史记录
        history.pushState({ page: 'main' }, '', '#');
    });
}

// 处理浏览器返回按钮（更新现有函数）
window.addEventListener('popstate', function(event) {
    if (event.state) {
        if (event.state.page === 'composer-detail') {
            showComposerDetail(event.state.composer);
        } else if (event.state.page === 'piece-detail') {
            showPieceDetail(event.state.composer, event.state.piece);
        } else {
            document.getElementById('composer-detail').classList.remove('active');
            document.getElementById('piece-detail').classList.remove('active');
            document.querySelector('.app').style.display = 'block';
        }
    }
});
// 页面加载完成后添加模态框和动画样式
window.onload = function() {
    // 添加模态框
    const modalHTML = `
        <div class="modal" id="delete-modal">
            <div class="modal-content">
                <h3>确认删除</h3>
                <p id="delete-message"></p>
                <div class="modal-buttons">
                    <button class="modal-btn cancel-btn" id="cancel-delete">取消</button>
                    <button class="modal-btn confirm-btn" id="confirm-delete">删除</button>
                </div>
            </div>
        </div>
    `;
    
    const modalDiv = document.createElement('div');
    modalDiv.innerHTML = modalHTML;
    document.body.appendChild(modalDiv);
    
    // 添加动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    // 重新绑定事件
    document.getElementById('cancel-delete').addEventListener('click', closeModal);
    document.getElementById('confirm-delete').addEventListener('click', confirmDelete);
    document.getElementById('delete-modal').addEventListener('click', function(e) {
        if (e.target === this) closeModal();
    });
    
    // 初始化
    updateEverything();
    // 初始化详情页面返回按钮
setupBackButton();

// 检查URL hash，如果直接访问详情页面链接则直接打开
window.addEventListener('load', function() {
    const hash = window.location.hash;
    if (hash.startsWith('#composer/')) {
        const composerName = decodeURIComponent(hash.replace('#composer/', ''));
        showComposerDetail(composerName);
    }
});

// 初始化作品详情页面返回按钮
setupPieceBackButton();

// 检查URL hash，如果直接访问作品详情页面链接则直接打开
window.addEventListener('load', function() {
    const hash = window.location.hash;
    if (hash.startsWith('#piece/')) {
        const parts = hash.replace('#piece/', '').split('/');
        if (parts.length >= 2) {
            const composerName = decodeURIComponent(parts[0]);
            const pieceName = decodeURIComponent(parts[1]);
            showPieceDetail(composerName, pieceName);
        }
    }
});
};