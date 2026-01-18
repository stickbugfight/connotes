// ====== 个人音乐年谱系统 ======

// 检查是否解锁年谱功能
function isTimelineUnlocked() {
    const scoreData = calculateUserScore();
    const currentLevel = getCurrentLevel(scoreData.totalScore);
    return currentLevel.level >= 5;
}

// 渲染年谱页面
function renderTimelinePage() {
    if (!isTimelineUnlocked()) {
        showLockedMessage();
        return;
    }
    
    updateYearNavigation();
    updateTimelineContent(new Date().getFullYear());
}

// 显示锁定消息
function showLockedMessage() {
    const container = document.querySelector('#page-timeline .timeline-container');
    if (!container) return;
    
    container.innerHTML = `
        <div class="level-lock-message" style="height:60%;width:60vw">
            <div class="lock-icon">🔒</div>
            <div class = "lock-message">
                <h3>功能未解锁</h3>
                <p>
                    个人音乐年谱功能需要达到 <strong>等级5：音乐学者</strong> 才能解锁。
                        <div class="level-icon">${getCurrentLevel(calculateUserScore().totalScore).icon}</div>
                    <br>继续记录你的古典乐聆听，提升等级来解锁这个功能吧！
                </p>
                <div class='current-level-info'>
                    你的当前等级：
                    <span>${getCurrentLevel(calculateUserScore().totalScore).name}</span>
                </div>
                <div class='progress-text'>
                    还需
                    <span>${getCurrentLevel(calculateUserScore().totalScore).nextLevel ? 
                                    (getCurrentLevel(calculateUserScore().totalScore).nextLevel.minScore - calculateUserScore().totalScore) : 
                                    0}</span> 分升级
                </div>
            </div>
            <button class="primary-btn" onclick="navigateToPage('home')">
                返回首页继续记录
            </button>
        </div>
    `;
}

// 更新年份导航
function updateYearNavigation() {
    const container = document.getElementById('year-navigation');
    if (!container) return;
    
    // 获取有记录的所有年份
    const years = new Set();
    listeningHistory.forEach(record => {
        const year = new Date(record.date).getFullYear();
        years.add(year);
    });
    
    const yearsArray = Array.from(years).sort((a, b) => b - a); // 从新到旧
    
    if (yearsArray.length === 0) {
        container.innerHTML = `
            <div class="no-years-message">
                还没有年度数据，开始记录你的聆听吧！
            </div>
        `;
        return;
    }
    
    const currentYear = new Date().getFullYear();
    const activeYear = yearsArray.includes(currentYear) ? currentYear : yearsArray[0];
    
    container.innerHTML = yearsArray.map(year => `
        <button class="year-tab ${year === activeYear ? 'active' : ''}" 
                onclick="switchYear(${year})">
            ${year}年
        </button>
    `).join('');
    
    // 默认选中最新年份
    switchYear(activeYear);
}

// 切换年份
function switchYear(year) {
    // 更新标签状态
    document.querySelectorAll('.year-tab').forEach(tab => {
        tab.classList.remove('active');
        if (parseInt(tab.textContent) === year) {
            tab.classList.add('active');
        }
    });
    
    // 更新内容
    updateTimelineContent(year);
}

// 更新年谱内容
function updateTimelineContent(year) {
    updateYearStats(year);
    updateWeatherReport(year);
    updateDNAReport(year);
    updateMilestones(year);
    updateYearSummary(year);
    updateTimelineNav(year);
}

// 更新年度统计
function updateYearStats(year) {
    const container = document.getElementById('year-stats');
    if (!container) return;
    
    // 筛选该年份的记录
    const yearRecords = listeningHistory.filter(record => {
        return new Date(record.date).getFullYear() === year;
    });
    
    if (yearRecords.length === 0) {
        container.innerHTML = `
            <div class="empty-year-stats">
                <div class="empty-icon">📊</div>
                <div class="empty-text">${year}年没有记录</div>
            </div>
        `;
        return;
    }
    
    // 计算统计
    const totalListens = yearRecords.length;
    const totalHours = Math.round(yearRecords.reduce((sum, record) => sum + (record.duration || 0), 0) / 60);
    const composers = new Set(yearRecords.map(r => r.composer)).size;
    const genres = new Set(yearRecords.map(r => r.genre)).size;
    
    // 最常聆听的作曲家
    const composerCounts = {};
    yearRecords.forEach(record => {
        composerCounts[record.composer] = (composerCounts[record.composer] || 0) + 1;
    });
    
    let topComposer = '';
    let maxCount = 0;
    Object.keys(composerCounts).forEach(composer => {
        if (composerCounts[composer] > maxCount) {
            maxCount = composerCounts[composer];
            topComposer = composer;
        }
    });
    
    // 最常出现的情绪
    const moodCounts = {};
    yearRecords.forEach(record => {
        moodCounts[record.mood] = (moodCounts[record.mood] || 0) + 1;
    });
    
    let topMood = '';
    maxCount = 0;
    Object.keys(moodCounts).forEach(mood => {
        if (moodCounts[mood] > maxCount) {
            maxCount = moodCounts[mood];
            topMood = mood;
        }
    });
    
    container.innerHTML = `
        <div class="year-stat">
            <div class="year-stat-number">${totalListens}</div>
            <div class="year-stat-label">聆听次数</div>
        </div>
        <div class="year-stat">
            <div class="year-stat-number">${totalHours}</div>
            <div class="year-stat-label">聆听小时</div>
        </div>
        <div class="year-stat">
            <div class="year-stat-number">${composers}</div>
            <div class="year-stat-label">作曲家</div>
        </div>
        <div class="year-stat">
            <div class="year-stat-number">${genres}</div>
            <div class="year-stat-label">作品类型</div>
        </div>
        <div class="year-stat">
            <div class="year-stat-number">${topComposer.substring(0, 8)}${topComposer.length > 8 ? '...' : ''}</div>
            <div class="year-stat-label">最常聆听</div>
        </div>
        <div class="year-stat">
            <div class="year-stat-number">${topMood}</div>
            <div class="year-stat-label">最常情绪</div>
        </div>
    `;
}

// 更新情绪天气报告
function updateWeatherReport(year) {
    const container = document.getElementById('weather-grid');
    if (!container) return;
    
    // 筛选该年份的记录
    const yearRecords = listeningHistory.filter(record => {
        return new Date(record.date).getFullYear() === year;
    });
    
    if (yearRecords.length === 0) {
        container.innerHTML = `
            <div class="empty-weather">
                <div class="empty-icon">🌤️</div>
                <div class="empty-text">${year}年没有情绪天气数据</div>
            </div>
        `;
        return;
    }
    
    // 按月份分组
    const monthlyData = {};
    for (let month = 0; month < 12; month++) {
        monthlyData[month] = {
            records: [],
            moods: {},
            weatherType: 'unknown'
        };
    }
    
    yearRecords.forEach(record => {
        const month = new Date(record.date).getMonth();
        if (monthlyData[month]) {
            monthlyData[month].records.push(record);
            monthlyData[month].moods[record.mood] = (monthlyData[month].moods[record.mood] || 0) + 1;
        }
    });
    
    // 计算每个月的情绪天气类型
    const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', 
                       '七月', '八月', '九月', '十月', '十一月', '十二月'];
    
    const weatherCards = [];
    
    for (let month = 0; month < 12; month++) {
        const data = monthlyData[month];
        const total = data.records.length;
        
        if (total === 0) {
            // 没有记录的月份显示为空
            weatherCards.push(`
                <div class="weather-card empty">
                    <div class="weather-header">
                        <div class="weather-month">${monthNames[month]}</div>
                        <div class="weather-icon">🌫️</div>
                    </div>
                    <div class="weather-stats">
                        <div class="weather-stat">
                            <div class="weather-stat-number">0</div>
                            <div class="weather-stat-label">聆听次数</div>
                        </div>
                        <div class="weather-stat">
                            <div class="weather-stat-number">-</div>
                            <div class="weather-stat-label">主要情绪</div>
                        </div>
                    </div>
                    <div class="weather-moods">
                        <span class="mood-tag-small">无记录</span>
                    </div>
                </div>
            `);
            continue;
        }
        
        // 确定主要情绪
        let dominantMood = '';
        let maxCount = 0;
        Object.keys(data.moods).forEach(mood => {
            if (data.moods[mood] > maxCount) {
                maxCount = data.moods[mood];
                dominantMood = mood;
            }
        });
        
        // 根据情绪确定天气类型
        let weatherType = 'sunny';
        let weatherIcon = '☀️';
        
        if (dominantMood === '平静' || dominantMood === '欢快') {
            weatherType = 'sunny';
            weatherIcon = '☀️';
        } else if (dominantMood === '忧伤') {
            weatherType = 'rainy';
            weatherIcon = '🌧️';
        } else if (dominantMood === '激昂') {
            weatherType = 'stormy';
            weatherIcon = '⚡';
        } else {
            weatherType = 'cloudy';
            weatherIcon = '⛅';
        }
        
        // 计算情绪多样性
        const moodVariety = Object.keys(data.moods).length;
        
        weatherCards.push(`
            <div class="weather-card ${weatherType}">
                <div class="weather-header">
                    <div class="weather-month">${monthNames[month]}</div>
                    <div class="weather-icon ${weatherType}">${weatherIcon}</div>
                </div>
                <div class="weather-stats">
                    <div class="weather-stat">
                        <div class="weather-stat-number">${total}</div>
                        <div class="weather-stat-label">聆听次数</div>
                    </div>
                    <div class="weather-stat">
                        <div class="weather-stat-number">${moodVariety}</div>
                        <div class="weather-stat-label">情绪种类</div>
                    </div>
                </div>
                <div class="weather-moods">
                    ${Object.keys(data.moods).slice(0, 3).map(mood => `
                        <span class="mood-tag-small">${mood}</span>
                    `).join('')}
                    ${Object.keys(data.moods).length > 3 ? 
                        `<span class="mood-tag-small">+${Object.keys(data.moods).length - 3}</span>` : ''}
                </div>
            </div>
        `);
    }
    
    container.innerHTML = weatherCards.join('');
}

// 更新音乐DNA报告
function updateDNAReport(year) {
    const container = document.getElementById('dna-visualization');
    const composerDNA = document.getElementById('composer-dna');
    const genreDNA = document.getElementById('genre-dna');
    const moodDNA = document.getElementById('mood-dna');
    
    if (!container) return;
    
    // 筛选该年份的记录
    const yearRecords = listeningHistory.filter(record => {
        return new Date(record.date).getFullYear() === year;
    });
    
    if (yearRecords.length === 0) {
        container.innerHTML = `
            <div class="empty-dna">
                <div class="empty-icon">🧬</div>
                <div class="empty-text">${year}年没有DNA数据</div>
            </div>
        `;
        return;
    }
    
    // 创建DNA链可视化
    createDNAVisualization(yearRecords, container);
    
    // 更新DNA分解数据
    updateDNABreakdown(yearRecords, composerDNA, genreDNA, moodDNA);
}

// 创建DNA链可视化
function createDNAVisualization(records, container) {
    // 计算DNA数据
    const composerVariety = new Set(records.map(r => r.composer)).size;
    const genreVariety = new Set(records.map(r => r.genre)).size;
    const moodVariety = new Set(records.map(r => r.mood)).size;
    const totalRecords = records.length;
    
    const maxComposers = 20; // 假设最多20位作曲家
    const maxGenres = 6;     // 6种类型
    const maxMoods = 4;      // 4种情绪
    
    const composerRatio = Math.min(composerVariety / maxComposers, 1);
    const genreRatio = Math.min(genreVariety / maxGenres, 1);
    const moodRatio = Math.min(moodVariety / maxMoods, 1);
    
    // 创建DNA链SVG
    const width = 600;
    const height = 200;
    const centerY = height / 2;
    const amplitude = 40; // 波浪幅度
    
    let svgHTML = `<svg width="100%" height="100%" viewBox="0 0 ${width} ${height}">`;
    
    // 画DNA双螺旋
    for (let strand = 0; strand < 2; strand++) {
        let path = '';
        const offset = strand === 0 ? 0 : Math.PI; // 第二条链相位偏移
        
        for (let x = 0; x <= width; x += 5) {
            const progress = x / width;
            
            // 使用不同的比率影响波浪
            let ratio;
            if (progress < 0.33) {
                ratio = composerRatio;
            } else if (progress < 0.66) {
                ratio = genreRatio;
            } else {
                ratio = moodRatio;
            }
            
            const y = centerY + Math.sin((x / 20) + offset) * amplitude * ratio;
            
            if (x === 0) {
                path = `M ${x} ${y}`;
            } else {
                path += ` L ${x} ${y}`;
            }
        }
        
        const color = strand === 0 ? '#6c63ff' : '#FFC107';
        const opacity = strand === 0 ? 0.7 : 0.5;
        
        svgHTML += `<path d="${path}" fill="none" stroke="${color}" stroke-width="3" stroke-opacity="${opacity}" />`;
    }
    
    // 画连接线
    for (let x = 0; x <= width; x += 40) {
        const progress = x / width;
        let ratio;
        if (progress < 0.33) {
            ratio = composerRatio;
        } else if (progress < 0.66) {
            ratio = genreRatio;
        } else {
            ratio = moodRatio;
        }
        
        const y1 = centerY + Math.sin(x / 20) * amplitude * ratio;
        const y2 = centerY + Math.sin((x / 20) + Math.PI) * amplitude * ratio;
        
        svgHTML += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="rgba(255,255,255,0.3)" stroke-width="1" />`;
        
        // 画节点
        svgHTML += `<circle cx="${x}" cy="${y1}" r="4" fill="#6c63ff" />`;
        svgHTML += `<circle cx="${x}" cy="${y2}" r="4" fill="#FFC107" />`;
    }
    
    // 添加标签
    svgHTML += `
        <text x="${width * 0.16}" y="${centerY - 60}" text-anchor="middle" fill="#6c63ff" font-size="14" font-weight="600">
            作曲家多样性
        </text>
        <text x="${width * 0.5}" y="${centerY - 60}" text-anchor="middle" fill="#8a84ff" font-size="14" font-weight="600">
            类型多样性
        </text>
        <text x="${width * 0.84}" y="${centerY - 60}" text-anchor="middle" fill="#a89eff" font-size="14" font-weight="600">
            情绪多样性
        </text>
    `;
    
    svgHTML += `</svg>`;
    
    container.innerHTML = svgHTML;
}

// 更新DNA分解数据
function updateDNABreakdown(records, composerContainer, genreContainer, moodContainer) {
    // 作曲家多样性分析
    const composerCounts = {};
    records.forEach(record => {
        composerCounts[record.composer] = (composerCounts[record.composer] || 0) + 1;
    });
    
    const composerArray = Object.entries(composerCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5); // 取前5位作曲家
    
    const totalComposerListens = records.length;
    
    composerContainer.innerHTML = composerArray.map(([composer, count]) => {
        const percentage = Math.round((count / totalComposerListens) * 100);
        return `
            <div class="dna-strand">
                <div class="strand-name">${composer.substring(0, 12)}${composer.length > 12 ? '...' : ''}</div>
                <div class="strand-bar">
                    <div class="strand-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="strand-percentage">${percentage}%</div>
            </div>
        `;
    }).join('');
    
    // 作品类型多样性分析
    const genreCounts = {};
    records.forEach(record => {
        genreCounts[record.genre] = (genreCounts[record.genre] || 0) + 1;
    });
    
    const genreArray = Object.entries(genreCounts)
        .sort((a, b) => b[1] - a[1]);
    
    genreContainer.innerHTML = genreArray.map(([genre, count]) => {
        const percentage = Math.round((count / totalComposerListens) * 100);
        return `
            <div class="dna-strand">
                <div class="strand-name">${genre}</div>
                <div class="strand-bar">
                    <div class="strand-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="strand-percentage">${percentage}%</div>
            </div>
        `;
    }).join('');
    
    // 情绪多样性分析
    const moodCounts = {};
    records.forEach(record => {
        moodCounts[record.mood] = (moodCounts[record.mood] || 0) + 1;
    });
    
    const moodArray = Object.entries(moodCounts)
        .sort((a, b) => b[1] - a[1]);
    
    moodContainer.innerHTML = moodArray.map(([mood, count]) => {
        const percentage = Math.round((count / totalComposerListens) * 100);
        return `
            <div class="dna-strand">
                <div class="strand-name">${mood}</div>
                <div class="strand-bar">
                    <div class="strand-fill" style="width: ${percentage}%"></div>
                </div>
                <div class="strand-percentage">${percentage}%</div>
            </div>
        `;
    }).join('');
}

// 更新音乐里程碑
function updateMilestones(year) {
    const container = document.getElementById('milestones-timeline');
    if (!container) return;
    
    // 筛选该年份的记录
    const yearRecords = listeningHistory.filter(record => {
        return new Date(record.date).getFullYear() === year;
    });
    
    if (yearRecords.length === 0) {
        container.innerHTML = `
            <div class="empty-milestones">
                <div class="empty-icon">🏆</div>
                <div class="empty-text">${year}年没有里程碑记录</div>
            </div>
        `;
        return;
    }
    
    // 计算里程碑
    const milestones = calculateMilestones(yearRecords, year);
    
    container.innerHTML = milestones.map(milestone => `
        <div class="milestone-item">
            <div class="milestone-icon">${milestone.icon}</div>
            <div class="milestone-content">
                <div class="milestone-date">${milestone.date}</div>
                <div class="milestone-title">${milestone.title}</div>
                <div class="milestone-desc">${milestone.description}</div>
                ${milestone.stats ? `
                    <div class="milestone-stats">
                        ${milestone.stats.map(stat => `
                            <div class="milestone-stat">${stat}</div>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');
}

// 计算里程碑
function calculateMilestones(records, year) {
    const milestones = [];
    
    if (records.length === 0) return milestones;
    
    // 按日期排序
    const sortedRecords = [...records].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // 1. 第一次聆听里程碑
    const firstRecord = sortedRecords[0];
    milestones.push({
        icon: '🎵',
        date: new Date(firstRecord.date).toLocaleDateString('zh-CN'),
        title: '年度首次聆听',
        description: `开启了${year}年的音乐旅程，聆听了 ${firstRecord.composer} 的 ${firstRecord.piece}`,
        stats: [`作品类型: ${firstRecord.genre}`, `情绪: ${firstRecord.mood}`]
    });
    
    // 2. 第100次聆听里程碑（如果有）
    if (records.length >= 100) {
        const hundredthRecord = sortedRecords[99];
        milestones.push({
            icon: '💯',
            date: new Date(hundredthRecord.date).toLocaleDateString('zh-CN'),
            title: '年度百次聆听',
            description: `完成了年度第100次古典乐聆听，展现了持续的音乐热情`,
            stats: [`总聆听: ${records.length}次`, `作曲家: ${new Set(records.map(r => r.composer)).size}位`]
        });
    }
    
    // 3. 最常聆听作曲家里程碑
    const composerCounts = {};
    records.forEach(record => {
        composerCounts[record.composer] = (composerCounts[record.composer] || 0) + 1;
    });
    
    const topComposer = Object.entries(composerCounts)
        .sort((a, b) => b[1] - a[1])[0];
    
    if (topComposer) {
        milestones.push({
            icon: '👑',
            date: `${year}年`,
            title: '年度最爱作曲家',
            description: `${topComposer[0]} 是你今年聆听次数最多的作曲家`,
            stats: [`聆听次数: ${topComposer[1]}次`, `占总聆听: ${Math.round((topComposer[1] / records.length) * 100)}%`]
        });
    }
    
    // 4. 最长单次聆听里程碑
    const recordsWithDuration = records.filter(r => r.duration && r.duration > 0);
    if (recordsWithDuration.length > 0) {
        const longestRecord = recordsWithDuration.reduce((longest, current) => {
            return (current.duration > longest.duration) ? current : longest;
        });
        
        milestones.push({
            icon: '⏳',
            date: new Date(longestRecord.date).toLocaleDateString('zh-CN'),
            title: '最沉浸聆听',
            description: `单次聆听 ${longestRecord.duration} 分钟，深度沉浸在 ${longestRecord.composer} 的音乐世界中`,
            stats: [`作品: ${longestRecord.piece}`, `情绪: ${longestRecord.mood}`]
        });
    }
    
    // 5. 最多样化月份
    const monthlyData = {};
    records.forEach(record => {
        const month = new Date(record.date).getMonth();
        if (!monthlyData[month]) monthlyData[month] = { composers: new Set(), genres: new Set(), moods: new Set() };
        monthlyData[month].composers.add(record.composer);
        monthlyData[month].genres.add(record.genre);
        monthlyData[month].moods.add(record.mood);
    });
    
    let mostDiverseMonth = 0;
    let maxDiversity = 0;
    
    Object.keys(monthlyData).forEach(month => {
        const diversity = monthlyData[month].composers.size + 
                         monthlyData[month].genres.size + 
                         monthlyData[month].moods.size;
        if (diversity > maxDiversity) {
            maxDiversity = diversity;
            mostDiverseMonth = parseInt(month);
        }
    });
    
    const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', 
                       '七月', '八月', '九月', '十月', '十一月', '十二月'];
    
    if (maxDiversity > 0) {
        milestones.push({
            icon: '🌈',
            date: `${monthNames[mostDiverseMonth]}`,
            title: '最多样化月份',
            description: `在${monthNames[mostDiverseMonth]}聆听了最多样的音乐`,
            stats: [
                `作曲家: ${monthlyData[mostDiverseMonth].composers.size}位`,
                `类型: ${monthlyData[mostDiverseMonth].genres.size}种`,
                `情绪: ${monthlyData[mostDiverseMonth].moods.size}种`
            ]
        });
    }
    
    return milestones;
}

// 更新年度总结
function updateYearSummary(year) {
    const container = document.getElementById('year-summary');
    if (!container) return;
    
    // 筛选该年份的记录
    const yearRecords = listeningHistory.filter(record => {
        return new Date(record.date).getFullYear() === year;
    });
    
    if (yearRecords.length === 0) {
        container.innerHTML = `
            <div class="empty-summary">
                <div class="empty-icon">📝</div>
                <div class="empty-text">${year}年没有音乐故事</div>
                <div class="empty-desc">开始记录你的古典乐聆听，让音乐陪伴你的生活</div>
            </div>
        `;
        return;
    }
    
    // 生成年度总结数据
    const summaryData = generateYearSummaryData(yearRecords, year);
    
    container.innerHTML = `
        <div class="summary-paragraph">
            在 <span class="summary-highlight">${year}年</span>，你与古典乐共度了 
            <span class="summary-highlight">${summaryData.totalHours}</span> 小时的时光，
            完成了 <span class="summary-highlight">${summaryData.totalListens}</span> 次聆听。
        </div>
        
        <div class="summary-paragraph">
            你探索了 <span class="summary-highlight">${summaryData.composerCount}</span> 位作曲家的作品，
            涉猎了 <span class="summary-highlight">${summaryData.genreCount}</span> 种不同的音乐类型。
            <span class="summary-highlight">${summaryData.topComposer}</span> 是你今年最常聆听的作曲家，
            而 <span class="summary-highlight">${summaryData.topGenre}</span> 则是最吸引你的音乐类型。
        </div>
        
        <div class="summary-paragraph">
            在情绪上，你的音乐旅程以 <span class="summary-highlight">${summaryData.topMood}</span> 为主导，
            但也有 <span class="summary-highlight">${summaryData.moodVariety}</span> 种不同的情感体验。
            音乐陪伴你度过了平静、激昂、忧伤和欢快的时刻。
        </div>
        
        <div class="summary-stats">
            <div class="summary-stat">
                <div class="summary-stat-number">${summaryData.mostActiveMonth}</div>
                <div class="summary-stat-label">最活跃月份</div>
            </div>
            <div class="summary-stat">
                <div class="summary-stat-number">${summaryData.longestDuration}</div>
                <div class="summary-stat-label">最长聆听(分钟)</div>
            </div>
            <div class="summary-stat">
                <div class="summary-stat-number">${summaryData.averagePerMonth}</div>
                <div class="summary-stat-label">月均聆听</div>
            </div>
        </div>
        
        <div class="summary-paragraph">
            ${summaryData.yearEndThought}
        </div>
    `;
}

// 生成年度总结数据
function generateYearSummaryData(records, year) {
    const totalListens = records.length;
    const totalHours = Math.round(records.reduce((sum, record) => sum + (record.duration || 0), 0) / 60);
    const composerCount = new Set(records.map(r => r.composer)).size;
    const genreCount = new Set(records.map(r => r.genre)).size;
    const moodVariety = new Set(records.map(r => r.mood)).size;
    
    // 最常聆听的作曲家
    const composerCounts = {};
    records.forEach(record => {
        composerCounts[record.composer] = (composerCounts[record.composer] || 0) + 1;
    });
    
    let topComposer = '';
    let maxCount = 0;
    Object.keys(composerCounts).forEach(composer => {
        if (composerCounts[composer] > maxCount) {
            maxCount = composerCounts[composer];
            topComposer = composer;
        }
    });
    
    // 最常出现的类型
    const genreCounts = {};
    records.forEach(record => {
        genreCounts[record.genre] = (genreCounts[record.genre] || 0) + 1;
    });
    
    let topGenre = '';
    maxCount = 0;
    Object.keys(genreCounts).forEach(genre => {
        if (genreCounts[genre] > maxCount) {
            maxCount = genreCounts[genre];
            topGenre = genre;
        }
    });
    
    // 最常情绪
    const moodCounts = {};
    records.forEach(record => {
        moodCounts[record.mood] = (moodCounts[record.mood] || 0) + 1;
    });
    
    let topMood = '';
    maxCount = 0;
    Object.keys(moodCounts).forEach(mood => {
        if (moodCounts[mood] > maxCount) {
            maxCount = moodCounts[mood];
            topMood = mood;
        }
    });
    
    // 最活跃的月份
    const monthlyCounts = {};
    records.forEach(record => {
        const month = new Date(record.date).getMonth();
        monthlyCounts[month] = (monthlyCounts[month] || 0) + 1;
    });
    
    let mostActiveMonth = 0;
    maxCount = 0;
    Object.keys(monthlyCounts).forEach(month => {
        if (monthlyCounts[month] > maxCount) {
            maxCount = monthlyCounts[month];
            mostActiveMonth = parseInt(month);
        }
    });
    
    const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', 
                       '七月', '八月', '九月', '十月', '十一月', '十二月'];
    
    // 最长聆听时长
    const recordsWithDuration = records.filter(r => r.duration && r.duration > 0);
    let longestDuration = 0;
    if (recordsWithDuration.length > 0) {
        longestDuration = Math.max(...recordsWithDuration.map(r => r.duration));
    }
    
    // 月均聆听次数
    const monthsWithData = new Set(records.map(r => new Date(r.date).getMonth())).size;
    const averagePerMonth = monthsWithData > 0 ? Math.round(totalListens / monthsWithData) : 0;
    
    // 年末思考语
    const yearEndThoughts = [
        `这一年，古典乐不仅是背景音乐，更是你情感的记录者、思想的陪伴者。`,
        `每一个音符都承载着 ${year} 年的记忆，构成了你独特的音乐年谱。`,
        `音乐见证了你的成长与变化，${year} 年的聆听轨迹绘制出你的心灵地图。`,
        `从 ${topComposer} 到 ${topGenre}，你的音乐品味在这一年中不断深化和拓展。`
    ];
    
    const yearEndThought = yearEndThoughts[Math.floor(Math.random() * yearEndThoughts.length)];
    
    return {
        totalListens,
        totalHours,
        composerCount,
        genreCount,
        moodVariety,
        topComposer,
        topGenre,
        topMood,
        mostActiveMonth: monthNames[mostActiveMonth],
        longestDuration,
        averagePerMonth,
        yearEndThought
    };
}

// 更新时间线导航
function updateTimelineNav(year) {
    const container = document.getElementById('timeline-nav');
    if (!container) return;
    
    // 筛选该年份的记录
    const yearRecords = listeningHistory.filter(record => {
        return new Date(record.date).getFullYear() === year;
    });
    
    if (yearRecords.length === 0) {
        container.innerHTML = `
            <div class="empty-timeline">
                <div class="empty-icon">📅</div>
                <div class="empty-text">${year}年没有时间线数据</div>
            </div>
        `;
        return;
    }
    
    // 找出重要的时间节点（按季度）
    const quarters = [
        { start: 0, end: 2, name: '第一季度' },
        { start: 3, end: 5, name: '第二季度' },
        { start: 6, end: 8, name: '第三季度' },
        { start: 9, end: 11, name: '第四季度' }
    ];
    
    const timelineNodes = [];
    
    quarters.forEach(quarter => {
        const quarterRecords = yearRecords.filter(record => {
            const month = new Date(record.date).getMonth();
            return month >= quarter.start && month <= quarter.end;
        });
        
        if (quarterRecords.length > 0) {
            // 找出季度内最有代表性的记录
            const composerCounts = {};
            quarterRecords.forEach(record => {
                composerCounts[record.composer] = (composerCounts[record.composer] || 0) + 1;
            });
            
            const topComposer = Object.entries(composerCounts)
                .sort((a, b) => b[1] - a[1])[0];
            
            timelineNodes.push({
                date: `${year}年 ${quarter.name}`,
                event: topComposer ? `常听 ${topComposer[0]}` : '探索古典乐',
                count: quarterRecords.length,
                topComposer: topComposer ? topComposer[0] : ''
            });
        }
    });
    
    // 添加年度总结节点
    timelineNodes.push({
        date: `${year}年终`,
        event: '年度音乐总结',
        count: yearRecords.length,
        topComposer: ''
    });
    
    container.innerHTML = timelineNodes.map((node, index) => `
        <div class="timeline-node ${index === 0 ? 'active' : ''}" 
             onclick="scrollToTimelineSection('quarter-${index}')">
            <div class="timeline-date">${node.date}</div>
            <div class="timeline-event">${node.event}</div>
            <div class="timeline-count">${node.count}次聆听</div>
        </div>
    `).join('');
}

// 滚动到时间线部分
function scrollToTimelineSection(sectionId) {
    // 这里可以添加滚动逻辑
    console.log(`滚动到 ${sectionId}`);
}

// 生成年度报告
function generateAnnualReport() {
    const activeYear = document.querySelector('.year-tab.active')?.textContent?.replace('年', '');
    if (!activeYear) return;
    
    // 这里可以实现生成PDF报告的功能
    // 暂时用提示代替
    showMessage(`正在生成 ${activeYear} 年度音乐报告...`, 'info');
    
    // 模拟生成过程
    setTimeout(() => {
        showMessage(`${activeYear}年度音乐报告生成完成！`, 'success');
        
        // 创建一个虚拟的下载链接
        const reportData = generateReportData(parseInt(activeYear));
        const dataStr = JSON.stringify(reportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `古典乐年谱-${activeYear}年.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, 2000);
}

// 生成报告数据
function generateReportData(year) {
    const yearRecords = listeningHistory.filter(record => {
        return new Date(record.date).getFullYear() === year;
    });
    
    return {
        year: year,
        generatedAt: new Date().toISOString(),
        summary: generateYearSummaryData(yearRecords, year),
        totalRecords: yearRecords.length,
        composers: [...new Set(yearRecords.map(r => r.composer))],
        genres: [...new Set(yearRecords.map(r => r.genre))],
        moods: [...new Set(yearRecords.map(r => r.mood))],
        milestones: calculateMilestones(yearRecords, year)
    };
}

// 在侧边栏导航中添加年谱链接
// 在现有的导航中添加：
// <a href="#timeline" class="nav-link" data-page="timeline">
//     <span class="nav-icon">📜</span>
//     <span class="nav-text">音乐年谱</span>
// </a>

// 更新页面导航函数
// 在 navigateToPage 函数中添加：
// case 'timeline':
//     renderTimelinePage();
//     break;