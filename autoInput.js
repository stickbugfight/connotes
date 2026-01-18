// ====== 自动完成和选择系统 ======

// 提取所有作曲家（去重并排序）
function getAllComposers() {
    const composers = new Set();
    listeningHistory.forEach(record => {
        if (record.composer && record.composer.trim()) {
            composers.add(record.composer.trim());
        }
    });
    
    return Array.from(composers).sort();
}

// 提取所有作品（去重并排序）
function getAllPieces() {
    const pieces = new Set();
    listeningHistory.forEach(record => {
        if (record.piece && record.piece.trim()) {
            pieces.add(record.piece.trim());
        }
    });
    
    return Array.from(pieces).sort();
}

// 提取所有版本（去重并排序）
function getAllVersions() {
    const versions = new Set();
    listeningHistory.forEach(record => {
        if (record.version && record.version.trim()) {
            versions.add(record.version.trim());
        }
    });
    
    return Array.from(versions).sort();
}

// 根据作曲家获取作品
function getPiecesByComposer(composer) {
    const pieces = new Set();
    listeningHistory.forEach(record => {
        if (record.composer === composer && record.piece && record.piece.trim()) {
            pieces.add(record.piece.trim());
        }
    });
    
    return Array.from(pieces).sort();
}

// 根据作品获取版本
function getVersionsByPiece(composer, piece) {
    const versions = new Set();
    listeningHistory.forEach(record => {
        if (record.composer === composer && record.piece === piece && record.version && record.version.trim()) {
            versions.add(record.version.trim());
        }
    });
    
    return Array.from(versions).sort();
}

// 更新数据列表（HTML5 datalist）
function updateDataLists() {
    // 作曲家数据列表
    const composersList = document.getElementById('composers-list');
    if (composersList) {
        composersList.innerHTML = getAllComposers().map(composer => 
            `<option value="${escapeHtml(composer)}">${composer}</option>`
        ).join('');
    }
    
    // 作品数据列表
    const piecesList = document.getElementById('pieces-list');
    if (piecesList) {
        piecesList.innerHTML = getAllPieces().map(piece => 
            `<option value="${escapeHtml(piece)}">${piece}</option>`
        ).join('');
    }
    
    // 版本数据列表
    const versionsList = document.getElementById('versions-list');
    if (versionsList) {
        versionsList.innerHTML = getAllVersions().map(version => 
            `<option value="${escapeHtml(version)}">${version}</option>`
        ).join('');
    }
}

// 显示作曲家选择模态框
function showComposerSelection() {
    const modal = document.getElementById('composer-selection-modal');
    const listContainer = document.getElementById('composer-selection-list');
    const searchInput = document.getElementById('composer-selection-search');
    
    // 获取所有作曲家并统计次数
    const composerStats = {};
    listeningHistory.forEach(record => {
        const composer = record.composer;
        composerStats[composer] = (composerStats[composer] || 0) + 1;
    });
    
    const composers = Object.keys(composerStats).sort((a, b) => 
        composerStats[b] - composerStats[a] || a.localeCompare(b)
    );
    
    // 渲染列表
    renderComposerList(composers, composerStats, '');
    
    // 显示模态框
    modal.classList.add('show');
    
    // 设置搜索功能
    searchInput.value = '';
    searchInput.focus();
    searchInput.oninput = function() {
        const searchTerm = this.value.toLowerCase().trim();
        renderComposerList(composers, composerStats, searchTerm);
    };
    
    // 为当前作曲家设置选中状态
    const currentComposer = document.getElementById('composer').value;
    if (currentComposer) {
        setTimeout(() => {
            const items = listContainer.querySelectorAll('.selection-item');
            items.forEach(item => {
                if (item.dataset.value === currentComposer) {
                    item.classList.add('selected');
                }
            });
        }, 100);
    }
}

// 渲染作曲家列表
function renderComposerList(composers, stats, searchTerm) {
    const container = document.getElementById('composer-selection-list');
    
    if (composers.length === 0) {
        container.innerHTML = `
            <div class="empty-selection">
                <div class="empty-selection-icon">👤</div>
                <div>还没有作曲家记录</div>
            </div>
        `;
        return;
    }
    
    // 过滤和排序
    let filteredComposers = composers;
    if (searchTerm) {
        filteredComposers = composers.filter(composer => 
            composer.toLowerCase().includes(searchTerm)
        );
    }
    
    if (filteredComposers.length === 0) {
        container.innerHTML = `
            <div class="empty-selection">
                <div class="empty-selection-icon">🔍</div>
                <div>没有找到匹配的作曲家</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredComposers.map(composer => {
        const count = stats[composer] || 0;
        return `
            <div class="selection-item" 
                 data-value="${escapeHtml(composer)}"
                 onclick="selectComposer('${escapeHtml(composer)}')">
                <div class="selection-item-name">${composer}</div>
                <div class="selection-item-meta">
                    <div class="selection-item-count">
                        <span>🎵</span>
                        <span>${count} 次聆听</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 选择作曲家
function selectComposer(composer) {
    document.getElementById('composer').value = composer;
    closeSelectionModal('composer');
    
    // 自动填充相关的作品
    const pieces = getPiecesByComposer(composer);
    if (pieces.length > 0) {
        const piecesList = document.getElementById('pieces-list');
        piecesList.innerHTML = pieces.map(piece => 
            `<option value="${escapeHtml(piece)}">${piece}</option>`
        ).join('');
    }
}

// 显示作品选择模态框
function showPieceSelection() {
    const modal = document.getElementById('piece-selection-modal');
    const listContainer = document.getElementById('piece-selection-list');
    const searchInput = document.getElementById('piece-selection-search');
    const currentComposer = document.getElementById('composer').value;
    
    // 获取所有作品并统计次数
    const pieceStats = {};
    listeningHistory.forEach(record => {
        if (!currentComposer || record.composer === currentComposer) {
            const piece = record.piece;
            pieceStats[piece] = (pieceStats[piece] || 0) + 1;
        }
    });
    
    const pieces = Object.keys(pieceStats).sort((a, b) => 
        pieceStats[b] - pieceStats[a] || a.localeCompare(b)
    );
    
    // 渲染列表
    renderPieceList(pieces, pieceStats, '', currentComposer);
    
    // 显示模态框
    modal.classList.add('show');
    
    // 设置搜索功能
    searchInput.value = '';
    searchInput.focus();
    searchInput.oninput = function() {
        const searchTerm = this.value.toLowerCase().trim();
        renderPieceList(pieces, pieceStats, searchTerm, currentComposer);
    };
    
    // 为当前作品设置选中状态
    const currentPiece = document.getElementById('piece').value;
    if (currentPiece) {
        setTimeout(() => {
            const items = listContainer.querySelectorAll('.selection-item');
            items.forEach(item => {
                if (item.dataset.value === currentPiece) {
                    item.classList.add('selected');
                }
            });
        }, 100);
    }
}

// 渲染作品列表
function renderPieceList(pieces, stats, searchTerm, currentComposer) {
    const container = document.getElementById('piece-selection-list');
    
    if (pieces.length === 0) {
        if (currentComposer) {
            container.innerHTML = `
                <div class="empty-selection">
                    <div class="empty-selection-icon">🎵</div>
                    <div>${currentComposer} 还没有作品记录</div>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div class="empty-selection">
                    <div class="empty-selection-icon">🎵</div>
                    <div>请先选择作曲家</div>
                </div>
            `;
        }
        return;
    }
    
    // 过滤和排序
    let filteredPieces = pieces;
    if (searchTerm) {
        filteredPieces = pieces.filter(piece => 
            piece.toLowerCase().includes(searchTerm)
        );
    }
    
    if (filteredPieces.length === 0) {
        container.innerHTML = `
            <div class="empty-selection">
                <div class="empty-selection-icon">🔍</div>
                <div>没有找到匹配的作品</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredPieces.map(piece => {
        const count = stats[piece] || 0;
        return `
            <div class="selection-item" 
                 data-value="${escapeHtml(piece)}"
                 onclick="selectPiece('${escapeHtml(piece)}')">
                <div class="selection-item-name">${piece}</div>
                <div class="selection-item-meta">
                    <div class="selection-item-count">
                        <span>🎵</span>
                        <span>${count} 次聆听</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 选择作品
function selectPiece(piece) {
    document.getElementById('piece').value = piece;
    closeSelectionModal('piece');
    
    // 自动填充相关的版本
    const currentComposer = document.getElementById('composer').value;
    if (currentComposer) {
        const versions = getVersionsByPiece(currentComposer, piece);
        if (versions.length > 0) {
            const versionsList = document.getElementById('versions-list');
            versionsList.innerHTML = versions.map(version => 
                `<option value="${escapeHtml(version)}">${version}</option>`
            ).join('');
        }
    }
}

// 显示版本选择模态框
function showVersionSelection() {
    const modal = document.getElementById('version-selection-modal');
    const listContainer = document.getElementById('version-selection-list');
    const searchInput = document.getElementById('version-selection-search');
    const currentComposer = document.getElementById('composer').value;
    const currentPiece = document.getElementById('piece').value;
    
    // 获取所有版本并统计次数
    const versionStats = {};
    listeningHistory.forEach(record => {
        const version = record.version;
        if (version && version.trim()) {
            // 如果指定了作曲家和作品，只显示相关的版本
            if ((!currentComposer || record.composer === currentComposer) &&
                (!currentPiece || record.piece === currentPiece)) {
                versionStats[version] = (versionStats[version] || 0) + 1;
            }
        }
    });
    
    const versions = Object.keys(versionStats).sort((a, b) => 
        versionStats[b] - versionStats[a] || a.localeCompare(b)
    );
    
    // 渲染列表
    renderVersionList(versions, versionStats, '', currentComposer, currentPiece);
    
    // 显示模态框
    modal.classList.add('show');
    
    // 设置搜索功能
    searchInput.value = '';
    searchInput.focus();
    searchInput.oninput = function() {
        const searchTerm = this.value.toLowerCase().trim();
        renderVersionList(versions, versionStats, searchTerm, currentComposer, currentPiece);
    };
    
    // 为当前版本设置选中状态
    const currentVersion = document.getElementById('version').value;
    if (currentVersion) {
        setTimeout(() => {
            const items = listContainer.querySelectorAll('.selection-item');
            items.forEach(item => {
                if (item.dataset.value === currentVersion) {
                    item.classList.add('selected');
                }
            });
        }, 100);
    }
}

// 渲染版本列表
function renderVersionList(versions, stats, searchTerm, currentComposer, currentPiece) {
    const container = document.getElementById('version-selection-list');
    
    if (versions.length === 0) {
        if (currentComposer && currentPiece) {
            container.innerHTML = `
                <div class="empty-selection">
                    <div class="empty-selection-icon">📀</div>
                    <div>${currentComposer} - ${currentPiece} 还没有版本记录</div>
                </div>
            `;
        } else if (currentComposer) {
            container.innerHTML = `
                <div class="empty-selection">
                    <div class="empty-selection-icon">📀</div>
                    <div>请先选择作品</div>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div class="empty-selection">
                    <div class="empty-selection-icon">📀</div>
                    <div>还没有版本记录</div>
                </div>
            `;
        }
        return;
    }
    
    // 过滤和排序
    let filteredVersions = versions;
    if (searchTerm) {
        filteredVersions = versions.filter(version => 
            version.toLowerCase().includes(searchTerm)
        );
    }
    
    if (filteredVersions.length === 0) {
        container.innerHTML = `
            <div class="empty-selection">
                <div class="empty-selection-icon">🔍</div>
                <div>没有找到匹配的版本</div>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filteredVersions.map(version => {
        const count = stats[version] || 0;
        return `
            <div class="selection-item" 
                 data-value="${escapeHtml(version)}"
                 onclick="selectVersion('${escapeHtml(version)}')">
                <div class="selection-item-name">${version}</div>
                <div class="selection-item-meta">
                    <div class="selection-item-count">
                        <span>🎵</span>
                        <span>${count} 次聆听</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// 选择版本
function selectVersion(version) {
    document.getElementById('version').value = version;
    closeSelectionModal('version');
}

// 关闭选择模态框
function closeSelectionModal(type) {
    const modal = document.getElementById(`${type}-selection-modal`);
    modal.classList.remove('show');
    
    // 重置搜索
    const searchInput = document.getElementById(`${type}-selection-search`);
    if (searchInput) {
        searchInput.value = '';
        searchInput.oninput = null;
    }
}

// 智能填充建议
function setupSmartFill() {
    // 监听作曲家输入变化，自动更新作品列表
    document.getElementById('composer').addEventListener('input', function() {
        const composer = this.value.trim();
        if (composer) {
            const pieces = getPiecesByComposer(composer);
            const piecesList = document.getElementById('pieces-list');
            if (pieces.length > 0) {
                piecesList.innerHTML = pieces.map(piece => 
                    `<option value="${escapeHtml(piece)}">${piece}</option>`
                ).join('');
            }
        }
    });
    
    // 监听作品输入变化，自动更新版本列表
    document.getElementById('piece').addEventListener('input', function() {
        const piece = this.value.trim();
        const composer = document.getElementById('composer').value.trim();
        
        if (composer && piece) {
            const versions = getVersionsByPiece(composer, piece);
            const versionsList = document.getElementById('versions-list');
            if (versions.length > 0) {
                versionsList.innerHTML = versions.map(version => 
                    `<option value="${escapeHtml(version)}">${version}</option>`
                ).join('');
            }
        }
    });
    
    // 示例版本点击事件
    document.querySelectorAll('.version-examples span').forEach(span => {
        span.addEventListener('click', function() {
            document.getElementById('version').value = this.textContent;
        });
    });
}