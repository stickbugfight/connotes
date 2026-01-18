// ====== 学习路径系统 ======

// 作曲家学习路径定义
const LEARNING_PATHS = {
    
    "路德维希·凡·贝多芬": {
        id: "beethoven",
        composer: "路德维希·凡·贝多芬",
        icon: "🎻",
        period: "古典主义-浪漫主义过渡",
        color: "#6c63ff",
        description: "从波恩到维也纳，全面探索乐圣的创作历程与精神世界",
        difficulty: "中级",
        estimatedHours: 120,
        stages: [
            {
                id: "stage1",
                name: "启蒙入门",
                description: "认识贝多芬最通俗易懂的经典旋律",
                icon: "🎧",
                requiredWorks: [
                    { name: "第五交响曲", type: "交响曲", duration: "30分钟", importance: 5 },
                    { name: "第十四钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "15分钟", importance: 5 },
                    { name: "致爱丽丝", type: "钢琴小品", duration: "3分钟", importance: 4 },
                    { name: "欢乐颂", type: "交响乐章", duration: "24分钟", importance: 5 },
                    { name: "土耳其进行曲", type: "合唱", duration: "8分钟", importance: 3 },
                    { name: "G大调小步舞曲", type: "钢琴小品", duration: "2分钟", importance: 3 },
                    { name: "F大调浪漫曲", type: "小提琴与乐队", duration: "8分钟", importance: 4 },
                    { name: "C大调回旋曲", type: "钢琴小品", duration: "6分钟", importance: 3 },
                    { name: "第七钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "24分钟", importance: 4 },
                    { name: "第二钢琴协奏曲", type: "钢琴协奏曲", duration: "28分钟", importance: 4 }
                ],
                totalWorks: 10,
                knowledgePoints: [
                    "贝多芬的生平与三个创作时期",
                    "命运主题的四个音符如何震撼世界",
                    "奏鸣曲式的基本结构：呈示部-展开部-再现部",
                    "古典主义音乐的基本特征"
                ],
                completionRequirement: 6,
                scoreValue: 100,
                focus: ["旋律记忆", "基本曲式识别"]
            },
            {
                id: "stage2",
                name: "早期探索",
                description: "了解贝多芬继承海顿、莫扎特传统时期的作品",
                icon: "📜",
                requiredWorks: [
                    { name: "第一交响曲", type: "交响曲", duration: "26分钟", importance: 4 },
                    { name: "第八钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "19分钟", importance: 5 },
                    { name: "第二交响曲", type: "交响曲", duration: "33分钟", importance: 4 },
                    { name: "第一钢琴协奏曲", type: "钢琴协奏曲", duration: "36分钟", importance: 4 },
                    { name: "第五弦乐四重奏", type: "室内乐", duration: "25分钟", importance: 4 },
                    { name: "第二十六钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "17分钟", importance: 4 },
                    { name: "七重奏Op.20", type: "室内乐", duration: "40分钟", importance: 4 },
                    { name: "第五钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "18分钟", importance: 4 },
                    { name: "小提琴协奏曲", type: "小提琴协奏曲", duration: "45分钟", importance: 5 },
                    { name: "第六弦乐四重奏", type: "室内乐", duration: "24分钟", importance: 4 },
                    { name: "第四钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "29分钟", importance: 4 },
                    { name: "C大调弥撒曲", type: "声乐作品", duration: "50分钟", importance: 3 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "古典奏鸣曲式的成熟运用",
                    "早期作品中已显现的个人风格",
                    "海顿、莫扎特对贝多芬的影响",
                    "钢琴奏鸣曲中的戏剧性对比"
                ],
                completionRequirement: 8,
                scoreValue: 150,
                focus: ["风格对比", "主题发展手法"]
            },
            {
                id: "stage3",
                name: "英雄时期",
                description: "探索贝多芬创作成熟期的革命性作品",
                icon: "⚔️",
                requiredWorks: [
                    { name: "第三交响曲", type: "交响曲", duration: "50分钟", importance: 5 },
                    { name: "第五交响曲", type: "交响曲", duration: "30分钟", importance: 5 },
                    { name: "第六交响曲", type: "交响曲", duration: "40分钟", importance: 5 },
                    { name: "第二十一钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "24分钟", importance: 5 },
                    { name: "第二十三奏鸣曲", type: "钢琴奏鸣曲", duration: "23分钟", importance: 5 },
                    { name: "第五钢琴协奏曲", type: "钢琴协奏曲", duration: "38分钟", importance: 5 },
                    { name: "科里奥兰序曲", type: "管弦乐曲", duration: "8分钟", importance: 4 },
                    { name: "拉祖莫夫斯基弦乐四重奏", type: "室内乐", duration: "120分钟", importance: 5 },
                    { name: "第四钢琴协奏曲", type: "钢琴协奏曲", duration: "34分钟", importance: 5 },
                    { name: "第四交响曲", type: "交响曲", duration: "33分钟", importance: 4 },
                    { name: "小提琴协奏曲", type: "小提琴协奏曲", duration: "45分钟", importance: 5 },
                    { name: "艾格蒙特序曲", type: "管弦乐曲", duration: "9分钟", importance: 4 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "英雄交响曲对交响乐形式的扩展",
                    "田园交响曲中的标题音乐元素",
                    "奏鸣曲式在贝多芬手中的革新",
                    "音乐中的戏剧性与叙事性"
                ],
                completionRequirement: 9,
                scoreValue: 200,
                focus: ["形式创新", "情感表达深度"]
            },
            {
                id: "stage4",
                name: "中期巅峰",
                description: "深入贝多芬创作全盛期的复杂杰作",
                icon: "🏔️",
                requiredWorks: [
                    { name: "第七交响曲", type: "交响曲", duration: "38分钟", importance: 5 },
                    { name: "第八交响曲", type: "交响曲", duration: "26分钟", importance: 4 },
                    { name: "第二十九钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "45分钟", importance: 5 },
                    { name: "迪亚贝利变奏曲", type: "钢琴变奏曲", duration: "50分钟", importance: 5 },
                    { name: "大赋格", type: "弦乐四重奏", duration: "16分钟", importance: 5 },
                    { name: "庄严弥撒", type: "声乐作品", duration: "80分钟", importance: 5 },
                    { name: "第十四弦乐四重奏", type: "室内乐", duration: "37分钟", importance: 5 },
                    { name: "第三十一钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "19分钟", importance: 5 },
                    { name: "第三十二钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "27分钟", importance: 5 },
                    { name: "费德里奥", type: "歌剧", duration: "120分钟", importance: 5 },
                    { name: "第十三弦乐四重奏", type: "室内乐", duration: "40分钟", importance: 5 },
                    { name: "第十二弦乐四重奏", type: "室内乐", duration: "35分钟", importance: 5 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "晚期风格的转型与特征",
                    "复调技术的极致运用",
                    "变奏曲形式的艺术高度",
                    "音乐中的哲学思辨"
                ],
                completionRequirement: 8,
                scoreValue: 250,
                focus: ["复调思维", "结构复杂性"]
            },
            {
                id: "stage5",
                name: "晚期秘境",
                description: "探索贝多芬失聪后的深邃内心世界",
                icon: "🔮",
                requiredWorks: [
                    { name: "第九交响曲", type: "交响曲", duration: "70分钟", importance: 5 },
                    { name: "第十四弦乐四重奏", type: "室内乐", duration: "37分钟", importance: 5 },
                    { name: "第十六弦乐四重奏", type: "室内乐", duration: "22分钟", importance: 5 },
                    { name: "第十三弦乐四重奏", type: "室内乐", duration: "50分钟", importance: 5 },
                    { name: "第十五弦乐四重奏", type: "室内乐", duration: "45分钟", importance: 5 },
                    { name: "第十二弦乐四重奏", type: "室内乐", duration: "35分钟", importance: 5 },
                    { name: "迪亚贝利变奏曲", type: "钢琴变奏曲", duration: "50分钟", importance: 5 },
                    { name: "第三十二钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "27分钟", importance: 5 },
                    { name: "第三十一钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "19分钟", importance: 5 },
                    { name: "第二十五钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "9分钟", importance: 3 },
                    { name: "十一首新小品", type: "钢琴小品集", duration: "15分钟", importance: 4 },
                    { name: "六首小品", type: "钢琴小品集", duration: "20分钟", importance: 4 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "晚期四重奏的革新性",
                    "第九交响曲中的人文主义精神",
                    "失聪后的内省风格",
                    "音乐中的超越性与灵性"
                ],
                completionRequirement: 8,
                scoreValue: 300,
                focus: ["内省表达", "形式突破"]
            },
            {
                id: "stage6",
                name: "全集贯通",
                description: "建立贝多芬作品体系的全面认知",
                icon: "🌌",
                requiredWorks: [
                    { name: "三十二首钢琴奏鸣曲全集", type: "钢琴奏鸣曲集", duration: "600分钟", importance: 5 },
                    { name: "九部交响曲全集", type: "交响曲集", duration: "400分钟", importance: 5 },
                    { name: "十六首弦乐四重奏全集", type: "室内乐集", duration: "700分钟", importance: 5 },
                    { name: "五部钢琴协奏曲全集", type: "钢琴协奏曲集", duration: "200分钟", importance: 5 },
                    { name: "十首小提琴奏鸣曲全集", type: "室内乐", duration: "300分钟", importance: 5 },
                    { name: "迪亚贝利变奏曲 Op.120", type: "钢琴变奏曲", duration: "50分钟", importance: 5 },
                    { name: "庄严弥撒 Op.123", type: "声乐作品", duration: "80分钟", importance: 5 },
                    { name: "费德里奥（完整歌剧）", type: "歌剧", duration: "120分钟", importance: 5 },
                    { name: "大公三重奏 Op.97", type: "室内乐", duration: "40分钟", importance: 5 },
                    { name: "幽灵三重奏 Op.70 No.1", type: "室内乐", duration: "25分钟", importance: 4 },
                    { name: "C大调弥撒曲 Op.86", type: "声乐作品", duration: "50分钟", importance: 4 },
                    { name: "各类序曲、小品与民歌改编", type: "杂集", duration: "180分钟", importance: 3 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "贝多芬创作生涯的整体演进",
                    "不同体裁间的相互影响",
                    "贝多芬对后世作曲家的影响",
                    "古典主义到浪漫主义的过渡"
                ],
                completionRequirement: 8,
                scoreValue: 400,
                focus: ["体系思维", "历史定位"]
            }
        ],
        certificate: {
            name: "贝多芬研究学者证书",
            icon: "🎓",
            description: "已完成贝多芬作品系统性深度研究，掌握其创作全貌与艺术精髓",
            requirements: "完成全部6个阶段学习，累计学习至少60部作品"
        },
        totalWorks: 70,
        recommendedOrder: ["stage1", "stage2", "stage3", "stage4", "stage5", "stage6"],
        learningTips: [
            "建议按阶段顺序学习，每个阶段内部可按作品编号顺序",
            "重点作品（importance:5）建议反复聆听并阅读乐谱",
            "配合阅读贝多芬传记及相关研究文献",
            "可同时聆听不同演奏家的诠释进行对比"
        ]
    },

    
    
    "莫扎特": {
        id: "mozart",
        composer: "莫扎特",
        icon: "🎼",
        period: "古典主义",
        color: "#ff9a3c",
        description: "从神童到大师，探索古典主义音乐的完美典范",
        difficulty: "初级至中级",
        estimatedHours: 100,
        stages: [
            {
                id: "stage1",
                name: "旋律入门",
                description: "感受莫扎特最动人、最著名的旋律",
                icon: "🎧",
                requiredWorks: [
                    { name: "第四十交响曲", type: "交响曲", duration: "30分钟", importance: 5 },
                    { name: "土耳其进行曲", type: "钢琴奏鸣曲乐章", duration: "3分钟", importance: 5 },
                    { name: "小星星变奏曲", type: "钢琴变奏曲", duration: "10分钟", importance: 4 },
                    { name: "第二十一钢琴协奏曲", type: "钢琴协奏曲", duration: "28分钟", importance: 5 },
                    { name: "弦乐小夜曲", type: "小夜曲", duration: "25分钟", importance: 5 },
                    { name: "费加罗婚礼序曲", type: "歌剧序曲", duration: "4分钟", importance: 5 },
                    { name: "D大调嬉游曲", type: "室内乐", duration: "20分钟", importance: 4 },
                    { name: "C大调钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "16分钟", importance: 4 },
                    { name: "G大调弦乐小夜曲", type: "小夜曲", duration: "18分钟", importance: 4 },
                    { name: "魔笛序曲", type: "歌剧序曲", duration: "7分钟", importance: 5 }
                ],
                totalWorks: 10,
                knowledgePoints: [
                    "莫扎特生平与神童时期",
                    "古典主义音乐的基本特征",
                    "奏鸣曲式的简单识别",
                    "莫扎特旋律的歌唱性特点"
                ],
                completionRequirement: 7,
                scoreValue: 100,
                focus: ["旋律记忆", "基本情绪感知"]
            },
            {
                id: "stage2",
                name: "早期才华",
                description: "了解莫扎特青少年时期的惊人创作",
                icon: "👦",
                requiredWorks: [
                    { name: "第一交响曲", type: "交响曲", duration: "12分钟", importance: 3 },
                    { name: "第五小提琴协奏曲", type: "小提琴协奏曲", duration: "28分钟", importance: 4 },
                    { name: "第四小提琴协奏曲", type: "小提琴协奏曲", duration: "25分钟", importance: 4 },
                    { name: "第九钢琴协奏曲", type: "钢琴协奏曲", duration: "26分钟", importance: 4 },
                    { name: "D大调长笛协奏曲", type: "长笛协奏曲", duration: "20分钟", importance: 4 },
                    { name: "降E大调钢琴协奏曲", type: "钢琴协奏曲", duration: "24分钟", importance: 4 },
                    { name: "D大调小号协奏曲", type: "小号协奏曲", duration: "15分钟", importance: 4 },
                    { name: "A大调钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "18分钟", importance: 4 },
                    { name: "降B大调钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "20分钟", importance: 4 },
                    { name: "C大调钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "16分钟", importance: 3 },
                    { name: "巴黎交响曲", type: "交响曲", duration: "20分钟", importance: 4 },
                    { name: "哈夫纳小夜曲", type: "小夜曲", duration: "35分钟", importance: 4 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "莫扎特旅行时期的影响",
                    "协奏曲形式的基本结构",
                    "早期作品中的意大利歌剧影响",
                    "古典乐派的规范与创新"
                ],
                completionRequirement: 8,
                scoreValue: 150,
                focus: ["曲式结构", "乐器特性"]
            },
            {
                id: "stage3",
                name: "维也纳成熟期",
                description: "探索莫扎特在维也纳的创作高峰",
                icon: "🎭",
                requiredWorks: [
                    { name: "第四十一交响曲『朱庇特』", type: "交响曲", duration: "33分钟", importance: 5 },
                    { name: "第四十交响曲", type: "交响曲", duration: "30分钟", importance: 5 },
                    { name: "第三十九交响曲", type: "交响曲", duration: "28分钟", importance: 5 },
                    { name: "费加罗婚礼（精选片段）", type: "歌剧", duration: "40分钟", importance: 5 },
                    { name: "唐璜序曲", type: "歌剧序曲", duration: "6分钟", importance: 5 },
                    { name: "女人皆如此序曲", type: "歌剧序曲", duration: "4分钟", importance: 4 },
                    { name: "第二十三钢琴协奏曲", type: "钢琴协奏曲", duration: "26分钟", importance: 5 },
                    { name: "第二十钢琴协奏曲", type: "钢琴协奏曲", duration: "30分钟", importance: 5 },
                    { name: "第二十四钢琴协奏曲", type: "钢琴协奏曲", duration: "28分钟", importance: 5 },
                    { name: "单簧管协奏曲", type: "单簧管协奏曲", duration: "30分钟", importance: 5 },
                    { name: "圆号协奏曲", type: "圆号协奏曲", duration: "16分钟", importance: 4 },
                    { name: "弦乐四重奏『狩猎』", type: "室内乐", duration: "25分钟", importance: 4 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "莫扎特歌剧的戏剧性特点",
                    "交响曲中的对位技巧",
                    "古典协奏曲的三乐章结构",
                    "维也纳古典乐派的风格特征"
                ],
                completionRequirement: 9,
                scoreValue: 200,
                focus: ["戏剧表现", "复调技法"]
            },
            {
                id: "stage4",
                name: "歌剧世界",
                description: "深入莫扎特歌剧艺术的精华",
                icon: "🎪",
                requiredWorks: [
                    { name: "费加罗婚礼（全剧或精选）", type: "歌剧", duration: "180分钟", importance: 5 },
                    { name: "唐璜（全剧或精选）", type: "歌剧", duration: "180分钟", importance: 5 },
                    { name: "魔笛（全剧或精选）", type: "歌剧", duration: "150分钟", importance: 5 },
                    { name: "女人皆如此（精选）", type: "歌剧", duration: "60分钟", importance: 4 },
                    { name: "伊多梅纽斯（精选）", type: "歌剧", duration: "50分钟", importance: 4 },
                    { name: "后宫诱逃（精选）", type: "歌剧", duration: "45分钟", importance: 4 },
                    { name: "牧人王（精选）", type: "歌剧", duration: "40分钟", importance: 3 },
                    { name: "剧院经理（精选）", type: "歌剧", duration: "30分钟", importance: 3 },
                    { name: "狄托的仁慈（精选）", type: "歌剧", duration: "50分钟", importance: 4 },
                    { name: "C小调弥撒", type: "宗教音乐", duration: "55分钟", importance: 5 },
                    { name: "安魂曲（精选段落）", type: "宗教音乐", duration: "30分钟", importance: 5 },
                    { name: "加冕弥撒", type: "宗教音乐", duration: "45分钟", importance: 4 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "喜歌剧与正歌剧的区别",
                    "莫扎特歌剧中的角色塑造",
                    "宣叙调与咏叹调的功能",
                    "宗教音乐中的戏剧性"
                ],
                completionRequirement: 8,
                scoreValue: 250,
                focus: ["声乐艺术", "戏剧结构"]
            },
            {
                id: "stage5",
                name: "室内乐精粹",
                description: "探索莫扎特室内乐的精致世界",
                icon: "🎻",
                requiredWorks: [
                    { name: "弦乐四重奏『不谐和音』", type: "室内乐", duration: "28分钟", importance: 5 },
                    { name: "弦乐五重奏", type: "室内乐", duration: "35分钟", importance: 5 },
                    { name: "单簧管五重奏", type: "室内乐", duration: "30分钟", importance: 5 },
                    { name: "降E大调钢琴与木管五重奏", type: "室内乐", duration: "25分钟", importance: 4 },
                    { name: "钢琴三重奏", type: "室内乐", duration: "22分钟", importance: 4 },
                    { name: "A大调钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "20分钟", importance: 4 },
                    { name: "C小调钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "18分钟", importance: 4 },
                    { name: "D大调钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "16分钟", importance: 3 },
                    { name: "小提琴奏鸣曲", type: "室内乐", duration: "18分钟", importance: 4 },
                    { name: "长笛四重奏", type: "室内乐", duration: "20分钟", importance: 3 },
                    { name: "双钢琴奏鸣曲", type: "室内乐", duration: "22分钟", importance: 4 },
                    { name: "降B大调钢琴奏鸣曲", type: "钢琴奏鸣曲", duration: "24分钟", importance: 4 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "室内乐的对话性特点",
                    "弦乐四重奏的平衡与对比",
                    "钢琴在室内乐中的角色",
                    "木管乐器音色的运用"
                ],
                completionRequirement: 8,
                scoreValue: 300,
                focus: ["声部平衡", "音色搭配"]
            },
            {
                id: "stage6",
                name: "全集纵览",
                description: "建立对莫扎特作品体系的完整认知",
                icon: "📚",
                requiredWorks: [
                    { name: "四十一部交响曲（精选代表）", type: "交响曲集", duration: "180分钟", importance: 5 },
                    { name: "二十七部钢琴协奏曲（精选代表）", type: "钢琴协奏曲集", duration: "150分钟", importance: 5 },
                    { name: "六部主要歌剧（精选代表）", type: "歌剧集", duration: "240分钟", importance: 5 },
                    { name: "二十三部弦乐四重奏（精选代表）", type: "室内乐集", duration: "120分钟", importance: 5 },
                    { name: "十八部钢琴奏鸣曲（精选代表）", type: "钢琴奏鸣曲集", duration: "90分钟", importance: 5 },
                    { name: "宗教音乐全集（精选代表）", type: "宗教音乐集", duration: "100分钟", importance: 5 },
                    { name: "小夜曲与嬉游曲（精选代表）", type: "管弦乐集", duration: "80分钟", importance: 4 },
                    { name: "协奏曲全集（各类乐器代表）", type: "协奏曲集", duration: "120分钟", importance: 5 },
                    { name: "艺术歌曲与咏叹调（精选）", type: "声乐作品集", duration: "60分钟", importance: 4 },
                    { name: "舞曲与进行曲（精选）", type: "舞曲集", duration: "40分钟", importance: 3 },
                    { name: "未完成作品与片段（精选）", type: "作品片段", duration: "30分钟", importance: 3 },
                    { name: "改编作品与罕见体裁（精选）", type: "杂集", duration: "50分钟", importance: 3 }
                ],
                totalWorks: 12,
                knowledgePoints: [
                    "莫扎特创作生涯的完整脉络",
                    "不同体裁之间的相互影响",
                    "莫扎特对古典主义音乐的贡献",
                    "后世对莫扎特的接受与诠释"
                ],
                completionRequirement: 9,
                scoreValue: 400,
                focus: ["体系整合", "历史评价"]
            }
        ],
        certificate: {
            name: "莫扎特研究学者证书",
            icon: "🎓",
            description: "已完成莫扎特作品系统性深度研究，掌握古典主义音乐的完美典范",
            requirements: "完成全部6个阶段学习，累计学习至少65部作品"
        },
        totalWorks: 70,
        recommendedOrder: ["stage1", "stage2", "stage3", "stage4", "stage5", "stage6"],
        learningTips: [
            "莫扎特作品适合从旋律优美的作品入门",
            "歌剧学习建议先听序曲和著名咏叹调，再欣赏全剧",
            "注意对比莫扎特早期与晚期作品风格的变化",
            "协奏曲学习时可关注独奏乐器与乐队的对话"
        ],
        specialFeatures: [
            "包含歌剧、交响曲、协奏曲、室内乐等多种体裁",
            "特别强调莫扎特旋律的歌唱性和戏剧性",
            "涵盖莫扎特从神童到大师的完整创作历程"
        ]
    },

    
    // 巴赫学习路径
    "巴赫": {
        id: "bach",
        composer: "巴赫",
        icon: "🏛️",
        period: "巴洛克",
        color: "#4CAF50",
        description: "走进复调音乐的建筑之美",
        stages: [
            {
                id: "stage1",
                name: "入门作品",
                description: "感受巴赫音乐的基本特点",
                icon: "🎧",
                requiredWorks: [
                    { name: "G弦上的咏叹调", type: "管弦乐" },
                    { name: "小步舞曲", type: "键盘作品" },
                    { name: "耶稣，人类渴望的喜悦", type: "宗教音乐" }
                ],
                knowledgePoints: [
                    "巴洛克音乐的特点",
                    "巴赫的复调思维",
                    "数字低音的概念"
                ],
                completionRequirement: 2,
                scoreValue: 100
            },
            {
                id: "stage2",
                name: "键盘作品",
                description: "探索巴赫的键盘音乐世界",
                icon: "🎹",
                requiredWorks: [
                    { name: "平均律钢琴曲集", type: "键盘作品" },
                    { name: "法国组曲", type: "组曲" },
                    { name: "英国组曲", type: "组曲" }
                ],
                knowledgePoints: [
                    "平均律的历史意义",
                    "巴洛克组曲的结构",
                    "巴赫的对位技巧"
                ],
                completionRequirement: 2,
                scoreValue: 200
            },
            {
                id: "stage3",
                name: "宗教音乐",
                description: "体验巴赫的宗教音乐深度",
                icon: "⛪",
                requiredWorks: [
                    { name: "马太受难曲", type: "受难曲" },
                    { name: "B小调弥撒", type: "弥撒" },
                    { name: "康塔塔", type: "康塔塔" }
                ],
                knowledgePoints: [
                    "受难曲的形式",
                    "路德宗音乐传统",
                    "巴赫的神学思想"
                ],
                completionRequirement: 2,
                scoreValue: 200
            },
            {
                id: "stage4",
                name: "器乐杰作",
                description: "欣赏巴赫的器乐创作高峰",
                icon: "🎻",
                requiredWorks: [
                    { name: "勃兰登堡协奏曲", type: "协奏曲" },
                    { name: "无伴奏小提琴奏鸣曲", type: "奏鸣曲" },
                    { name: "无伴奏大提琴组曲", type: "组曲" }
                ],
                knowledgePoints: [
                    "大协奏曲的形式",
                    "巴赫的器乐语言",
                    "复调音乐的高峰"
                ],
                completionRequirement: 2,
                scoreValue: 250
            }
        ],
        certificate: {
            name: "巴赫研究证书",
            icon: "🎓",
            description: "已完成巴赫作品系统性学习"
        }
    }
};

// 学习成就定义
const LEARNING_ACHIEVEMENTS = [
    {
        id: "first_path_complete",
        name: "初窥门径",
        icon: "🔑",
        description: "完成第一个作曲家的学习路径",
        condition: (completedPaths) => completedPaths >= 1,
        score: 100
    },
    {
        id: "three_paths_complete",
        name: "博学多闻",
        icon: "📚",
        description: "完成三个作曲家的学习路径",
        condition: (completedPaths) => completedPaths >= 3,
        score: 300
    },
    {
        id: "master_scholar",
        name: "音乐学者",
        icon: "🎓",
        description: "完成五个作曲家的学习路径",
        condition: (completedPaths) => completedPaths >= 5,
        score: 500
    },
    {
        id: "baroque_master",
        name: "巴洛克大师",
        icon: "🏛️",
        description: "完成所有巴洛克时期作曲家的学习路径",
        condition: (completedPathsByPeriod) => completedPathsByPeriod["巴洛克"] >= 1, // 示例，实际需统计
        score: 200
    },
    {
        id: "symphony_expert",
        name: "交响乐专家",
        icon: "🎻",
        description: "聆听超过50部交响曲",
        condition: (stats) => stats.symphonyCount >= 50,
        score: 250
    }
];