'use strict';
window.BEIJI_import(function (lib, game, ui, get, ai, _status) {
    if (!lib.qhlypkg) {
        lib.qhlypkg = [];
    }
    if (!lib.qhly_groupimage) {
        lib.qhly_groupimage = {};
    }
    if (!lib.qhly_groupcolor) {
        lib.qhly_groupcolor = {};
    }
    lib.qhly_groupcolor['bjbei'] = "#00FFFF";
    var taici = {
    };
    lib.qhlypkg.push({
        isExt: true, // 是否是扩展，一般填true
        filterCharacter(name) {
            return name.indexOf('haitu') == 0; // 判断此ID的武将是否属于此皮肤包
        },
        characterNameTranslate(name) {
            // 这里根据武将ID返回其中文名字。
            return get.translation(name);
        },
        characterTaici(name) {
            // 这里返回武将原皮台词。
            return taici[name];
        },

        originSkinInfo(name) {
            var info = {
                // 'qhfl_yuncaocao':'原皮说明。',
            };
            return info[name];
        },
        characterInfo(name) {
            // 这里可以返回角色资料。如不返回则显示get.characterIntro(name)。
        },
        audioOrigin: 'extension/美元杀/audio/',
        audio: 'extension/美元杀/skin/audio/',
        isLutou: lib.config.haitututou, // 判断是否当前启用露头，没有露头皮肤可不需要此项。
        prefix: 'extension/美元杀/image/character', // 原皮前缀，标识原皮肤的位置。
        lutouPrefix: 'extension/美元杀/image/lutou', // 露头前缀，标识露头原皮肤位置
        skin: {
            standard: 'extension/美元杀/skin/standard/', // 可切换普通皮肤的前缀
            lutou: 'extension/美元杀/skin/lutou/', // 可以切换露头皮肤的位置

        },
        skininfo: {
            '子在川上__3': {
                level: "传说",
                translation: "子在川上",
                info: "冰川也是川!",
                order: 1, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '自残形秽': {
                level: "普通",
                translation: "自残形秽",
                info: "",
                order: 1, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },

            '天真浪漫__2': {
                level: "稀有",
                translation: "天真浪漫",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },

            '无上法老__1': {
                level: "稀有",
                translation: "无上法老",

                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '幽夜女神__4': {
                level: "史诗",
                translation: "幽夜女神",

                info: "",
                order: 6, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '荧月女神__4': {
                level: "传说",
                translation: "荧月女神",

                info: "",
                order: 7, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '复生艳后__1': {
                level: "史诗",
                translation: "复生艳后",

                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '艳后魅卫__3': {
                level: "稀有",
                translation: "艳后魅卫",

                info: "",
                order: 4, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '法老雅侍__2': {
                level: "稀有",
                translation: "法老雅侍",

                info: "1",
                order: 1, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '沉沦__2': {
                level: "稀有",
                translation: "沉沦",

                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '劫后余生__2': {
                level: "稀有",
                translation: "劫后余生",

                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '出神入化__1': {
                level: "稀有",
                translation: "出神入化",

                info: "",
                order: 1, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '矩阵再现__4': {
                level: "限定",
                translation: "矩阵再现",

                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'haitu_yuanjie': {
                        order: 1,
                        content: '世间万物，有始有终。<br>所谓选择，皆是虚幻。',
                    },
                    'haitu_rejuzhen': {
                        order: 2,
                        content: '人机之战尚未结束,未来任重道远。<br>真正的敌人，是与你并肩，却暗藏匕首的人。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            "天象有异__3": {
                level: "史诗",
                translation: "天象有异",
                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            "御典浮阁__4": {
                level: "限定",
                translation: "御典浮阁",
                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '滨水屠杀__2': {
                level: "稀有",
                translation: "滨水屠杀",
                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '收容少女__2': {
                level: "稀有",
                translation: "收容少女",
                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '小小孽蜥__2': {
                level: "稀有",
                translation: "小小孽蜥",
                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '动物之友__2': {
                level: "稀有",
                translation: "动物之友",
                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },

            '孜孜不倦__2': {
                level: "史诗",
                translation: "孜孜不倦",
                info: "",
                order: 13, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '梦境崩坏__3': {
                level: "传说",
                translation: "梦境崩坏",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '圣诞小鬼__1': {
                level: "传说",
                translation: "圣诞小鬼",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },

            '粉红抑郁__1': {
                level: "稀有",
                translation: "粉红抑郁",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '洞悉之形__4': {
                level: "传说",
                translation: "洞悉之形",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '鬼畜小熊__4': {
                level: "限定",
                translation: "鬼畜小熊",
                info: "",
                order: 1, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '晨读': {
                level: "史诗",
                translation: "晨读",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '霞望__1': {
                level: "史诗",
                translation: "霞望",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '复活赛__1': {
                level: "史诗",
                translation: "复活赛",
                info: "",
                order: 4, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '地雷少女__2': {
                level: "稀有",
                translation: "地雷少女",
                info: "",
                order: 2, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '像素童工__2': {
                level: "稀有",
                translation: "像素童工",
                info: "",
                order: 2, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '马戏宝贝__4': {
                level: "传说",
                translation: "马戏宝贝",
                info: "",
                order: 7, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '以牌会友__1': {
                level: "史诗",
                translation: "以牌会友",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '亦真亦幻__4': {
                level: "史诗",
                translation: "亦真亦幻",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '旅行糖糖__3': {
                level: "史诗",
                translation: "旅行糖糖",
                info: "",
                order: 11, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '荼毒攻心__3': {
                level: "史诗",
                translation: "荼毒攻心",
                info: "",
                order: 8, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '金芒游侠(动态)__3': {
                level: "史诗",
                translation: "金芒游侠",
                info: "",
                order: 8, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '金芒游侠__3': {
                level: "史诗",
                translation: "金芒游侠",
                info: "",
                order: 8, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '虹火蟒天__3': {
                level: "传说",
                translation: "虹火蟒天",
                info: "",
                order: 8, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '蝴蝶效应__4': {
                level: "传说",
                translation: "蝴蝶效应",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '螃蟹骑士__2': {
                level: "稀有",
                translation: "螃蟹骑士",
                info: "",
                order: 2, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '假扮瞎子__3': {
                level: "史诗",
                translation: "假扮瞎子",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '有惊无险__4': {
                level: "传说",
                translation: "有惊无险",
                info: "",
                order: 5, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '暴风雪__1': {
                level: "史诗",
                translation: "暴风雪",
                info: "",
                order: 2, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '诸行无常__3': {
                level: "传说",
                translation: "诸行无常",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '痛失手足__3': {
                level: "史诗",
                translation: "痛失手足",
                info: "",
                order: 6, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '幽灵蜘蛛__2': {
                level: "稀有",
                translation: "幽灵蜘蛛",
                info: "",
                order: 2, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '幼年助手__1': {
                level: "稀有",
                translation: "幼年助手",
                info: "",
                order: 2, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '箱中司辰__2': {
                level: "稀有",
                translation: "箱中司辰",
                info: "",
                order: 1, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '风雨独行__3': {
                level: "史诗",
                translation: "风雨独行",
                info: "",
                order: 1, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 7,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '弈者无言__4': {
                level: "限定",
                translation: "弈者无言",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '怀旧__2': {
                level: "稀有",
                translation: "怀旧",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '怀旧__3': {
                level: "史诗",
                translation: "怀旧",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '酌光兔影__3': {
                level: "史诗",
                translation: "酌光兔影",
                info: "",
                order: 10, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '雪林迷途__3': {
                level: "史诗",
                translation: "雪林迷途",
                info: "",
                order: 10, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '仲夜星观__3': {
                level: "史诗",
                translation: "仲夜星观",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '刺身之夜__4': {
                level: "传说",
                translation: "刺身之夜",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '戏剧大师__2': {
                level: "稀有",
                translation: "戏剧大师",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '汀上武士__3': {
                level: "史诗",
                translation: "汀上武士",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '英伦女仆__3': {
                level: "史诗",
                translation: "英伦女仆",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '重返赛博__4': {
                level: "传说",
                translation: "重返赛博",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '春日手信__4': {
                level: "限定",
                translation: "春日手信",
                info: "",
                order: 3, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '星风血雨__4': {
                level: "限定",
                translation: "星风血雨",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '镜花水月': {
                level: "稀有",
                translation: "镜花水月",
                info: "",
                order: 1, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '霓虹之路__4': {
                level: "限定",
                translation: "霓虹之路",
                info: "",
                order: 9, // 显示顺序，号越小越前面。
                skill: {
                    'ql_aaa': {
                        order: 1,
                        content: '台词1。<br>台词2。',
                    },
                    'die': {
                        content: '',
                    }
                }
            },
            '星海蝶烬': {
                level: "至臻",
                translation: "星海蝶烬",
                info: "流萤动态皮肤，含独立出框动作与技能演出。",
                order: 4,
                skill: {}
            },
            '星夜言灵': {
                level: "至臻",
                translation: "星夜言灵",
                info: "",
                order: 2, // 显示顺序，号越小越前面。
                skill: {
                }
            },
        },

        forbidEditTaici: false,
    });
});
