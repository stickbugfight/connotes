// ====== 个人音乐博物馆功能 ======

// 音乐时期定义（用于进度计算）
const MUSIC_ERAS = [
    { id: 'medieval', name: '中世纪', icon: '⛪', yearStart: 500, yearEnd: 1400 },
    { id: 'renaissance', name: '文艺复兴', icon: '🎨', yearStart: 1400, yearEnd: 1600 },
    { id: 'baroque', name: '巴洛克', icon: '🏛️', yearStart: 1600, yearEnd: 1750 },
    { id: 'classical', name: '古典主义', icon: '⚖️', yearStart: 1750, yearEnd: 1820 },
    { id: 'romantic', name: '浪漫主义', icon: '💖', yearStart: 1820, yearEnd: 1900 },
    { id: 'contemporary', name: '现代', icon: '🚀', yearStart: 1900, yearEnd: 2100 }
];

// 里程碑定义
const MUSEUM_MILESTONES = [
    { id: 'first_listen', title: '首次聆听', icon: '🎵', description: '记录第一次古典乐聆听', requires: 1 },
    { id: 'first_composer', title: '首位作曲家', icon: '👤', description: '聆听第一位作曲家的作品', requires: 1 },
    { id: 'first_era', title: '时代启蒙', icon: '🕰️', description: '探索第一个音乐时期', requires: 1 },
    { id: 'museum_open', title: '博物馆开馆', icon: '🏛️', description: '累计15次聆听，博物馆正式开放', requires: 15 },
    { id: 'composer_hall', title: '作曲家厅', icon: '🎻', description: '聆听5位不同作曲家的作品', requires: 5 },
    { id: 'era_gallery', title: '时代画廊', icon: '🖼️', description: '探索3个不同音乐时期', requires: 3 },
    { id: 'fifty_listens', title: '五十次聆听', icon: '🏆', description: '累计50次古典乐聆听', requires: 50 },
    { id: 'century_listens', title: '百次里程碑', icon: '💯', description: '累计100次古典乐聆听', requires: 100 },
    { id: 'composer_expert', title: '作曲家专家', icon: '🎓', description: '聆听15位不同作曲家的作品', requires: 15 },
    { id: 'era_master', title: '时代大师', icon: '🌟', description: '探索所有音乐时期', requires: 7 },
    { id: 'duration_master', title: '时光旅人', icon: '⏳', description: '累计聆听100小时', requires: 6000 }, // 100小时=6000分钟
    { id: 'museum_complete', title: '博物馆竣工', icon: '✨', description: '累计500次聆听，博物馆完全体', requires: 500 }
];

// 初始化博物馆
function initMuseum() {
    // 绑定博物馆导航按钮
    document.querySelectorAll('.museum-navigation .nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.dataset.section;
            showMuseumSection(section);
        });
    });
    
    // 绑定时间线按钮
    document.querySelectorAll('.timeline-options .time-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.timeline-options .time-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderTimelineCorridor(this.dataset.range);
        });
    });
}

// 显示博物馆区域
function showMuseumSection(sectionId) {
    // 更新导航按钮状态
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.section === sectionId) {
            btn.classList.add('active');
        }
    });
    
    // 显示对应区域
    document.querySelectorAll('.museum-section').forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(`section-${sectionId}`);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // 渲染对应区域内容
        switch(sectionId) {
            case 'composers':
                renderComposersHall();
                break;
            case 'eras':
                renderEraGalleries();
                break;
            case 'timeline':
                renderTimelineCorridor('all');
                break;
            case 'favorites':
                renderFavoritesRoom();
                break;
            case 'milestones':
                renderMilestonesHall();
                break;
        }
    }
}

// 渲染博物馆统计
function renderMuseumStats() {
    const museumData = calculateMuseumData();
    
    // 更新博物馆概览统计
    document.getElementById('museum-composers').textContent = museumData.composerCount;
    document.getElementById('museum-eras').textContent = museumData.eraCount;
    document.getElementById('museum-wings').textContent = Math.floor(museumData.totalListens / 15);
    
    // 更新3D博物馆视图
    updateMuseum3DView(museumData);
    
    // 更新快速访问
    updateQuickAccess(museumData.topComposers);
}

// 计算博物馆数据
function calculateMuseumData() {
    if (listeningHistory.length === 0) {
        return {
            totalListens: 0,
            composerCount: 0,
            eraCount: 0,
            topComposers: [],
            eraProgress: [],
            favorites: []
        };
    }
    
    // 统计作曲家数据
    const composers = {};
    listeningHistory.forEach(record => {
        if (!composers[record.composer]) {
            composers[record.composer] = {
                name: record.composer,
                records: [],
                works: new Set(),
                eras: new Set(),
                moods: new Set(),
                totalDuration: 0,
                avgScore: 0,
                totalScore: 0,
                scoredCount: 0
            };
        }
        
        const composer = composers[record.composer];
        composer.records.push(record);
        composer.works.add(record.piece);
        if (record.era) composer.eras.add(record.era);
        composer.moods.add(record.mood);
        composer.totalDuration += record.duration || 0;
        
        if (record.score && record.score > 0) {
            composer.totalScore += record.score;
            composer.scoredCount++;
        }
    });
    
    // 计算平均分
    Object.values(composers).forEach(composer => {
        composer.avgScore = composer.scoredCount > 0 ? 
            Math.round((composer.totalScore / composer.scoredCount) * 10) / 10 : 0;
    });
    
    // 按聆听次数排序
    const topComposers = Object.values(composers)
        .sort((a, b) => b.records.length - a.records.length)
        .slice(0, 10);
    
    // 统计时代数据
    const eras = {};
    MUSIC_ERAS.forEach(era => {
        eras[era.name] = {
            name: era.name,
            icon: era.icon,
            records: []
        };
    });
    
    listeningHistory.forEach(record => {
        if (record.era && eras[record.era]) {
            eras[record.era].records.push(record);
        }
    });
    
    // 过滤有记录的时代
    const eraProgress = Object.values(eras)
        .filter(era => era.records.length > 0)
        .map(era => ({
            ...era,
            progress: Math.min(era.records.length * 10, 100) // 模拟进度
        }));
    
    // 获取收藏记录
    const favorites = listeningHistory.filter(record => record.favorite);
    
    return {
        totalListens: listeningHistory.length,
        composerCount: Object.keys(composers).length,
        eraCount: eraProgress.length,
        topComposers,
        eraProgress,
        favorites,
        composers: Object.values(composers)
    };
}

// 更新3D博物馆视图
function updateMuseum3DView(museumData) {
    const mainHall = document.getElementById('museum-main-hall');
    const wingsContainer = document.getElementById('museum-wings');
    
    if (!mainHall || !wingsContainer) return;
    
    // 根据聆听次数更新主大厅
    const totalListens = museumData.totalListens;
    let hallTitle = '音乐圣殿';
    
    if (totalListens >= 500) hallTitle = '音乐神殿';
    else if (totalListens >= 100) hallTitle = '音乐殿堂';
    else if (totalListens >= 50) hallTitle = '音乐大厅';
    else if (totalListens >= 15) hallTitle = '音乐展馆';
    
    mainHall.textContent = hallTitle;
    
    // 更新侧翼数量（每15次聆听增加一个侧翼）
    const wingCount = Math.min(Math.floor(totalListens / 15), 4);
    wingsContainer.innerHTML = '';
    
    for (let i = 0; i < wingCount; i++) {
        const wing = document.createElement('div');
        wing.className = 'museum-wing';
        wing.classList.add(`wing-${i + 1}`);
        
        // 根据侧翼索引分配不同功能
        const wingLabels = ['作曲家馆', '时代画廊', '收藏室', '里程碑厅'];
        const wingIcons = ['👤', '🕰️', '💎', '🏆'];
        
        wing.innerHTML = `
            <div class="wing-icon">${wingIcons[i]}</div>
            <div class="wing-label">${wingLabels[i]}</div>
        `;
        
        wing.addEventListener('click', () => {
            showMuseumSection(['composers', 'eras', 'favorites', 'milestones'][i]);
        });
        
        wingsContainer.appendChild(wing);
    }
}

// 更新快速访问
function updateQuickAccess(topComposers) {
    const container = document.getElementById('quick-access');
    if (!container) return;
    
    if (topComposers.length === 0) {
        container.innerHTML = `
            <div class="empty-exhibit">
                <div class="empty-icon">🏛️</div>
                <div class="empty-text">博物馆还未开放</div>
                <div class="empty-subtext">记录15次聆听后，博物馆将正式开放</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = topComposers.slice(0, 5).map(composer => `
        <div class="quick-access-item" onclick="showComposerExhibit('${escapeHtml(composer.name)}')">
            <span>${composer.name}</span>
            <span style="color: #888; font-size: 0.8rem;">${composer.records.length}次</span>
        </div>
    `).join('');
}

// 渲染作曲家纪念馆
function renderComposersHall() {
    const container = document.getElementById('composers-gallery');
    const countElement = document.getElementById('composer-count');
    const museumData = calculateMuseumData();
    
    if (museumData.composers.length === 0) {
        container.innerHTML = `
            <div class="empty-exhibit">
                <div class="empty-icon">👤</div>
                <div class="empty-text">还没有作曲家展厅</div>
                <div class="empty-subtext">开始聆听不同作曲家的作品来创建展厅</div>
            </div>
        `;
        countElement.textContent = '0';
        return;
    }
    
    countElement.textContent = museumData.composers.length;
    
    container.innerHTML = museumData.composers.map(composer => {
        // 计算探索进度（基于作品数量，这里使用简单的模拟）
        const workCount = composer.works.size;
        const explorationProgress = Math.min(workCount * 20, 100);
        
        // 计算平均聆听间隔（天）
        let avgInterval = 0;
        if (composer.records.length > 1) {
            const sortedDates = composer.records.map(r => new Date(r.date)).sort((a, b) => a - b);
            let totalDays = 0;
            for (let i = 1; i < sortedDates.length; i++) {
                totalDays += Math.round((sortedDates[i] - sortedDates[i-1]) / (1000 * 60 * 60 * 24));
            }
            avgInterval = Math.round(totalDays / (sortedDates.length - 1));
        }
        
        // 获取最常见的时代
        const eraArray = Array.from(composer.eras);
        const mainEra = eraArray.length > 0 ? eraArray[0] : '未知时期';
        
        // 最近聆听日期
        const recentRecord = composer.records[0];
        const recentDate = new Date(recentRecord.date);
        const formattedDate = recentDate.toLocaleDateString('zh-CN');
        
        return `
            <div class="composer-exhibit">
                <div class="exhibit-header">
                    <div class="composer-bust ${composer.records.length >= 10 ? 'visited' : ''}">
                        ${composer.name.substring(0, 2)}
                    </div>
                    <div class="exhibit-title">
                        <h3>${composer.name}</h3>
                        <div class="composer-era">
                            <span>${mainEra}</span>
                            <span style="color: #666;">•</span>
                            <span>${composer.records.length} 次拜访</span>
                        </div>
                    </div>
                </div>
                
                <div class="exhibit-stats">
                    <div class="exhibit-stat">
                        <div class="exhibit-stat-number">${composer.works.size}</div>
                        <div class="exhibit-stat-label">作品数量</div>
                    </div>
                    <div class="exhibit-stat">
                        <div class="exhibit-stat-number">${composer.moods.size}</div>
                        <div class="exhibit-stat-label">情绪种类</div>
                    </div>
                    <div class="exhibit-stat">
                        <div class="exhibit-stat-number">${Math.round(composer.totalDuration / 60)}</div>
                        <div class="exhibit-stat-label">聆听时长(小时)</div>
                    </div>
                    <div class="exhibit-stat">
                        <div class="exhibit-stat-number">${composer.avgScore.toFixed(1)}</div>
                        <div class="exhibit-stat-label">平均评分</div>
                    </div>
                </div>
                
                <div class="exploration-progress">
                    <div class="progress-info">
                        <span class="progress-label">展厅探索进度</span>
                        <span class="progress-percentage">${explorationProgress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${explorationProgress}%"></div>
                    </div>
                </div>
                
                <div class="exhibit-works">
                    <h4>🎵 代表作品</h4>
                    <div class="works-list">
                        ${Array.from(composer.works).slice(0, 3).map(work => {
                            const workRecords = composer.records.filter(r => r.piece === work);
                            const times = workRecords.length;
                            const isFavorite = workRecords.some(r => r.favorite);
                            
                            return `
                                <div class="work-item">
                                    <div class="work-name">${work}</div>
                                    <div class="work-meta">
                                        <div class="work-times">${times}次</div>
                                        ${isFavorite ? '<div class="work-favorite">★</div>' : ''}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                
                <div class="exhibit-footer" style="margin-top: 20px; font-size: 0.85rem; color: #888;">
                    最近拜访：${formattedDate} • 平均间隔：${avgInterval}天
                </div>
            </div>
        `;
    }).join('');
}

// 显示作曲家详细展厅
function showComposerExhibit(composerName) {
    // 这里可以扩展为显示单个作曲家的详细展厅
    alert(`即将展示 ${composerName} 的详细展厅（功能开发中）`);
}

// 渲染时代画廊
function renderEraGalleries() {
    const container = document.getElementById('eras-grid');
    const overviewContainer = document.getElementById('era-progress-overview');
    const museumData = calculateMuseumData();
    
    if (museumData.eraProgress.length === 0) {
        container.innerHTML = `
            <div class="empty-exhibit">
                <div class="empty-icon">🕰️</div>
                <div class="empty-text">还没有时代画廊</div>
                <div class="empty-subtext">记录不同音乐时期的作品来创建画廊</div>
            </div>
        `;
        
        overviewContainer.innerHTML = `
            <div style="text-align: center; color: #666; padding: 30px;">
                开始探索不同音乐时期来创建时代画廊
            </div>
        `;
        return;
    }
    
    // 计算总进度
    const totalProgress = museumData.eraProgress.reduce((sum, era) => sum + era.progress, 0) / museumData.eraProgress.length;
    
    // 渲染进度概览
    overviewContainer.innerHTML = `
        <div class="progress-overview">
            <div class="progress-chart">
                <svg class="progress-ring" width="120" height="120">
                    <circle class="progress-ring-bg" cx="60" cy="60" r="54" />
                    <circle class="progress-ring-fill" cx="60" cy="60" r="54" 
                            stroke-dashoffset="${283 - (283 * totalProgress / 100)}" />
                </svg>
                <div class="progress-text">
                    <div class="progress-percent">${Math.round(totalProgress)}%</div>
                    <div class="progress-label">整体进度</div>
                </div>
            </div>
            <div style="flex: 1;">
                <h4 style="color: #fff; margin-bottom: 10px;">时代探索总览</h4>
                <p style="color: #aaa; line-height: 1.6; font-size: 0.95rem;">
                    已探索 ${museumData.eraProgress.length} 个音乐时期
                    <br>总计 ${museumData.eraProgress.reduce((sum, era) => sum + era.records.length, 0)} 次跨时代聆听
                </p>
            </div>
        </div>
    `;
    
    // 渲染各个时代画廊
    container.innerHTML = museumData.eraProgress.map(era => {
        const eraInfo = MUSIC_ERAS.find(e => e.name === era.name) || { icon: '🎵', yearStart: 0, yearEnd: 0 };
        const uniqueComposers = new Set(era.records.map(r => r.composer)).size;
        const totalDuration = era.records.reduce((sum, r) => sum + (r.duration || 0), 0);
        
        return `
            <div class="era-gallery">
                <div class="gallery-header">
                    <div class="era-icon">${eraInfo.icon}</div>
                    <div class="gallery-title">
                        <h3>${era.name}</h3>
                        <div class="era-period">
                            ${eraInfo.yearStart}-${eraInfo.yearEnd}年
                        </div>
                    </div>
                </div>
                
                <div class="exhibit-stats">
                    <div class="exhibit-stat">
                        <div class="exhibit-stat-number">${era.records.length}</div>
                        <div class="exhibit-stat-label">聆听记录</div>
                    </div>
                    <div class="exhibit-stat">
                        <div class="exhibit-stat-number">${uniqueComposers}</div>
                        <div class="exhibit-stat-label">作曲家</div>
                    </div>
                    <div class="exhibit-stat">
                        <div class="exhibit-stat-number">${Math.round(totalDuration / 60)}</div>
                        <div class="exhibit-stat-label">时长(小时)</div>
                    </div>
                    <div class="exhibit-stat">
                        <div class="exhibit-stat-number">${era.progress}%</div>
                        <div class="exhibit-stat-label">画廊进度</div>
                    </div>
                </div>
                
                <div class="exploration-progress">
                    <div class="progress-info">
                        <span class="progress-label">时代探索进度</span>
                        <span class="progress-percentage">${era.progress}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${era.progress}%"></div>
                    </div>
                </div>
                
                <div class="exhibit-works">
                    <h4>🎵 代表作曲家</h4>
                    <div class="works-list">
                        ${Array.from(new Set(era.records.map(r => r.composer))).slice(0, 3).map(composer => {
                            const composerRecords = era.records.filter(r => r.composer === composer);
                            const times = composerRecords.length;
                            
                            return `
                                <div class="work-item">
                                    <div class="work-name">${composer}</div>
                                    <div class="work-meta">
                                        <div class="work-times">${times}次</div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 渲染聆听足迹走廊
function renderTimelineCorridor(range) {
    const container = document.getElementById('timeline-corridor');
    if (!container) return;
    
    let filteredRecords = [...listeningHistory];
    
    // 根据范围筛选记录
    if (range !== 'all') {
        const now = new Date();
        filteredRecords = listeningHistory.filter(record => {
            const recordDate = new Date(record.date);
            
            if (range === 'year') {
                const startOfYear = new Date(now.getFullYear(), 0, 1);
                return recordDate >= startOfYear;
            } else if (range === 'month') {
                const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                return recordDate >= startOfMonth;
            }
            return true;
        });
    }
    
    if (filteredRecords.length === 0) {
        container.innerHTML = `
            <div class="empty-exhibit">
                <div class="empty-icon">👣</div>
                <div class="empty-text">还没有聆听足迹</div>
                <div class="empty-subtext">开始记录你的古典乐聆听旅程</div>
            </div>
        `;
        return;
    }
    
    // 按日期排序
    filteredRecords.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = `
        <div class="timeline-track"></div>
        <div class="timeline-items">
            ${filteredRecords.slice(0, 20).map(record => {
                const date = new Date(record.date);
                const formattedDate = date.toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                });
                
                return `
                    <div class="timeline-item">
                        <div class="timeline-dot"></div>
                        <div class="timeline-content">
                            <div class="timeline-date">${formattedDate}</div>
                            <div class="timeline-music">${record.composer} - ${record.piece}</div>
                            <div class="timeline-meta">
                                <div class="timeline-mood">${record.mood}</div>
                                ${record.era ? `<div class="timeline-era">${record.era}</div>` : ''}
                                ${record.genre ? `<div class="timeline-era">${record.genre}</div>` : ''}
                                ${record.duration ? `<div class="timeline-era">${record.duration}分钟</div>` : ''}
                            </div>
                            ${record.version ? `
                                <div style="color: #888; font-size: 0.9rem; margin-top: 10px;">
                                    版本：${record.version}
                                </div>
                            ` : ''}
                            ${record.favorite ? `
                                <div style="color: #FFC107; font-size: 0.9rem; margin-top: 10px;">
                                    ★ 个人收藏
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// 渲染个人收藏室
function renderFavoritesRoom() {
    const container = document.getElementById('favorites-room');
    const countElement = document.getElementById('favorites-count');
    const museumData = calculateMuseumData();
    
    if (museumData.favorites.length === 0) {
        container.innerHTML = `
            <div class="empty-exhibit">
                <div class="empty-icon">💎</div>
                <div class="empty-text">收藏室还是空的</div>
                <div class="empty-subtext">将特别喜爱的作品标记为收藏</div>
            </div>
        `;
        countElement.textContent = '0';
        return;
    }
    
    countElement.textContent = museumData.favorites.length;
    
    container.innerHTML = museumData.favorites.map(record => {
        const date = new Date(record.date);
        const formattedDate = date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // 计算星标评分显示
        const stars = record.score ? '★'.repeat(record.score) + '☆'.repeat(5 - record.score) : '☆☆☆☆☆';
        
        return `
            <div class="favorite-item">
                <div class="favorite-badge">珍藏品</div>
                <div class="favorite-header">
                    <div class="favorite-icon">${record.genre ? record.genre.charAt(0) : '🎵'}</div>
                    <div class="favorite-info">
                        <h3>${record.piece}</h3>
                        <div class="favorite-composer">${record.composer}</div>
                    </div>
                </div>
                
                <div class="favorite-stars">${stars}</div>
                
                <div style="color: #aaa; font-size: 0.9rem; line-height: 1.5;">
                    ${record.mood ? `<div style="margin-bottom: 5px;">💭 ${record.mood}</div>` : ''}
                    ${record.era ? `<div style="margin-bottom: 5px;">🕰️ ${record.era}时期</div>` : ''}
                    ${record.version ? `<div style="margin-bottom: 5px;">📀 ${record.version}</div>` : ''}
                    ${record.duration ? `<div style="margin-bottom: 5px;">⏱️ ${record.duration}分钟</div>` : ''}
                </div>
                
                <div class="favorite-date">收藏于 ${formattedDate}</div>
            </div>
        `;
    }).join('');
}

// 渲染里程碑展厅
function renderMilestonesHall() {
    const container = document.getElementById('milestones-hall');
    const countElement = document.getElementById('milestone-count');
    const museumData = calculateMuseumData();
    
    // 计算已解锁的里程碑
    const unlockedMilestones = MUSEUM_MILESTONES.filter(milestone => {
        if (milestone.requires <= 1) {
            // 特殊里程碑检查
            switch(milestone.id) {
                case 'first_listen':
                    return museumData.totalListens >= 1;
                case 'first_composer':
                    return museumData.composerCount >= 1;
                case 'first_era':
                    return museumData.eraCount >= 1;
                case 'museum_open':
                    return museumData.totalListens >= 15;
                case 'composer_hall':
                    return museumData.composerCount >= 5;
                case 'era_gallery':
                    return museumData.eraCount >= 3;
                case 'fifty_listens':
                    return museumData.totalListens >= 50;
                case 'century_listens':
                    return museumData.totalListens >= 100;
                case 'composer_expert':
                    return museumData.composerCount >= 15;
                case 'era_master':
                    return museumData.eraCount >= 7;
                case 'duration_master':
                    const totalHours = listeningHistory.reduce((sum, r) => sum + (r.duration || 0), 0) / 60;
                    return totalHours >= 100;
                case 'museum_complete':
                    return museumData.totalListens >= 500;
                default:
                    return false;
            }
        }
        return false;
    });
    
    countElement.textContent = unlockedMilestones.length;
    
    container.innerHTML = MUSEUM_MILESTONES.map(milestone => {
        const isUnlocked = unlockedMilestones.some(m => m.id === milestone.id);
        
        return `
            <div class="milestone-exhibit ${isUnlocked ? 'unlocked' : ''}">
                <div class="milestone-icon">${milestone.icon}</div>
                <div class="milestone-title">${milestone.title}</div>
                <div class="milestone-desc">${milestone.description}</div>
                
                ${isUnlocked ? `
                    <div class="milestone-date">已解锁</div>
                ` : `
                    <div class="milestone-locked">
                        <div class="milestone-lock-icon">🔒</div>
                        <div>需要 ${milestone.requires} 次聆听</div>
                    </div>
                `}
            </div>
        `;
    }).join('');
}

// 博物馆控制功能
let museumRotation = -15;
let museumZoom = 1;

function rotateMuseum(direction) {
    const building = document.querySelector('.museum-building');
    if (!building) return;
    
    if (direction === 'left') {
        museumRotation -= 15;
    } else {
        museumRotation += 15;
    }
    
    building.style.transform = `rotateY(${museumRotation}deg) scale(${museumZoom})`;
}

function zoomMuseum(action) {
    const building = document.querySelector('.museum-building');
    if (!building) return;
    
    if (action === 'in') {
        museumZoom = Math.min(museumZoom + 0.1, 1.5);
    } else {
        museumZoom = Math.max(museumZoom - 0.1, 0.5);
    }
    
    building.style.transform = `rotateY(${museumRotation}deg) scale(${museumZoom})`;
}

function resetMuseumView() {
    museumRotation = -15;
    museumZoom = 1;
    const building = document.querySelector('.museum-building');
    if (building) {
        building.style.transform = `rotateY(${museumRotation}deg) scale(${museumZoom})`;
    }
}

// 渲染博物馆页面
function renderMuseumPage() {
    renderMuseumStats();
    renderComposersHall();
}
