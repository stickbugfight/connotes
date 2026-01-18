// galaxy.js - 星空可视化系统

class GalaxyVisualization {
    constructor() {
        this.canvas = document.getElementById('galaxy-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.container = this.canvas.parentElement;
        this.overlay = document.getElementById('canvas-overlay');
        this.focusInfo = document.getElementById('focus-info');
        this.galaxyList = document.getElementById('galaxy-list');
        
        // 星空数据
        this.galaxies = [];      // 作曲家星系
        this.stars = [];         // 作品恒星
        this.planets = [];       // 版本行星
        this.connections = [];   // 连接线
        
        // 视图状态
        this.zoom = 1;
        this.panX = 0;
        this.panY = 0;
        this.rotationSpeed = 1;
        this.isAutoRotating = true;
        this.isDragging = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;
        
        // 选中状态
        this.selectedObject = null;
        this.hoveredObject = null;
        
        // 动画状态
        this.animationFrame = null;
        this.lastTimestamp = 0;
        
        // 初始化
        this.init();
    }
    
    init() {
        // 设置画布尺寸
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // 绑定事件
        this.bindEvents();
        
        // 加载数据
        this.loadData();
        
        // 开始动画
        this.animate(0);
    }
    
    resizeCanvas() {
        const rect = this.container.getBoundingClientRect();
        this.canvas.width = rect.width * window.devicePixelRatio;
        this.canvas.height = rect.height * window.devicePixelRatio;
        this.canvas.style.width = `${rect.width}px`;
        this.canvas.style.height = `${rect.height}px`;
        
        // 重新绘制
        this.draw();
    }
    
    bindEvents() {
        // 鼠标事件
        this.canvas.addEventListener('mousedown', this.onMouseDown.bind(this));
        this.canvas.addEventListener('mousemove', this.onMouseMove.bind(this));
        this.canvas.addEventListener('mouseup', this.onMouseUp.bind(this));
        this.canvas.addEventListener('wheel', this.onMouseWheel.bind(this));
        this.canvas.addEventListener('dblclick', this.onDoubleClick.bind(this));
        this.canvas.addEventListener('mouseleave', this.onMouseLeave.bind(this));
        
        // 控制面板事件
        document.getElementById('zoom-slider').addEventListener('input', (e) => {
            this.zoom = parseFloat(e.target.value);
            document.getElementById('zoom-value').textContent = `${this.zoom}x`;
            this.draw();
        });
        
        document.getElementById('speed-slider').addEventListener('input', (e) => {
            this.rotationSpeed = parseFloat(e.target.value);
            document.getElementById('speed-value').textContent = `${this.rotationSpeed}x`;
        });
        
        document.getElementById('reset-view').addEventListener('click', () => {
            this.zoom = 3;
            this.panX = 0;
            this.panY = 0;
            document.getElementById('zoom-slider').value = this.zoom;
            document.getElementById('zoom-value').textContent = `${this.zoom}x`;
            this.draw();
        });
        
        document.getElementById('auto-rotate').addEventListener('click', (e) => {
            this.isAutoRotating = !this.isAutoRotating;
            e.target.textContent = this.isAutoRotating ? '暂停旋转' : '开始旋转';
        });
        
        document.getElementById('center-view').addEventListener('click', () => {
            if (this.selectedObject) {
                // 将选中的对象居中
                this.panX = -this.selectedObject.x * this.zoom;
                this.panY = -this.selectedObject.y * this.zoom;
                this.draw();
            }
        });
    }
    
    loadData() {
        const listeningHistory = JSON.parse(localStorage.getItem('classicalHistory') || '[]');
        
        if (listeningHistory.length === 0) {
            this.showEmptyState();
            return;
        }
        
        // 按作曲家分组
        const composersMap = new Map();
        
        listeningHistory.forEach(record => {
            if (!composersMap.has(record.composer)) {
                composersMap.set(record.composer, {
                    composer: record.composer,
                    records: [],
                    works: new Map(),
                    totalListens: 0,
                    totalDuration: 0
                });
            }
            
            const composerData = composersMap.get(record.composer);
            composerData.records.push(record);
            composerData.totalListens++;
            composerData.totalDuration += (record.duration || 0);
            
            // 按作品分组
            if (!composerData.works.has(record.piece)) {
                composerData.works.set(record.piece, {
                    piece: record.piece,
                    genre: record.genre,
                    records: [],
                    versions: new Set(),
                    totalListens: 0
                });
            }
            
            const workData = composerData.works.get(record.piece);
            workData.records.push(record);
            workData.totalListens++;
            if (record.version && record.version.trim()) {
                workData.versions.add(record.version);
            }
        });
        
        // 创建星系布局
        this.createGalaxyLayout(Array.from(composersMap.values()));
        
        // 更新信息面板
        this.updateInfoPanel();
        
        // 更新星系列表
        this.updateGalaxyList();
    }
    
    createGalaxyLayout(composersData) {
        // 清空现有数据
        this.galaxies = [];
        this.stars = [];
        this.planets = [];
        this.connections = [];
        
        const totalComposers = composersData.length;
        const angleStep = (Math.PI * 2) / totalComposers;
        const galaxyRadius = 200;
        
        // 创建作曲家星系
        composersData.forEach((composer, index) => {
            // 计算星系位置（圆形布局）
            const angle = angleStep * index;
            const galaxyX = Math.cos(angle) * galaxyRadius;
            const galaxyY = Math.sin(angle) * galaxyRadius;
            
            // 计算星系大小（基于聆听次数）
            const galaxySize = 30 + (composer.totalListens / Math.max(...composersData.map(c => c.totalListens))) * 50;
            
            const galaxy = {
                id: `galaxy-${index}`,
                type: 'galaxy',
                composer: composer.composer,
                x: galaxyX,
                y: galaxyY,
                size: galaxySize,
                color: this.getComposerColor(index),
                rotation: angle,
                rotationSpeed: 0.5 + Math.random() * 1,
                totalListens: composer.totalListens,
                totalDuration: composer.totalDuration,
                worksCount: composer.works.size
            };
            
            this.galaxies.push(galaxy);
            
            // 创建作品恒星
            const worksArray = Array.from(composer.works.values());
            const starCount = worksArray.length;
            const starAngleStep = (Math.PI * 2) / starCount;
            const starOrbitRadius = galaxySize * 8;
            
            worksArray.forEach((work, workIndex) => {
                const starAngle = starAngleStep * workIndex + galaxy.rotation;
                const starX = galaxyX + Math.cos(starAngle) * starOrbitRadius;
                const starY = galaxyY + Math.sin(starAngle) * starOrbitRadius;
                
                // 计算恒星大小（基于聆听次数）
                const starSize = 10 + (work.totalListens / Math.max(...worksArray.map(w => w.totalListens))) * 15;
                
                const star = {
                    id: `star-${index}-${workIndex}`,
                    type: 'star',
                    composer: composer.composer,
                    piece: work.piece,
                    genre: work.genre,
                    x: starX,
                    y: starY,
                    size: starSize,
                    color: this.getStarColor(work.genre),
                    orbitRadius: starOrbitRadius,
                    orbitCenter: { x: galaxyX, y: galaxyY },
                    orbitSpeed: 1 + Math.random() * 2,
                    currentAngle: starAngle,
                    totalListens: work.totalListens,
                    versionsCount: work.versions.size
                };
                
                this.stars.push(star);
                
                // 创建版本行星
                const versionsArray = Array.from(work.versions);
                const planetCount = versionsArray.length;
                const planetAngleStep = (Math.PI * 2) / planetCount;
                const planetOrbitRadius = starSize * 3;
                
                versionsArray.forEach((version, versionIndex) => {
                    const planetAngle = planetAngleStep * versionIndex;
                    const planetX = starX + Math.cos(planetAngle) * planetOrbitRadius;
                    const planetY = starY + Math.sin(planetAngle) * planetOrbitRadius;
                    
                    const planet = {
                        id: `planet-${index}-${workIndex}-${versionIndex}`,
                        type: 'planet',
                        composer: composer.composer,
                        piece: work.piece,
                        version: version,
                        x: planetX,
                        y: planetY,
                        star:star,
                        size: 10 + Math.random() * 6,
                        color: this.getPlanetColor(versionIndex),
                        orbitRadius: planetOrbitRadius,
                        orbitCenter: { x: starX, y: starY },
                        orbitSpeed: 2 + Math.random() * 3,
                        currentAngle: planetAngle
                    };
                    
                    this.planets.push(planet);
                    
                    // 添加行星-恒星连接线
                    this.connections.push({
                        type: 'star-planet',
                        star:star,
                        planet:planet,
                        from: { x: star.x, y: star.y },
                        to: { x: planet.x,y:planet.y },
                        color: this.getConnectionColor(versionIndex)
                    });
                });
                this.connections.push({
                    type: 'galaxy-star',
                    galaxy:galaxy,
                    star:star,
                    from: { x: galaxy.x, y: galaxy.y },
                    to: { x: star.x, y: star.y },
                    color: galaxy.color
                });
            });
            
        });
    }
    
    getComposerColor(index) {
        const colors = [
            '#8a6eff', // 紫色
            '#3b82f6', // 蓝色
            '#10b981', // 绿色
            '#f59e0b', // 橙色
            '#ef4444', // 红色
            '#8b5cf6', // 紫色
            '#06b6d4', // 青色
            '#84cc16', // 黄绿色
            '#f97316', // 橙色
            '#ec4899'  // 粉色
        ];
        return colors[index % colors.length];
    }
    
    getStarColor(genre) {
        const genreColors = {
            '交响曲': '#8a6eff',
            '协奏曲': '#3b82f6',
            '奏鸣曲': '#10b981',
            '室内乐': '#f59e0b',
            '歌剧': '#ef4444',
            '其他': '#8b5cf6'
        };
        return genreColors[genre] || '#8b5cf6';
    }
    
    getPlanetColor(index) {
        const colors = [
            '#ff6b6b', // 红色
            '#4ecdc4', // 青色
            '#ffe66d', // 黄色
            '#ff9ff3', // 粉色
            '#54a0ff', // 蓝色
            '#5f27cd', // 紫色
            '#00d2d3', // 青色
            '#feca57', // 橙色
            '#48dbfb', // 浅蓝
            '#ff9ff3'  // 粉色
        ];
        return colors[index % colors.length];
    }
    
    getConnectionColor(index) {
        const colors = [
            'rgba(138, 110, 255, 0.3)',
            'rgba(59, 130, 246, 0.3)',
            'rgba(16, 185, 129, 0.3)',
            'rgba(245, 158, 11, 0.3)',
            'rgba(239, 68, 68, 0.3)'
        ];
        return colors[index % colors.length];
    }
    
    updateInfoPanel() {
        document.getElementById('galaxy-count').textContent = this.galaxies.length;
        document.getElementById('star-count').textContent = this.stars.length;
        document.getElementById('planet-count').textContent = this.planets.length;
        
        const totalListens = this.galaxies.reduce((sum, galaxy) => sum + galaxy.totalListens, 0);
        document.getElementById('total-listens-galaxy').textContent = totalListens;
        
        document.getElementById('galaxy-status').textContent = `已加载 ${this.galaxies.length} 个作曲家星系`;
    }
    
    updateGalaxyList() {
        this.galaxyList.innerHTML = this.galaxies.map(galaxy => `
            <div class="galaxy-list-item" data-id="${galaxy.id}" onclick="galaxyVisualization.selectObject('${galaxy.id}')">
                <div class="galaxy-list-icon">${galaxy.composer.substring(0, 2)}</div>
                <div class="galaxy-list-info">
                    <div class="galaxy-list-name">${galaxy.composer}</div>
                    <div class="galaxy-list-meta">
                        <span>${galaxy.worksCount} 作品</span>
                        <span>${galaxy.totalListens} 次聆听</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    animate(timestamp) {
        if (!this.lastTimestamp) this.lastTimestamp = timestamp;
        const deltaTime = timestamp - this.lastTimestamp;
        this.lastTimestamp = timestamp;
        
        // 更新位置
        this.updatePositions(deltaTime);
        
        // 绘制
        this.draw();
        
        // 继续动画
        this.animationFrame = requestAnimationFrame((ts) => this.animate(ts));
    }
    
    updatePositions(deltaTime) {
        if (!this.isAutoRotating) return;
        
        const rotationFactor = (deltaTime / 1000) * this.rotationSpeed * 0.5;
        
        // 更新恒星位置（围绕星系旋转）
        this.stars.forEach(star => {
            if (star.orbitCenter) {
                star.currentAngle += rotationFactor * star.orbitSpeed;
                star.x = star.orbitCenter.x + Math.cos(star.currentAngle) * star.orbitRadius;
                star.y = star.orbitCenter.y + Math.sin(star.currentAngle) * star.orbitRadius;
                
            }
        });
        // 更新行星位置
                this.planets.forEach(planet => {
                        planet.orbitCenter.x = planet.star.x;
                        planet.orbitCenter.y = planet.star.y;
                        planet.currentAngle += rotationFactor * planet.orbitSpeed;
                        planet.x = planet.star.x + Math.cos(planet.currentAngle) * planet.orbitRadius;
                        planet.y = planet.star.y + Math.sin(planet.currentAngle) * planet.orbitRadius;
                        
                    
                });
        
        // 更新星系旋转
        this.galaxies.forEach(galaxy => {
            galaxy.rotation += rotationFactor * galaxy.rotationSpeed;
        });

        this.connections.forEach(connection=>{
            if(connection.type == "star-planet"){
                
                connection.from ={ x: connection. star.x, y: connection.star.y };
                connection.to ={ x: connection.planet.x,y:connection.planet.y };
            }

            if(connection.type == "galaxy-star"){
                
                connection.from ={ x: connection.galaxy.x, y: connection.galaxy.y };
                connection.to ={ x: connection.star.x,y:connection.star.y };
            }
        })
    }
    
    draw() {
        const ctx = this.ctx;
        const dpr = window.devicePixelRatio;
        
        // 清除画布
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 设置变换：缩放和平移
        ctx.save();
        ctx.scale(dpr, dpr);
        
        // 应用视图变换
        ctx.translate(this.canvas.width / (2 * dpr), this.canvas.height / (2 * dpr));
        ctx.scale(this.zoom, this.zoom);
        ctx.translate(this.panX / this.zoom, this.panY / this.zoom);
        
        // 绘制连接线（在底层）
        this.drawConnections();
        
        // 绘制背景星星
        this.drawBackgroundStars();
        
        // 绘制星系
        this.galaxies.forEach(galaxy => this.drawGalaxy(galaxy));
        
        // 绘制恒星
        this.stars.forEach(star => this.drawStar(star));
        
        // 绘制行星
        this.planets.forEach(planet => this.drawPlanet(planet));
        
        // 绘制选中效果
        if (this.selectedObject) {
            this.drawSelection();
        }
        
        ctx.restore();
    }
    
    drawBackgroundStars() {
        const ctx = this.ctx;
        
        // 绘制大量背景星星
        for (let i = 0; i < 200; i++) {
            const x = (Math.random() - 0.5) * 2000;
            const y = (Math.random() - 0.5) * 2000;
            const size = Math.random() * 1.5;
            const opacity = Math.random() * 0.5 + 0.2;
            
            ctx.beginPath();
            ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawGalaxy(galaxy) {
        const ctx = this.ctx;
        
        // 绘制星系核心
        ctx.beginPath();
        ctx.fillStyle = galaxy.color;
        ctx.arc(galaxy.x, galaxy.y, galaxy.size, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制星系光环
        const gradient = ctx.createRadialGradient(
            galaxy.x, galaxy.y, galaxy.size,
            galaxy.x, galaxy.y, galaxy.size * 2
        );
        gradient.addColorStop(0, `${galaxy.color}40`);
        gradient.addColorStop(1, 'transparent');
        
        ctx.beginPath();
        ctx.fillStyle = gradient;
        ctx.arc(galaxy.x, galaxy.y, galaxy.size * 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制星系旋转的星星
        for (let i = 0; i < 8; i++) {
            const angle = galaxy.rotation + (Math.PI * 2 * i) / 8;
            const distance = galaxy.size * 1.2;
            const x = galaxy.x + Math.cos(angle) * distance;
            const y = galaxy.y + Math.sin(angle) * distance;
            
            ctx.beginPath();
            ctx.fillStyle = '#ffffff';
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 绘制星系标签
        if (this.zoom > 0) {
            ctx.fillStyle = '#ffffff';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            ctx.fillText(galaxy.composer, galaxy.x, galaxy.y - galaxy.size - 10);
            
            // 绘制星系信息
            ctx.font = '12px Arial';
            ctx.fillStyle = '#aaa';
            ctx.fillText(`${galaxy.worksCount} 作品`, galaxy.x, galaxy.y - galaxy.size + 15);
        }
    }
    
    drawStar(star) {
        const ctx = this.ctx;
        
        // 绘制恒星
        ctx.beginPath();
        ctx.fillStyle = star.color;
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制恒星光芒
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const distance = star.size * 2;
            const x1 = star.x + Math.cos(angle) * star.size;
            const y1 = star.y + Math.sin(angle) * star.size;
            const x2 = star.x + Math.cos(angle) * distance;
            const y2 = star.y + Math.sin(angle) * distance;
            
            ctx.beginPath();
            ctx.strokeStyle = `${star.color}80`;
            ctx.lineWidth = 2;
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
        
        // 绘制轨道（调试用，可以注释掉）
        if (star.orbitCenter) {
            ctx.beginPath();
            ctx.strokeStyle = `${star.color}20`;
            ctx.lineWidth = 1;
            ctx.arc(star.orbitCenter.x, star.orbitCenter.y, star.orbitRadius, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // 绘制恒星标签
        if (this.zoom > 0) {
            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'bottom';
            
            // 截短作品名称
            const displayName = star.piece.length > 15 ? star.piece.substring(0, 15) + '...' : star.piece;
            ctx.fillText(displayName, star.x, star.y - star.size - 5);
            
            // 绘制类型图标
            ctx.font = '10px Arial';
            ctx.fillStyle = '#aaa';
            ctx.fillText(`${star.genre} · ${star.versionsCount}版本`, star.x, star.y + star.size + 15);
        }
    }
    
    drawPlanet(planet) {
        const ctx = this.ctx;
        
        // 绘制行星
        ctx.beginPath();
        ctx.fillStyle = planet.color;
        ctx.arc(planet.x, planet.y, planet.size, 0, Math.PI * 2);
        ctx.fill();
        
        // 绘制行星光环（如果有）
        if (Math.random() > 0.7) {
            ctx.beginPath();
            ctx.strokeStyle = `${planet.color}80`;
            ctx.lineWidth = 1;
            ctx.arc(planet.x, planet.y, planet.size * 1.5, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // 绘制行星标签（高缩放时显示）
        if (this.zoom > 0) {
            ctx.fillStyle = '#ffffff';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'top';
            
            // 截短版本名称
            const displayVersion = planet.version.length > 12 ? planet.version.substring(0, 12) + '...' : planet.version;
            ctx.fillText(displayVersion, planet.x, planet.y + planet.size + 5);
        }
    }
    
    drawConnections() {
        const ctx = this.ctx;
        
        this.connections.forEach(connection => {
            // 只在一定缩放级别下显示连接线
            if (this.zoom < 0) return;
            
            ctx.beginPath();
            ctx.strokeStyle = connection.color;
            ctx.lineWidth = 1;
            ctx.moveTo(connection.from.x, connection.from.y);
            ctx.lineTo(connection.to.x, connection.to.y);
            ctx.stroke();
        });
    }
    
    drawSelection() {
        const ctx = this.ctx;
        const object = this.selectedObject;
        
        // 绘制选中光环
        ctx.beginPath();
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.arc(object.x, object.y, object.size * 1.5, 0, Math.PI * 2);
        ctx.stroke();
        
        // 绘制脉动效果
        const pulseSize = object.size * 1.5 + Math.sin(Date.now() / 200) * 3;
        ctx.beginPath();
        ctx.strokeStyle = '#FFD70040';
        ctx.lineWidth = 2;
        ctx.arc(object.x, object.y, pulseSize, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    onMouseDown(event) {
        this.isDragging = true;
        this.lastMouseX = event.clientX;
        this.lastMouseY = event.clientY;
        this.canvas.style.cursor = 'grabbing';
        
        // 检查是否点击了物体
        const clickedObject = this.getObjectAt(event.offsetX, event.offsetY);
        if (clickedObject) {
            this.selectObject(clickedObject.id);
            return; // 如果点击了物体，不进行拖拽
        }
    }
    
    onMouseMove(event) {
        if (this.isDragging) {
            // 计算鼠标移动距离
            const deltaX = event.clientX - this.lastMouseX;
            const deltaY = event.clientY - this.lastMouseY;
            
            // 更新平移
            this.panX += deltaX / this.zoom;
            this.panY += deltaY / this.zoom;
            
            // 更新最后鼠标位置
            this.lastMouseX = event.clientX;
            this.lastMouseY = event.clientY;
            
            // 重绘
            this.draw();
        } else {
            // 检查悬停
            const hoveredObject = this.getObjectAt(event.offsetX, event.offsetY);
            if (hoveredObject && hoveredObject !== this.hoveredObject) {
                this.hoveredObject = hoveredObject;
                this.showTooltip(event.clientX, event.clientY, hoveredObject);
            } else if (!hoveredObject && this.hoveredObject) {
                this.hoveredObject = null;
                this.hideTooltip();
            }
        }
    }
    
    onMouseUp() {
        this.isDragging = false;
        this.canvas.style.cursor = 'grab';
    }
    
    onMouseWheel(event) {
        event.preventDefault();
        
        // 计算缩放前的鼠标位置（在画布坐标中）
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;
        
        // 计算鼠标在世界坐标中的位置
        const dpr = window.devicePixelRatio;
        const worldX = (mouseX - this.canvas.width / (2 * dpr)) / this.zoom - this.panX / this.zoom;
        const worldY = (mouseY - this.canvas.height / (2 * dpr)) / this.zoom - this.panY / this.zoom;
        
        // 更新缩放
        const zoomDelta = -event.deltaY * 0.01;
        const newZoom = Math.max(0.08, Math.min(10, this.zoom + zoomDelta));
        
        // 调整平移以保持鼠标位置不变
        this.panX -= worldX * (newZoom - this.zoom);
        this.panY -= worldY * (newZoom - this.zoom);
        
        // 更新缩放值
        this.zoom = newZoom;
        
        // 更新UI
        document.getElementById('zoom-slider').value = this.zoom;
        document.getElementById('zoom-value').textContent = `${this.zoom.toFixed(1)}x`;
        
        // 重绘
        this.draw();
    }
    
    onDoubleClick(event) {
        const clickedObject = this.getObjectAt(event.offsetX, event.offsetY);
        if (clickedObject) {
            this.selectObject(clickedObject.id);
            
            // 根据对象类型跳转到相应页面
            switch(clickedObject.type) {
                case 'galaxy':
                    showComposerDetail(clickedObject.composer);
                    break;
                case 'star':
                    showPieceDetail(clickedObject.composer, clickedObject.piece);
                    break;
                case 'planet':
                    // 对于行星，我们可以跳转到作品详情页面
                    showPieceDetail(clickedObject.composer, clickedObject.piece);
                    break;
            }
        }
    }
    
    onMouseLeave() {
        this.isDragging = false;
        this.canvas.style.cursor = 'grab';
        this.hideTooltip();
    }
    
    getObjectAt(canvasX, canvasY) {
        const rect = this.canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio;
        
        // 转换为世界坐标
        const worldX = (canvasX - this.canvas.width / (2 * dpr)) / this.zoom - this.panX / this.zoom;
        const worldY = (canvasY - this.canvas.height / (2 * dpr)) / this.zoom - this.panY / this.zoom;
        
        // 检查行星（从最上层开始检查）
        for (let i = this.planets.length - 1; i >= 0; i--) {
            const planet = this.planets[i];
            const distance = Math.sqrt((worldX - planet.x) ** 2 + (worldY - planet.y) ** 2);
            if (distance <= planet.size * 2) { // 稍微扩大点击区域
                return planet;
            }
        }
        
        // 检查恒星
        for (let i = this.stars.length - 1; i >= 0; i--) {
            const star = this.stars[i];
            const distance = Math.sqrt((worldX - star.x) ** 2 + (worldY - star.y) ** 2);
            if (distance <= star.size * 2) {
                return star;
            }
        }
        
        // 检查星系
        for (let i = this.galaxies.length - 1; i >= 0; i--) {
            const galaxy = this.galaxies[i];
            const distance = Math.sqrt((worldX - galaxy.x) ** 2 + (worldY - galaxy.y) ** 2);
            if (distance <= galaxy.size * 2) {
                return galaxy;
            }
        }
        
        return null;
    }
    
    selectObject(objectId) {
        // 查找对象
        let object = this.galaxies.find(g => g.id === objectId) ||
                    this.stars.find(s => s.id === objectId) ||
                    this.planets.find(p => p.id === objectId);
        
        if (!object) return;
        
        // 更新选中对象
        this.selectedObject = object;
        
        // 更新焦点信息
        this.updateFocusInfo(object);
        
        // 更新星系列表选中状态
        this.updateGalaxyListSelection(object);
        
        // 重绘
        this.draw();
    }
    
    updateFocusInfo(object) {
        let html = '';
        
        switch(object.type) {
            case 'galaxy':
                html = `
                    <div class="focus-header">
                        <div class="focus-icon">🌌</div>
                        <div class="focus-title">${object.composer}</div>
                        <div class="focus-subtitle">作曲家星系</div>
                    </div>
                    <div class="focus-stats">
                        <div class="focus-stat">
                            <div class="stat-number">${object.worksCount}</div>
                            <div class="stat-label">作品数量</div>
                        </div>
                        <div class="focus-stat">
                            <div class="stat-number">${object.totalListens}</div>
                            <div class="stat-label">聆听次数</div>
                        </div>
                        <div class="focus-stat">
                            <div class="stat-number">${Math.round(object.totalDuration)}</div>
                            <div class="stat-label">总时长(分)</div>
                        </div>
                    </div>
                    <div class="focus-actions">
                        <button class="focus-btn" onclick="showComposerDetail('${object.composer}')">查看作曲家详情</button>
                        <button class="focus-btn" onclick="galaxyVisualization.centerOnObject('${object.id}')">居中视图</button>
                    </div>
                `;
                break;
                
            case 'star':
                html = `
                    <div class="focus-header">
                        <div class="focus-icon">⭐</div>
                        <div class="focus-title">${object.piece}</div>
                        <div class="focus-subtitle">${object.composer} · ${object.genre}</div>
                    </div>
                    <div class="focus-stats">
                        <div class="focus-stat">
                            <div class="stat-number">${object.totalListens}</div>
                            <div class="stat-label">聆听次数</div>
                        </div>
                        <div class="focus-stat">
                            <div class="stat-number">${object.versionsCount}</div>
                            <div class="stat-label">版本数量</div>
                        </div>
                    </div>
                    <div class="focus-actions">
                        <button class="focus-btn" onclick="showPieceDetail('${object.composer}', '${object.piece}')">查看作品详情</button>
                        <button class="focus-btn" onclick="galaxyVisualization.centerOnObject('${object.id}')">居中视图</button>
                    </div>
                `;
                break;
                
            case 'planet':
                html = `
                    <div class="focus-header">
                        <div class="focus-icon">🪐</div>
                        <div class="focus-title">${object.version}</div>
                        <div class="focus-subtitle">${object.composer} · ${object.piece}</div>
                    </div>
                    <div class="focus-actions">
                        <button class="focus-btn" onclick="showPieceDetail('${object.composer}', '${object.piece}')">查看作品详情</button>
                        <button class="focus-btn" onclick="galaxyVisualization.centerOnObject('${object.id}')">居中视图</button>
                    </div>
                `;
                break;
        }
        
        this.focusInfo.innerHTML = html;
    }
    
    updateGalaxyListSelection(object) {
        // 移除所有选中状态
        document.querySelectorAll('.galaxy-list-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // 如果选中的是星系，高亮对应的列表项
        if (object.type === 'galaxy') {
            const listItem = document.querySelector(`[data-id="${object.id}"]`);
            if (listItem) {
                listItem.classList.add('active');
            }
        }
    }
    
    centerOnObject(objectId) {
        const object = this.galaxies.find(g => g.id === objectId) ||
                      this.stars.find(s => s.id === objectId) ||
                      this.planets.find(p => p.id === objectId);
        
        if (object) {
            // 将对象居中
            this.panX = -object.x * this.zoom;
            this.panY = -object.y * this.zoom;
            
            // 如果对象较小，放大一点
            if (this.zoom < 4) {
                this.zoom = 4;
                document.getElementById('zoom-slider').value = this.zoom;
                document.getElementById('zoom-value').textContent = `${this.zoom}x`;
            }
            
            this.draw();
        }
    }
    
    showTooltip(x, y, object) {
        // 创建或获取工具提示
        let tooltip = document.querySelector('.galaxy-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.className = 'galaxy-tooltip';
            document.body.appendChild(tooltip);
        }
        
        // 设置内容
        let html = '';
        switch(object.type) {
            case 'galaxy':
                html = `
                    <div class="tooltip-header">
                        <div class="tooltip-icon">🌌</div>
                        <div class="tooltip-info">
                            <div class="tooltip-title">${object.composer}</div>
                            <div class="tooltip-subtitle">作曲家星系</div>
                        </div>
                    </div>
                    <div class="tooltip-stats">
                        <div class="tooltip-stat">
                            <div class="tooltip-stat-number">${object.worksCount}</div>
                            <div class="tooltip-stat-label">作品</div>
                        </div>
                        <div class="tooltip-stat">
                            <div class="tooltip-stat-number">${object.totalListens}</div>
                            <div class="tooltip-stat-label">聆听</div>
                        </div>
                    </div>
                `;
                break;
                
            case 'star':
                html = `
                    <div class="tooltip-header">
                        <div class="tooltip-icon">⭐</div>
                        <div class="tooltip-info">
                            <div class="tooltip-title">${object.piece}</div>
                            <div class="tooltip-subtitle">${object.genre}</div>
                        </div>
                    </div>
                    <div class="tooltip-stats">
                        <div class="tooltip-stat">
                            <div class="tooltip-stat-number">${object.totalListens}</div>
                            <div class="tooltip-stat-label">聆听</div>
                        </div>
                        <div class="tooltip-stat">
                            <div class="tooltip-stat-number">${object.versionsCount}</div>
                            <div class="tooltip-stat-label">版本</div>
                        </div>
                    </div>
                `;
                break;
                
            case 'planet':
                html = `
                    <div class="tooltip-header">
                        <div class="tooltip-icon">🪐</div>
                        <div class="tooltip-info">
                            <div class="tooltip-title">${object.version}</div>
                            <div class="tooltip-subtitle">演奏版本</div>
                        </div>
                    </div>
                `;
                break;
        }
        
        tooltip.innerHTML = html;
        tooltip.classList.add('show');
        
        // 定位工具提示
        const tooltipWidth = tooltip.offsetWidth;
        const tooltipHeight = tooltip.offsetHeight;
        
        let posX = x + 15;
        let posY = y + 15;
        
        // 确保工具提示不会超出屏幕
        if (posX + tooltipWidth > window.innerWidth) {
            posX = x - tooltipWidth - 15;
        }
        if (posY + tooltipHeight > window.innerHeight) {
            posY = y - tooltipHeight - 15;
        }
        
        tooltip.style.left = `${posX}px`;
        tooltip.style.top = `${posY}px`;
    }
    
    hideTooltip() {
        const tooltip = document.querySelector('.galaxy-tooltip');
        if (tooltip) {
            tooltip.classList.remove('show');
            setTimeout(() => {
                if (tooltip.parentElement && !tooltip.classList.contains('show')) {
                    tooltip.parentElement.removeChild(tooltip);
                }
            }, 300);
        }
    }
    
    showEmptyState() {
        document.getElementById('galaxy-status').textContent = '暂无聆听记录，开始记录后星空将会出现';
    }
    
    destroy() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        
        // 移除事件监听器
        window.removeEventListener('resize', () => this.resizeCanvas());
    }
}

// 全局实例
let galaxyVisualization = null;

// 初始化星空页面的函数
function initGalaxyPage() {
    // 检查是否解锁
    const currentLevel = getCurrentLevel(calculateUserScore().totalScore).level;
    const unlockMessage = document.getElementById('unlock-message');
    
    if (currentLevel >= 4) {
        // 已解锁，隐藏解锁提示
        unlockMessage.style.display = 'none';
        
        // 初始化星空可视化
        if (!galaxyVisualization) {
            galaxyVisualization = new GalaxyVisualization();
        }
    } else {
        // 未解锁，显示解锁提示
        unlockMessage.style.display = 'flex';
        
        // 更新解锁进度
        document.getElementById('current-level-galaxy').textContent = currentLevel;
        document.getElementById('required-level-galaxy').textContent = 4;
        
        const progress = (currentLevel / 4) * 100;
        document.getElementById('unlock-progress-fill').style.width = `${progress}%`;
    }
}

// 星空页面渲染函数
function renderGalaxyPage() {
    initGalaxyPage();
}

// 在页面切换时清理
function cleanupGalaxyPage() {
    if (galaxyVisualization) {
        galaxyVisualization.destroy();
        galaxyVisualization = null;
    }
}