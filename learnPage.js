// ====== 学习路径系统核心逻辑 ======

// 计算学习进度
function calculateLearningProgress() {
    const progress = {
        completedPaths: [],
        inProgressPaths: [],
        notStartedPaths: [],
        totalKnowledgePoints: 0,
        totalLearningScore: 0,
        completedStagesCount: 0,
        totalStagesCount: 0,
        certificates: []
    };
    
    // 遍历所有学习路径
    Object.values(LEARNING_PATHS).forEach(path => {
        const pathProgress = calculatePathProgress(path);
        
        if (pathProgress.completed) {
            progress.completedPaths.push(pathProgress);
            progress.certificates.push({
                composer: path.composer,
                certificate: path.certificate,
                completedDate: pathProgress.completedDate,
                completedStages: path.stages.length
            });
        } else if (pathProgress.started) {
            progress.inProgressPaths.push(pathProgress);
        } else {
            progress.notStartedPaths.push(pathProgress);
        }
        
        progress.totalKnowledgePoints += pathProgress.completedKnowledgePoints;
        progress.totalLearningScore += pathProgress.completedScore;
        progress.completedStagesCount += pathProgress.completedStages;
        progress.totalStagesCount += path.stages.length;
    });
    
    return progress;
}

// 计算单个学习路径的进度
function calculatePathProgress(path) {
    const pathProgress = {
        composer: path.composer,
        icon: path.icon,
        color: path.color,
        period: path.period,
        description: path.description,
        stages: [],
        completedStages: 0,
        totalStages: path.stages.length,
        completedWorks: 0,
        totalWorks: 0,
        completedKnowledgePoints: 0,
        totalKnowledgePoints: path.stages.reduce((sum, stage) => sum + stage.knowledgePoints.length, 0),
        completedScore: 0,
        totalScore: path.stages.reduce((sum, stage) => sum + stage.scoreValue, 0),
        started: false,
        completed: false,
        completionPercentage: 0
    };
    
    // 计算每个阶段的进度
    path.stages.forEach(stage => {
        const stageProgress = calculateStageProgress(path.composer, stage);
        pathProgress.stages.push(stageProgress);
        
        if (stageProgress.completed) {
            pathProgress.completedStages++;
            pathProgress.completedWorks += stageProgress.completedWorks;
            pathProgress.completedKnowledgePoints += stage.knowledgePoints.length;
            pathProgress.completedScore += stage.scoreValue;
        }
        
        pathProgress.totalWorks += stage.requiredWorks.length;
    });
    
    // 计算总体进度
    pathProgress.completionPercentage = Math.round((pathProgress.completedStages / pathProgress.totalStages) * 100);
    pathProgress.started = pathProgress.completedStages > 0;
    pathProgress.completed = pathProgress.completedStages === pathProgress.totalStages-1;
    
    if (pathProgress.completed) {
        // 如果完成，记录完成日期（取最后一部作品聆听日期）
        const completedStages = pathProgress.stages.filter(stage => stage.completed);
        if (completedStages.length > 0) {
            const lastStage = completedStages[completedStages.length - 1];
            if (lastStage.completedWorksList.length > 0) {
                // 获取最后一部作品的聆听日期
                const lastWork = lastStage.completedWorksList[lastStage.completedWorksList.length - 1];
                const workRecord = listeningHistory.find(record => 
                    record.composer === path.composer && 
                    record.piece === lastWork.name
                );
                if (workRecord) {
                    pathProgress.completedDate = workRecord.date;
                }
            }
        }
    }
    
    return pathProgress;
}

// 计算单个阶段的进度
function calculateStageProgress(composer, stage) {
    const stageProgress = {
        name: stage.name,
        description: stage.description,
        icon: stage.icon,
        requiredWorks: stage.requiredWorks,
        completedWorksList: [],
        completedWorks: 0,
        totalWorks: stage.requiredWorks.length,
        knowledgePoints: stage.knowledgePoints,
        completionRequirement: stage.completionRequirement,
        completed: false,
        completionPercentage: 0
    };
    
    // 检查哪些作品已经听过
    stage.requiredWorks.forEach(work => {
        const hasListened = listeningHistory.some(record => 
            record.composer === composer && 
            record.piece === work.name
        );
        
        if (hasListened) {
            stageProgress.completedWorks++;
            stageProgress.completedWorksList.push({
                name: work.name,
                type: work.type,
                // 可以添加更多信息，如聆听日期等
            });
        }
    });
    
    // 检查是否完成该阶段
    stageProgress.completed = stageProgress.completedWorks >= stage.completionRequirement;
    stageProgress.completionPercentage = Math.round((stageProgress.completedWorks / stageProgress.totalWorks) * 100);
    
    return stageProgress;
}

// 计算学习成就进度
function calculateLearningAchievementsProgress(learningProgress) {
    const achievementsProgress = LEARNING_ACHIEVEMENTS.map(achievement => {
        let unlocked = false;
        
        // 根据成就条件判断是否解锁
        if (achievement.id === "first_path_complete") {
            unlocked = achievement.condition(learningProgress.completedPaths.length);
        } else if (achievement.id === "three_paths_complete") {
            unlocked = achievement.condition(learningProgress.completedPaths.length);
        } else if (achievement.id === "master_scholar") {
            unlocked = achievement.condition(learningProgress.completedPaths.length);
        } else if (achievement.id === "baroque_master") {
            // 计算巴洛克时期完成的路径
            const baroquePaths = learningProgress.completedPaths.filter(path => 
                path.period === "巴洛克"
            ).length;
            unlocked = achievement.condition({ "巴洛克": baroquePaths });
        } else if (achievement.id === "symphony_expert") {
            // 计算交响曲数量
            const symphonyCount = listeningHistory.filter(record => 
                record.genre === "交响曲"
            ).length;
            unlocked = achievement.condition({ symphonyCount });
        }
        
        return {
            ...achievement,
            unlocked
        };
    });
    
    return achievementsProgress;
}

// 渲染学习路径页面
function renderLearningPage() {
    const learningProgress = calculateLearningProgress();
    const achievementsProgress = calculateLearningAchievementsProgress(learningProgress);
    
    // 更新概览统计
    updateLearningOverview(learningProgress);
    
    // 更新知识树
    updateKnowledgeTree(learningProgress);
    
    // 更新学习路径列表
    updateLearningPathsList(learningProgress);
    
    // 更新学习成就
    updateLearningAchievements(achievementsProgress);
    
    // 更新证书列表
    updateCertificatesList(learningProgress);
    
    // 添加筛选功能
    setupLearningFilters(learningProgress);
}

// 更新学习概览
function updateLearningOverview(progress) {
    document.getElementById('completed-paths').textContent = progress.completedPaths.length;
    document.getElementById('in-progress-paths').textContent = progress.inProgressPaths.length;
    document.getElementById('total-knowledge').textContent = progress.totalKnowledgePoints;
    document.getElementById('learning-score').textContent = progress.totalLearningScore;
}

// 更新知识树
// 更新知识树
function updateKnowledgeTree(progress) {
    const container = document.getElementById('knowledge-tree');
    
    if (progress.completedPaths.length === 0 && progress.inProgressPaths.length === 0) {
        container.innerHTML = `
            <div class="empty-tree">
                <div class="empty-tree-icon">🌱</div>
                <div class="empty-tree-text">你的知识树还未生长</div>
                <div class="empty-tree-subtext">开始学习路径，让知识树生长吧！</div>
                <button class="start-learning-btn" onclick="startFirstPath()">开始第一个学习路径</button>
            </div>
        `;
        return;
    }
    
    // 计算知识树的健康度（基于完成路径的比例）
    const totalPaths = progress.completedPaths.length + progress.inProgressPaths.length;
    const completionRate = progress.completedPaths.length / totalPaths;
    
    // 根据完成率决定树的茂盛程度
    const treeHealth = completionRate > 0.7 ? "lush" : 
                      completionRate > 0.3 ? "healthy" : "young";
    
    // 创建知识树HTML
    let treeHTML = `
        <div class="tree-health-indicator ${treeHealth}">
            <div class="health-text">知识树状态：${getHealthText(treeHealth)}</div>
            <div class="progress-bar">
                <div class="progress-fill" style="width: ${completionRate * 100}%"></div>
            </div>
        </div>
        
        <div class="tree-visualization">
            <div class="tree-base ${treeHealth}"></div>
            <div class="tree-trunk ${treeHealth}">
                <div class="tree-rings">
                    <div class="ring ring-1"></div>
                    <div class="ring ring-2"></div>
                    <div class="ring ring-3"></div>
                </div>
            </div>
            <div class="tree-branches-container">
    `;
    
    // 为每个完成的路径创建一个树枝
    const allPaths = [
        ...progress.completedPaths.map(p => ({...p, status: 'completed'})),
        ...progress.inProgressPaths.map(p => ({...p, status: 'inProgress'}))
    ];
    
    const maxBranches = 8; // 最多显示8个树枝
    const pathsToShow = allPaths.slice(0, maxBranches);
    
    // 计算树枝分布的角度（不均匀分布更自然）
    const angles = [];
    for (let i = 0; i < pathsToShow.length; i++) {
        // 基础角度分布
        let angle;
        if (pathsToShow.length <= 4) {
            angle = i * (360 / pathsToShow.length);
        } else {
            // 不规则分布，让树看起来更自然
            const baseAngle = 360 / pathsToShow.length;
            angle = i * baseAngle + (Math.random() * 15 - 7.5); // ±7.5度随机偏移
        }
        angles.push(angle);
    }
    
    pathsToShow.forEach((path, index) => {
        const angle = angles[index];
        const isCompleted = path.status === 'completed';
        const progressPercentage = path.progress || 0;
        const branchLength = isCompleted ? 100 : 70 + (progressPercentage * 30); // 根据进度调整树枝长度
        
        treeHTML += `
            <div class="tree-branch-wrapper" style="transform: rotate(${angle}deg);">
                <div class="tree-branch ${path.status}" 
                     style="height: ${branchLength}px; 
                            --branch-color: ${path.color};
                            --leaf-color: ${adjustColor(path.color, 20)};">
                    <div class="branch-line"></div>
                    <div class="leaf-cluster" 
                         onclick="showPathInfo('${path.composer}', '${path.status}', ${progressPercentage})">
                        <div class="branch-leaf ${path.status}" 
                             style="background: ${path.color};
                                    ${isCompleted ? 'animation: leafGlow 2s infinite alternate;' : ''}">
                            <div class="leaf-icon">${path.icon}</div>
                            ${!isCompleted ? `
                                <div class="leaf-progress-ring">
                                    <svg viewBox="0 0 36 36">
                                        <path d="M18 2.0845
                                            a 15.9155 15.9155 0 0 1 0 31.831
                                            a 15.9155 15.9155 0 0 1 0 -31.831"
                                            fill="none"
                                            stroke="${path.color}"
                                            stroke-width="3"
                                            stroke-dasharray="${progressPercentage * 100}, 100"/>
                                    </svg>
                                </div>
                            ` : ''}
                        </div>
                        <div class="leaf-falling ${isCompleted ? 'active' : ''}" style="border-color: ${path.color};"></div>
                    </div>
                </div>
                <div class="leaf-info" style="color: ${path.color};">
                    <div class="composer-name">${path.composer}</div>
                    <div class="path-status ${path.status}">
                        ${path.status === 'completed' ? '✓ 已完成' : `进行中 ${Math.round(progressPercentage * 100)}%`}
                    </div>
                </div>
            </div>
        `;
    });
    
    treeHTML += `
            </div>
        </div>
        
        <div class="tree-stats">
            <div class="stat-item">
                <div class="stat-number">${progress.completedPaths.length}</div>
                <div class="stat-label">已掌握</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${progress.inProgressPaths.length}</div>
                <div class="stat-label">学习中</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${totalPaths}</div>
                <div class="stat-label">总计</div>
            </div>
        </div>
    `;
    
    // 添加更多路径提示
    if (allPaths.length > maxBranches) {
        treeHTML += `
            <div class="tree-more-paths" onclick="showAllPaths()">
                <span class="more-icon">🌿</span>
                <span>还有 ${allPaths.length - maxBranches} 个学习路径</span>
                <span class="more-arrow">→</span>
            </div>
        `;
    }
    
    container.innerHTML = treeHTML;
    
    // 添加动画样式
    addKnowledgeTreeStyles();
    
    // 添加叶子落下的动画
    setTimeout(() => {
        const fallingLeaves = container.querySelectorAll('.leaf-falling.active');
        fallingLeaves.forEach(leaf => {
            leaf.style.animationDelay = `${Math.random() * 2}s`;
            leaf.style.animationDuration = `${3 + Math.random() * 2}s`;
        });
    }, 1000);
}

// 辅助函数：调整颜色亮度
function adjustColor(color, percent) {
    // 简化版颜色调整，实际使用时可以更完善
    return color;
}

// 辅助函数：获取健康度文本
function getHealthText(health) {
    switch(health) {
        case 'lush': return '枝繁叶茂';
        case 'healthy': return '健康成长';
        case 'young': return '正在生长';
        default: return '健康成长';
    }
}

// 添加知识树样式
function addKnowledgeTreeStyles() {
    const styleId = 'knowledge-tree-styles';
    if (document.getElementById(styleId)) return;
    
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
        .tree-health-indicator {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
            padding: 10px;
            margin-bottom: 20px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .tree-health-indicator.lush .progress-fill {
            background: linear-gradient(90deg, #4CAF50, #8BC34A);
        }
        
        .tree-health-indicator.healthy .progress-fill {
            background: linear-gradient(90deg, #FF9800, #FFC107);
        }
        
        .tree-health-indicator.young .progress-fill {
            background: linear-gradient(90deg, #2196F3, #03A9F4);
        }
        
        .progress-bar {
            height: 6px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 3px;
            margin-top: 8px;
            overflow: hidden;
        }
        
        .progress-fill {
            height: 100%;
            transition: width 1s ease;
            border-radius: 3px;
        }
        
        .tree-visualization {
            position: relative;
            height: 400px;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        
        .tree-base {
            width: 60px;
            height: 20px;
            background: #8B4513;
            border-radius: 10px;
            position: absolute;
            bottom: 0;
            z-index: 1;
        }
        
        .tree-base.lush { background: #654321; }
        .tree-base.healthy { background: #8B4513; }
        .tree-base.young { background: #A0522D; }
        
        .tree-trunk {
            width: 20px;
            height: 150px;
            background: linear-gradient(to right, #8B4513, #A0522D, #8B4513);
            position: absolute;
            bottom: 20px;
            z-index: 2;
            border-radius: 10px;
        }
        
        .tree-trunk.lush {
            height: 180px;
            background: linear-gradient(to right, #654321, #8B4513, #654321);
        }
        
        .tree-rings {
            position: absolute;
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 10px 0;
        }
        
        .ring {
            width: 100%;
            height: 2px;
            background: rgba(0, 0, 0, 0.3);
            margin: 5px 0;
        }
        
        .tree-branches-container {
            position: relative;
            width: 100%;
            height: 100%;
        }
        
        .tree-branch-wrapper {
            position: absolute;
            top: 20px;
            left: 50%;
            transform-origin: bottom center;
            display: flex;
            flex-direction: column;
            align-items: center;
            z-index: 3;
        }
        
        .tree-branch {
            position: relative;
            width: 6px;
            background: linear-gradient(to bottom, var(--branch-color), #8B4513);
            border-radius: 3px;
            transform-origin: bottom center;
            animation: branchGrow 1s ease-out;
        }
        
        .tree-branch.completed {
            background: linear-gradient(to bottom, var(--branch-color), #654321);
        }
        
        .branch-line {
            position: absolute;
            top: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 2px;
            height: 100%;
            background: rgba(255, 255, 255, 0.3);
        }
        
        .leaf-cluster {
            position: absolute;
            top: 0;
            left: 50%;
            transform: translate(-50%, -50%);
            cursor: pointer;
            transition: transform 0.3s ease;
        }
        
        .leaf-cluster:hover {
            transform: translate(-50%, -50%) scale(1.2);
        }
        
        .branch-leaf {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            transition: all 0.3s ease;
        }
        
        .branch-leaf:hover {
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
            transform: translateY(-5px);
        }
        
        .leaf-icon {
            font-size: 20px;
            filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.3));
        }
        
        .leaf-progress-ring {
            position: absolute;
            top: -5px;
            left: -5px;
            right: -5px;
            bottom: -5px;
        }
        
        .leaf-progress-ring svg {
            width: 100%;
            height: 100%;
        }
        
        .leaf-falling {
            position: absolute;
            top: 100%;
            left: 50%;
            width: 10px;
            height: 10px;
            border-radius: 50%;
            border: 2px solid;
            opacity: 0;
        }
        
        .leaf-falling.active {
            animation: leafFall 3s linear infinite;
        }
        
        .leaf-info {
            margin-top: 60px;
            text-align: center;
            min-width: 80px;
            opacity: 0;
            transform: translateY(-10px);
            transition: all 0.3s ease;
        }
        
        .tree-branch-wrapper:hover .leaf-info {
            opacity: 1;
            transform: translateY(0);
        }
        
        .composer-name {
            font-weight: bold;
            font-size: 12px;
            margin-bottom: 2px;
        }
        
        .path-status {
            font-size: 10px;
            opacity: 0.8;
        }
        
        .path-status.completed {
            color: #4CAF50;
        }
        
        .path-status.inProgress {
            color: #FF9800;
        }
        
        .tree-stats {
            display: flex;
            justify-content: space-around;
            margin-top: 30px;
            padding: 15px;
            background: rgba(255, 255, 255, 0.05);
            border-radius: 10px;
        }
        
        .stat-item {
            text-align: center;
        }
        
        .stat-number {
            font-size: 24px;
            font-weight: bold;
            color: #6c63ff;
        }
        
        .stat-label {
            font-size: 12px;
            opacity: 0.8;
            margin-top: 4px;
        }
        
        .tree-more-paths {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            margin-top: 20px;
            padding: 10px;
            background: rgba(108, 99, 255, 0.1);
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        
        .tree-more-paths:hover {
            background: rgba(108, 99, 255, 0.2);
            transform: translateX(5px);
        }
        
        .more-icon {
            font-size: 20px;
        }
        
        .more-arrow {
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        
        .tree-more-paths:hover .more-arrow {
            opacity: 1;
        }
        
        .start-learning-btn {
            margin-top: 15px;
            padding: 8px 20px;
            background: linear-gradient(135deg, #6c63ff, #8a84ff);
            color: white;
            border: none;
            border-radius: 20px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s ease;
        }
        
        .start-learning-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(108, 99, 255, 0.4);
        }
        
        @keyframes branchGrow {
            from {
                height: 0;
                opacity: 0;
            }
            to {
                opacity: 1;
            }
        }
        
        @keyframes leafFall {
            0% {
                opacity: 0;
                transform: translateY(0) rotate(0deg);
            }
            10% {
                opacity: 1;
            }
            100% {
                opacity: 0;
                transform: translateY(200px) rotate(360deg);
            }
        }
        
        @keyframes leafGlow {
            0% {
                box-shadow: 0 4px 15px var(--branch-color);
            }
            100% {
                box-shadow: 0 8px 30px var(--branch-color);
            }
        }
    `;
    
    document.head.appendChild(style);
}

// 示例的点击处理函数（需要你在实际项目中实现）
function showPathInfo(composer, status, progress) {
    alert(`作曲家: ${composer}\n状态: ${status}\n进度: ${Math.round(progress * 100)}%`);
}

function showAllPaths() {
    alert('显示所有路径');
}

function startFirstPath() {
    alert('开始第一个学习路径');
}

// 更新学习路径列表
function updateLearningPathsList(progress) {
    const container = document.getElementById('paths-grid');
    const allPaths = [...progress.completedPaths, ...progress.inProgressPaths, ...progress.notStartedPaths];
    
    container.innerHTML = allPaths.map(path => {
        const statusClass = path.completed ? 'completed' : path.started ? 'in-progress' : '';
        
        return `
            <div class="path-card ${statusClass}" 
                 style="--path-color: ${path.color}"
                 onclick="showPathDetail('${path.composer}')">
                <div class="path-card-header">
                    <div class="path-icon" style="background: linear-gradient(135deg, ${path.color}, rgba(255, 255, 255, 0.1))">
                        ${path.icon}
                    </div>
                    <div class="path-info">
                        <div class="path-composer">${path.composer}</div>
                        <div class="path-period">${path.period}</div>
                        <div class="path-description">${path.description}</div>
                    </div>
                </div>
                
                <div class="path-progress">
                    <div class="progress-info">
                        <div class="progress-text">
                            ${path.completedStages} / ${path.totalStages} 阶段
                        </div>
                        <div class="progress-percentage">${path.completionPercentage}%</div>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${path.completionPercentage}%"></div>
                    </div>
                </div>
                
                <div class="path-stages">
                    ${path.stages.slice(0, 3).map(stage => `
                        <div class="path-stage ${stage.completed ? 'completed' : ''}">
                            <div class="stage-icon">${stage.icon}</div>
                            <div class="stage-info">
                                <div class="stage-name">${stage.name}</div>
                                <div class="stage-description">${stage.description}</div>
                            </div>
                            <div class="stage-status ${stage.completed ? 'completed' : 'in-progress'}">
                                ${stage.completed ? '✓' : `${stage.completedWorks}/${stage.totalWorks}`}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
}

// 更新学习成就
function updateLearningAchievements(achievements) {
    const container = document.getElementById('learning-achievements-grid');
    
    container.innerHTML = achievements.map(achievement => `
        <div class="learning-achievement-card ${achievement.unlocked ? 'unlocked' : 'locked'}">
            <div class="learning-achievement-icon">${achievement.icon}</div>
            <div class="learning-achievement-info">
                <div class="learning-achievement-name">${achievement.name}</div>
                <div class="learning-achievement-description">${achievement.description}</div>
            </div>
        </div>
    `).join('');
}

// 更新证书列表
function updateCertificatesList(progress) {
    const container = document.getElementById('certificates-grid');
    
    if (progress.certificates.length === 0) {
        container.innerHTML = `
            <div class="empty-certificates">
                <div class="empty-certificates-icon">🎓</div>
                <div class="empty-certificates-text">暂无证书</div>
                <div class="empty-certificates-subtext">完成学习路径可获得证书</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = progress.certificates.map(cert => `
        <div class="certificate-card" onclick="showCertificate('${cert.composer}')">
            <div class="certificate-icon">${cert.certificate.icon}</div>
            <div class="certificate-name">${cert.certificate.name}</div>
            <div class="certificate-description">${cert.certificate.description}</div>
            <div class="certificate-date">
                完成于 ${new Date(cert.completedDate).toLocaleDateString('zh-CN')}
            </div>
        </div>
    `).join('');
}

// 设置学习路径筛选
function setupLearningFilters(progress) {
    const filterButtons = document.querySelectorAll('.paths-filter .filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // 移除所有激活状态
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // 激活当前按钮
            this.classList.add('active');
            
            // 筛选学习路径
            const filter = this.dataset.filter;
            filterLearningPaths(filter, progress);
        });
    });
}

// 筛选学习路径
function filterLearningPaths(filter, progress) {
    const allPaths = [...progress.completedPaths, ...progress.inProgressPaths, ...progress.notStartedPaths];
    let filteredPaths;
    
    switch(filter) {
        case 'completed':
            filteredPaths = progress.completedPaths;
            break;
        case 'in-progress':
            filteredPaths = progress.inProgressPaths;
            break;
        case 'not-started':
            filteredPaths = progress.notStartedPaths;
            break;
        default:
            filteredPaths = allPaths;
    }
    
    const container = document.getElementById('paths-grid');
    container.innerHTML = filteredPaths.map(path => {
        const statusClass = path.completed ? 'completed' : path.started ? 'in-progress' : '';
        
        return `
            <div class="path-card ${statusClass}" 
                 style="--path-color: ${path.color}"
                 onclick="showPathDetail('${path.composer}')">
                <div class="path-card-header">
                    <div class="path-icon" style="background: linear-gradient(135deg, ${path.color}, rgba(255, 255, 255, 0.1))">
                        ${path.icon}
                    </div>
                    <div class="path-info">
                        <div class="path-composer">${path.composer}</div>
                        <div class="path-period">${path.period}</div>
                        <div class="path-description">${path.description}</div>
                    </div>
                </div>
                
                <div class="path-progress">
                    <div class="progress-info">
                        <div class="progress-text">
                            ${path.completedStages} / ${path.totalStages} 阶段
                        </div>
                        <div class="progress-percentage">${path.completionPercentage}%</div>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${path.completionPercentage}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 显示学习路径详情 - 深色主题游戏化关卡流程图形式
function showPathDetail(composerName) {
    const path = LEARNING_PATHS[composerName];
    if (!path) return;
    
    const pathProgress = calculatePathProgress(path);
    window.currentPath = path; // 存储当前路径以便其他函数使用
    
    // 生成游戏化详情HTML
    let detailHTML = `
        <div class="path-detail-game dark-theme">
            <!-- 顶部路径信息卡片 -->
            <div class="path-game-header">
                <div class="path-game-banner" style="background: linear-gradient(135deg, ${hexToRgba(path.color, 0.2)} 0%, ${hexToRgba(darkenColor(path.color, 20), 0.15)} 100%); border: 1px solid ${hexToRgba(path.color, 0.3)};">
                    <div class="path-game-icon-wrapper">
                        <div class="path-game-icon" style="background: radial-gradient(circle at 30% 30%, ${path.color}, ${darkenColor(path.color, 30)}); box-shadow: 0 8px 32px ${hexToRgba(path.color, 0.4)};">
                            ${path.icon}
                        </div>
                    </div>
                    <div class="path-game-meta">
                        <h2 class="path-game-title">${path.composer}</h2>
                        <div class="path-game-subtitle">${path.period}</div>
                        <div class="path-game-description">${path.description}</div>
                        
                        <!-- 进度统计 -->
                        <div class="path-game-stats">
                            <div class="stat-badge" style="background: linear-gradient(135deg, ${hexToRgba(path.color, 0.2)}, ${hexToRgba(darkenColor(path.color, 20), 0.1)}); border: 1px solid ${hexToRgba(path.color, 0.2)};">
                                <div class="stat-icon">📊</div>
                                <div class="stat-info">
                                    <div class="stat-value">${pathProgress.completionPercentage}%</div>
                                    <div class="stat-label">总体进度</div>
                                </div>
                            </div>
                            <div class="stat-badge" style="background: linear-gradient(135deg, ${hexToRgba('#4CAF50', 0.2)}, ${hexToRgba('#2E7D32', 0.1)}); border: 1px solid ${hexToRgba('#4CAF50', 0.2)};">
                                <div class="stat-icon">🎵</div>
                                <div class="stat-info">
                                    <div class="stat-value">${pathProgress.completedWorks}/${pathProgress.totalWorks}</div>
                                    <div class="stat-label">作品完成</div>
                                </div>
                            </div>
                            <div class="stat-badge" style="background: linear-gradient(135deg, ${hexToRgba('#2196F3', 0.2)}, ${hexToRgba('#0D47A1', 0.1)}); border: 1px solid ${hexToRgba('#2196F3', 0.2)};">
                                <div class="stat-icon">📚</div>
                                <div class="stat-info">
                                    <div class="stat-value">${pathProgress.completedKnowledgePoints}/${pathProgress.totalKnowledgePoints}</div>
                                    <div class="stat-label">知识点</div>
                                </div>
                            </div>
                            <div class="stat-badge" style="background: linear-gradient(135deg, ${hexToRgba('#FF9800', 0.2)}, ${hexToRgba('#EF6C00', 0.1)}); border: 1px solid ${hexToRgba('#FF9800', 0.2)};">
                                <div class="stat-icon">⭐</div>
                                <div class="stat-info">
                                    <div class="stat-value">${pathProgress.completedScore}</div>
                                    <div class="stat-label">学习分数</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- 游戏化关卡流程图 -->
            <div class="game-map-container">
                <div class="game-map-title">
                    <h3>🎮 学习关卡地图</h3>
                    <div class="map-progress">
                        <div class="progress-track">
                            <div class="progress-fill" style="width: ${pathProgress.completionPercentage}%; background: linear-gradient(90deg, ${path.color}, ${lightenColor(path.color, 30)});"></div>
                        </div>
                        <div class="progress-text">已解锁 ${pathProgress.completedStages}/${pathProgress.totalStages} 个关卡</div>
                    </div>
                </div>
                
                <div class="game-map">
                    <!-- 连接线容器 -->
                    <div class="stage-connectors">
                        ${path.stages.map((stage, index) => {
                            const stageProgress = pathProgress.stages[index];
                            const prevStageProgress = index > 0 ? pathProgress.stages[index-1] : null;
                            const isUnlocked = index === 0 || (prevStageProgress && prevStageProgress.completed);
                            const isCompleted = stageProgress.completed;
                            
                            if (index < path.stages.length - 1) {
                                let gradient = '';
                                if (isCompleted) {
                                    gradient = `linear-gradient(90deg, ${path.color}, ${lightenColor(path.color, 20)})`;
                                } else if (isUnlocked) {
                                    gradient = `linear-gradient(90deg, ${path.color}80, ${path.color}40)`;
                                }
                                
                                return `
                                    <div class="connector ${isCompleted ? 'completed' : isUnlocked ? 'unlocked' : 'locked'}" 
                                         style="left: ${(index * 25 + 12.5)}%; 
                                                ${gradient ? `background: ${gradient};` : ''}
                                                ${isCompleted ? `box-shadow: 0 0 15px ${hexToRgba(path.color, 0.5)};` : ''}">
                                    </div>
                                `;
                            }
                            return '';
                        }).join('')}
                    </div>
                    
                    <!-- 阶段节点（大关卡） -->
                    <div class="stage-nodes">
                        ${path.stages.map((stage, index) => {
                            const stageProgress = pathProgress.stages[index];
                            const prevStageProgress = index > 0 ? pathProgress.stages[index-1] : null;
                            const isUnlocked = index === 0 || (prevStageProgress && prevStageProgress.completed);
                            const isCompleted = stageProgress.completed;
                            const isInProgress = stageProgress.completedWorks > 0 && !stageProgress.completed;
                            const completionRate = stageProgress.totalWorks > 0 ? 
                                Math.round((stageProgress.completedWorks / stageProgress.totalWorks) * 100) : 0;
                            
                            let nodeClass = 'stage-node';
                            if (isCompleted) nodeClass += ' completed';
                            else if (isInProgress) nodeClass += ' in-progress';
                            else if (isUnlocked) nodeClass += ' unlocked';
                            else nodeClass += ' locked';
                            
                            // 生成小关卡（曲目）的预览
                            const worksPreview = stage.requiredWorks.slice(0, 3).map(work => {
                                const hasListened = stageProgress.completedWorksList.some(w => w.name === work.name);
                                return `
                                    <div class="mini-work ${hasListened ? 'completed' : ''}" title="${work.name}">
                                        ${hasListened ? '✓' : '♪'}
                                    </div>
                                `;
                            }).join('');
                            
                            const remainingWorks = stage.requiredWorks.length - 3;
                            
                            return `
                                <div class="${nodeClass}" data-stage-index="${index}" onclick="toggleStageDetail(${index})">
                                    <div class="node-badge" style="${isCompleted ? `background: radial-gradient(circle at 30% 30%, ${path.color}, ${darkenColor(path.color, 40)});` : ''}">
                                        <div class="node-number">${index + 1}</div>
                                        <div class="node-icon">${stage.icon}</div>
                                    </div>
                                    <div class="node-info">
                                        <div class="node-name">${stage.name}</div>
                                        
                                        <!-- 小关卡预览 -->
                                        <div class="mini-works-preview">
                                            ${worksPreview}
                                            ${remainingWorks > 0 ? `<div class="mini-work more">+${remainingWorks}</div>` : ''}
                                        </div>
                                        
                                        <div class="node-progress">
                                            <div class="progress-circle" data-percent="${completionRate}">
                                                <svg viewBox="0 0 36 36">
                                                    <path class="progress-circle-bg"
                                                        d="M18 2.0845
                                                            a 15.9155 15.9155 0 0 1 0 31.831
                                                            a 15.9155 15.9155 0 0 1 0 -31.831"
                                                        fill="none"
                                                        stroke="${hexToRgba(path.color, 0.2)}"
                                                        stroke-width="3"/>
                                                    <path class="progress-circle-fill"
                                                        d="M18 2.0845
                                                            a 15.9155 15.9155 0 0 1 0 31.831
                                                            a 15.9155 15.9155 0 0 1 0 -31.831"
                                                        fill="none"
                                                        stroke="${isCompleted ? lightenColor(path.color, 20) : path.color}"
                                                        stroke-width="3"
                                                        stroke-dasharray="0, 100"/>
                                                </svg>
                                                <span class="progress-text">${completionRate}%</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- 关卡状态指示器 -->
                                    <div class="node-status-indicator ${isCompleted ? 'completed' : isInProgress ? 'in-progress' : 'locked'}">
                                        ${isCompleted ? '✓' : isInProgress ? '▶' : '🔒'}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
            
            <!-- 关卡详情区域（初始隐藏，点击关卡后展开） -->
            <div class="stage-detail-container" id="stage-detail-container">
                <div class="stage-detail-placeholder">
                    <div class="placeholder-icon">🎵</div>
                    <div class="placeholder-text">点击上方关卡查看详情</div>
                    <div class="placeholder-hint">每个关卡包含多个曲目小关卡</div>
                </div>
            </div>
            
            <!-- 作品和知识点统计卡片 -->
            <div class="path-summary-cards">
                <div class="summary-card works-summary" style="background: linear-gradient(135deg, ${hexToRgba('#4CAF50', 0.1)} 0%, ${hexToRgba('#2E7D32', 0.05)} 100%); border: 1px solid ${hexToRgba('#4CAF50', 0.2)};">
                    <div class="summary-header">
                        <div class="summary-icon" style="background: linear-gradient(135deg, #4CAF50, #2E7D32);">🎵</div>
                        <h4>作品完成情况</h4>
                    </div>
                    <div class="summary-content">
                        <div class="works-breakdown">
                            ${path.stages.map((stage, index) => {
                                const stageProgress = pathProgress.stages[index];
                                const progressPercent = stageProgress.totalWorks > 0 ? 
                                    (stageProgress.completedWorks / stageProgress.totalWorks) * 100 : 0;
                                
                                return `
                                    <div class="works-stage">
                                        <div class="stage-name">${stage.name}</div>
                                        <div class="works-progress">
                                            <div class="progress-bar">
                                                <div class="progress-fill" 
                                                     style="width: ${progressPercent}%;
                                                            background: linear-gradient(90deg, ${path.color}, ${lightenColor(path.color, 30)});"></div>
                                            </div>
                                            <div class="works-count">${stageProgress.completedWorks}/${stageProgress.totalWorks}</div>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                        <div class="works-total">
                            <div class="total-label">总计完成</div>
                            <div class="total-value">${pathProgress.completedWorks}/${pathProgress.totalWorks} 首作品</div>
                        </div>
                    </div>
                </div>
                
                <div class="summary-card knowledge-summary" style="background: linear-gradient(135deg, ${hexToRgba('#2196F3', 0.1)} 0%, ${hexToRgba('#0D47A1', 0.05)} 100%); border: 1px solid ${hexToRgba('#2196F3', 0.2)};">
                    <div class="summary-header">
                        <div class="summary-icon" style="background: linear-gradient(135deg, #2196F3, #0D47A1);">📚</div>
                        <h4>知识点掌握</h4>
                    </div>
                    <div class="summary-content">
                        <div class="knowledge-list">
                            ${path.stages.flatMap((stage, stageIndex) => 
                                stage.knowledgePoints.map((point, pointIndex) => {
                                    const stageProgress = pathProgress.stages[stageIndex];
                                    const isCompleted = stageProgress.completed;
                                    return `
                                        <div class="knowledge-item ${isCompleted ? 'completed' : ''}">
                                            <div class="knowledge-checkbox ${isCompleted ? 'checked' : ''}" style="${isCompleted ? `background: linear-gradient(135deg, ${path.color}, ${darkenColor(path.color, 20)});` : ''}">
                                                ${isCompleted ? '✓' : ''}
                                            </div>
                                            <div class="knowledge-text">${point}</div>
                                            <div class="knowledge-badge" style="background: ${hexToRgba(path.color, 0.2)}; color: ${path.color};">${stage.name}</div>
                                        </div>
                                    `;
                                })
                            ).join('')}
                        </div>
                        <div class="knowledge-total">
                            <div class="total-label">总计掌握</div>
                            <div class="total-value">${pathProgress.completedKnowledgePoints}/${pathProgress.totalKnowledgePoints} 个知识点</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- 完成奖励区域 -->
            ${pathProgress.completed ? `
                <div class="completion-rewards" style="background: linear-gradient(135deg, ${hexToRgba(path.color, 0.15)} 0%, ${hexToRgba(darkenColor(path.color, 30), 0.1)} 100%); border: 1px solid ${hexToRgba(path.color, 0.3)};">
                    <div class="rewards-header">
                        <div class="rewards-icon">🏆</div>
                        <h3>学习路径已完成！</h3>
                    </div>
                    <div class="rewards-content">
                        <div class="reward-card" style="background: linear-gradient(135deg, ${hexToRgba(path.color, 0.2)}, ${hexToRgba(darkenColor(path.color, 20), 0.1)}); border: 1px solid ${hexToRgba(path.color, 0.3)};">
                            <div class="reward-icon" style="background: linear-gradient(135deg, ${path.color}, ${darkenColor(path.color, 20)});">⭐</div>
                            <div class="reward-info">
                                <div class="reward-title">成就解锁</div>
                                <div class="reward-desc">"${path.composer}大师"</div>
                            </div>
                        </div>
                        <div class="reward-card" style="background: linear-gradient(135deg, ${hexToRgba('#FF9800', 0.2)}, ${hexToRgba('#EF6C00', 0.1)}); border: 1px solid ${hexToRgba('#FF9800', 0.3)};">
                            <div class="reward-icon" style="background: linear-gradient(135deg, #FF9800, #EF6C00);">🎓</div>
                            <div class="reward-info">
                                <div class="reward-title">学习分数</div>
                                <div class="reward-desc">${pathProgress.completedScore} 分</div>
                            </div>
                        </div>
                        <div class="reward-card" style="background: linear-gradient(135deg, ${hexToRgba('#9C27B0', 0.2)}, ${hexToRgba('#6A1B9A', 0.1)}); border: 1px solid ${hexToRgba('#9C27B0', 0.3)};">
                            <div class="reward-icon" style="background: linear-gradient(135deg, #9C27B0, #6A1B9A);">📜</div>
                            <div class="reward-info">
                                <div class="reward-title">学习证书</div>
                                <div class="reward-desc">已完成所有关卡</div>
                            </div>
                        </div>
                    </div>
                    <button class="view-certificate-btn" onclick="showCertificate('${path.composer}')" style="background: linear-gradient(135deg, ${path.color}, ${darkenColor(path.color, 20)}); box-shadow: 0 8px 25px ${hexToRgba(path.color, 0.4)};">
                        <span class="btn-icon">📜</span>
                        查看证书
                    </button>
                </div>
            ` : `
                <div class="path-encouragement" style="background: linear-gradient(135deg, ${hexToRgba('#FF9800', 0.15)} 0%, ${hexToRgba('#EF6C00', 0.1)} 100%); border: 1px solid ${hexToRgba('#FF9800', 0.3)};">
                    <div class="encouragement-content">
                        <div class="encouragement-icon">🚀</div>
                        <div class="encouragement-text">
                            <h4>继续前进！</h4>
                            <p>你已完成了 ${pathProgress.completionPercentage}% 的学习内容，继续努力完成所有关卡吧！</p>
                            <div class="next-target">
                                下一个目标：完成"${path.stages[pathProgress.completedStages]?.name || '所有'}"关卡
                            </div>
                        </div>
                    </div>
                </div>
            `}
        </div>
    `;
    
    // 显示模态框
    document.getElementById('path-detail-content').innerHTML = detailHTML;
    document.getElementById('path-detail-modal').style.display = 'flex';
    
    // 初始化进度圈动画
    setTimeout(() => {
        initializeProgressCircles();
    }, 100);
}
// 显示关卡锁定消息
function showLockedMessage_(stageIndex) {
    // 这里可以显示一个提示消息，告诉用户需要完成前一关卡
    alert(`请先完成第 ${stageIndex} 关卡，才能解锁第 ${stageIndex + 1} 关卡！`);
}// 初始化进度圈动画
function initializeProgressCircles() {
    const circles = document.querySelectorAll('.progress-circle');
    circles.forEach(circle => {
        const percent = circle.getAttribute('data-percent');
        const fill = circle.querySelector('.progress-circle-fill');
        if (fill) {
            // 动画延迟，让页面加载后显示动画
            setTimeout(() => {
                fill.style.transition = 'stroke-dasharray 1.5s ease';
                fill.setAttribute('stroke-dasharray', `${percent}, 100`);
            }, 300);
        }
    });
}
// 切换关卡详情显示 - 显示大关卡及其小关卡地图
function toggleStageDetail(stageIndex) {
    const path = window.currentPath || LEARNING_PATHS[Object.keys(LEARNING_PATHS)[0]];
    const pathProgress = calculatePathProgress(path);
    const stage = path.stages[stageIndex];
    const stageProgress = pathProgress.stages[stageIndex];
    
    // 检查是否已解锁
    const prevStageProgress = stageIndex > 0 ? pathProgress.stages[stageIndex-1] : null;
    const isUnlocked = stageIndex === 0 || (prevStageProgress && prevStageProgress.completed);
    
    if (!isUnlocked) {
        showLockedMessage_(stageIndex);
        return;
    }
    
    // 计算小关卡（曲目）的进度
    const worksProgress = stage.requiredWorks.map(work => {
        const hasListened = stageProgress.completedWorksList.some(w => w.name === work.name);
        return { work, completed: hasListened };
    });
    
    // 生成关卡详情 - 包含小关卡地图
    const detailHTML = `
        <div class="stage-detail-expanded">
            <div class="stage-detail-header">
                <div class="stage-detail-icon" style="background: linear-gradient(135deg, ${path.color}, ${darkenColor(path.color, 20)});">${stage.icon}</div>
                <div class="stage-detail-info">
                    <h3 class="stage-detail-name">${stage.name}</h3>
                    <div class="stage-detail-description">${stage.description}</div>
                    <div class="stage-detail-progress">
                        <div class="progress-badge" style="background: linear-gradient(135deg, ${hexToRgba('#4CAF50', 0.2)}, ${hexToRgba('#2E7D32', 0.1)}); border: 1px solid ${hexToRgba('#4CAF50', 0.3)};">
                            <span class="badge-icon">🎵</span>
                            <span class="badge-text">${stageProgress.completedWorks}/${stage.totalWorks} 作品</span>
                        </div>
                        <div class="progress-badge" style="background: linear-gradient(135deg, ${hexToRgba(path.color, 0.2)}, ${hexToRgba(darkenColor(path.color, 20), 0.1)}); border: 1px solid ${hexToRgba(path.color, 0.3)};">
                            <span class="badge-icon">📊</span>
                            <span class="badge-text">${Math.round((stageProgress.completedWorks / stage.totalWorks) * 100)}% 完成</span>
                        </div>
                    </div>
                </div>
                <button class="close-detail-btn" onclick="closeStageDetail()">×</button>
            </div>
            
            <!-- 小关卡地图 -->
            <div class="mini-game-map-container">
                <h4 class="mini-map-title">
                    <span class="section-icon">🎵</span> 曲目关卡地图
                    <span class="mini-map-subtitle">完成每个曲目关卡解锁知识点</span>
                </h4>
                
                <div class="mini-game-map">
                    ${worksProgress.map((item, index) => {
                        const work = item.work;
                        const completed = item.completed;
                        const isCurrent = index === stageProgress.completedWorks;
                        const isLocked = index > stageProgress.completedWorks && !completed;
                        
                        let workClass = 'mini-work-node';
                        if (completed) workClass += ' completed';
                        else if (isCurrent) workClass += ' current';
                        else if (isLocked) workClass += ' locked';
                        else workClass += ' unlocked';
                        
                        // 知识点预览（每个曲目可能关联特定知识点）
                        const knowledgePreview = stage.knowledgePoints[index] || stage.knowledgePoints[0];
                        const truncatedKnowledge = knowledgePreview.length > 30 ? 
                            knowledgePreview.substring(0, 30) + '...' : knowledgePreview;
                        
                        return `
                            <div class="${workClass}" onclick="showWorkDetail(${stageIndex}, ${index})">
                                <div class="mini-work-badge">
                                    <div class="mini-work-number">${index + 1}</div>
                                    <div class="mini-work-icon">${completed ? '✓' : '♪'}</div>
                                </div>
                                <div class="mini-work-info">
                                    <div class="mini-work-name">${work.name}</div>
                                    <div class="mini-work-type">${work.type}</div>
                                    ${knowledgePreview ? `<div class="mini-work-knowledge" title="${knowledgePreview}">${truncatedKnowledge}</div>` : ''}
                                </div>
                                <div class="mini-work-status ${completed ? 'completed' : ''}">
                                    ${completed ? '已聆听' : isCurrent ? '进行中' : '待聆听'}
                                </div>
                                
                                <!-- 连接线（除了最后一个） -->
                                ${index < worksProgress.length - 1 ? `
                                    <div class="mini-connector ${completed ? 'completed' : ''}"></div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
            
            <div class="stage-detail-content">
                <div class="detail-section knowledge-section">
                    <h4><span class="section-icon">📚</span> 知识点</h4>
                    <div class="knowledge-grid">
                        ${stage.knowledgePoints.map((point, idx) => {
                            const isCompleted = stageProgress.completed;
                            return `
                                <div class="knowledge-game-card ${isCompleted ? 'completed' : ''}" style="${isCompleted ? `border-color: ${path.color}; background: ${hexToRgba(path.color, 0.05)};` : ''}">
                                    <div class="knowledge-game-number" style="${isCompleted ? `background: linear-gradient(135deg, ${path.color}, ${darkenColor(path.color, 20)});` : ''}">${idx + 1}</div>
                                    <div class="knowledge-game-text">${point}</div>
                                    <div class="knowledge-game-status ${isCompleted ? 'completed' : ''}" style="${isCompleted ? `background: linear-gradient(135deg, ${path.color}, ${darkenColor(path.color, 20)});` : ''}">
                                        ${isCompleted ? '已掌握' : '学习中'}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                
                <div class="detail-section stage-stats">
                    <h4><span class="section-icon">📊</span> 关卡统计</h4>
                    <div class="stats-grid">
                        <div class="stat-item-mini">
                            <div class="stat-mini-icon">🎵</div>
                            <div class="stat-mini-info">
                                <div class="stat-mini-value">${stageProgress.completedWorks}/${stage.totalWorks}</div>
                                <div class="stat-mini-label">曲目完成</div>
                            </div>
                        </div>
                        <div class="stat-item-mini">
                            <div class="stat-mini-icon">⏱️</div>
                            <div class="stat-mini-info">
                                <div class="stat-mini-value">${Math.round((stageProgress.completedWorks / stage.totalWorks) * 100)}%</div>
                                <div class="stat-mini-label">完成度</div>
                            </div>
                        </div>
                        <div class="stat-item-mini">
                            <div class="stat-mini-icon">⭐</div>
                            <div class="stat-mini-info">
                                <div class="stat-mini-value">${stageProgress.completedWorks * 10}</div>
                                <div class="stat-mini-label">可获得分数</div>
                            </div>
                        </div>
                        <div class="stat-item-mini">
                            <div class="stat-mini-icon">📚</div>
                            <div class="stat-mini-info">
                                <div class="stat-mini-value">${stage.knowledgePoints.length}</div>
                                <div class="stat-mini-label">知识点</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- 关卡行动按钮 -->
            <div class="stage-actions">
                ${stageProgress.completed ? `
                    <button class="stage-action-btn review-btn" onclick="reviewStage(${stageIndex})" style="background: linear-gradient(135deg, ${path.color}, ${darkenColor(path.color, 20)});">
                        <span class="btn-icon">🔁</span>
                        复习关卡
                    </button>
                ` : `
                    <button class="stage-action-btn start-btn" onclick="startStage(${stageIndex})" style="background: linear-gradient(135deg, #4CAF50, #2E7D32);">
                        <span class="btn-icon">▶</span>
                        ${stageProgress.completedWorks > 0 ? '继续学习' : '开始学习'}
                    </button>
                `}
                <button class="stage-action-btn materials-btn" onclick="showStageMaterials(${stageIndex})" style="background: linear-gradient(135deg, #2196F3, #0D47A1);">
                    <span class="btn-icon">📖</span>
                    学习材料
                </button>
            </div>
        </div>
    `;
    
    // 更新详情容器
    const container = document.getElementById('stage-detail-container');
    container.innerHTML = detailHTML;
    container.classList.add('expanded');
    
    // 滚动到详情区域
    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 辅助函数：显示曲目详情
function showWorkDetail(stageIndex, workIndex) {
    const path = window.currentPath;
    const stage = path.stages[stageIndex];
    const work = stage.requiredWorks[workIndex];
    
    // 这里可以打开一个模态框显示曲目详情
    alert(`曲目详情：\n\n名称：${work.name}\n类型：${work.type}\n\n点击确定开始聆听此曲目。`);
    
    // 在实际应用中，这里会触发播放音乐或显示详细信息的逻辑
    // playWork(composerName, stageIndex, workIndex);
}// 关闭关卡详情
function closeStageDetail() {
    const container = document.getElementById('stage-detail-container');
    container.classList.remove('expanded');
    setTimeout(() => {
        container.innerHTML = `
            <div class="stage-detail-placeholder">
                <div class="placeholder-icon">🎵</div>
                <div class="placeholder-text">点击上方关卡查看详情</div>
            </div>
        `;
    }, 300);
}

// 辅助函数：颜色转换
function hexToRgba(hex, alpha = 1) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// 辅助函数：加深颜色
function darkenColor(color, percent) {
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) - amt;
    const G = (num >> 8 & 0x00FF) - amt;
    const B = (num & 0x0000FF) - amt;
    
    return "#" + (
        0x1000000 +
        (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
        (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
        (B < 255 ? (B < 1 ? 0 : B) : 255)
    ).toString(16).slice(1);
}

// 辅助函数：变亮颜色
function lightenColor(color, percent) {
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    
    return "#" + (
        0x1000000 +
        (R > 255 ? 255 : R) * 0x10000 +
        (G > 255 ? 255 : G) * 0x100 +
        (B > 255 ? 255 : B)
    ).toString(16).slice(1);
}

// 显示证书
function showCertificate(composerName) {
    const path = LEARNING_PATHS[composerName];
    if (!path) return;
    
    const pathProgress = calculatePathProgress(path);
    
    if (!pathProgress.completed) {
        showMessage('尚未完成该学习路径', 'error');
        return;
    }
    
    const certificateHTML = `
        <div class="certificate-header">
            <div class="certificate-header-icon">${path.certificate.icon}</div>
            <h1 class="certificate-title">${path.certificate.name}</h1>
            <div class="certificate-subtitle">学习成就证书</div>
        </div>
        
        <div class="certificate-awarded">
            授予 <span>${getUserName()}</span>
        </div>
        
        <div class="certificate-body">
            <p class="certificate-description-full">
                已完成${path.composer}的完整学习路径，系统学习了${path.stages.length}个阶段的${pathProgress.totalWorks}部作品，掌握了${pathProgress.completedKnowledgePoints}个知识点。
            </p>
            <div class="certificate-date">
                完成日期：${new Date(pathProgress.completedDate).toLocaleDateString('zh-CN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                })}
            </div>
        </div>
        
        <div class="certificate-footer">
            <p>古典乐聆听编年史 颁发</p>
            <p>证书编号：CERT-${path.id.toUpperCase()}-${new Date(pathProgress.completedDate).getTime().toString(36).toUpperCase()}</p>
        </div>
    `;
    
    document.getElementById('certificate-content').innerHTML = certificateHTML;
    document.getElementById('certificate-modal').style.display = 'flex';
    
    // 关闭路径详情模态框
    closePathDetail();
}

// 关闭路径详情模态框
function closePathDetail() {
    document.getElementById('path-detail-modal').style.display = 'none';
}

// 关闭证书模态框
function closeCertificateModal() {
    document.getElementById('certificate-modal').style.display = 'none';
}

// 获取用户名（简单实现）
function getUserName() {
    const savedName = localStorage.getItem('userName');
    return savedName || '古典乐爱好者';
}

// 导航到学习路径页面
function navigateToLearningPage() {
    renderLearningPage();
}