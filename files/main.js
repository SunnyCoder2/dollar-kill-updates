import { lib, game, ui, get, ai, _status } from "./engine.js";
import { characters as characterPack } from "./character.js";
import { cardscript } from "./cards.js";
import { installDollarChooseCharacter, injectkaiheibinglinPool } from "./choose-character.js";
import { installDollarBanSystem } from "./ban.js";
import { trainingEntries, offerTraining, installLihun } from "./training.js";
import { starSkills, starSkillTranslate, installStarSkills } from "./star-skill.js";
import { gelinPack } from './gelin/gelin.js';
import { createXiulianManager } from "./xiulian/xiulian.js";
import { loadVirtualItems } from "./virtual-acc/items.js";
import { createVirtualAccManager } from "./virtual-acc/virtual-acc.js";
import { createTaskSystem, TASK_ITEM_META, TASK_BOX_IDS, STARTER_CHARACTERS, rollTaskCharacter, renderTaskPanel } from "./task-system.js";
import { checkDollarUpdate } from "./updater.js";
import { EXTENSION_VERSION } from "./version.js";
import { installFireflySkin } from "./firefly-skin.js";
import { installKafkaDynamicSkin } from "./kafka-skin.js";
import { installDollarCatalogue } from "./catalogue/catalogue.js";
import { createSocialPhone } from "./catalogue/social-phone.js";
import { openLibraryHall } from "./catalogue/library.js";
export const type = "extension";

const haituMartialSkills = [];
const haituMagicSkills = [];
const haituPoliticsSkills = [];
const haituTechSkills = [];
const haituSpecialSkills = [];
const haituSkillFxTypeMap = Object.create(null);
const haituSkillFxGroups = {
    martial: haituMartialSkills,
    magic: haituMagicSkills,
    politics: haituPoliticsSkills,
    tech: haituTechSkills,
    special: haituSpecialSkills,
};

const HAITU_SKILL_FX_CHARACTER_TYPES = {
    haitu_afu: "martial",
    haitu_yuehan_huokewude: "martial",
    haitu_Cobb: "magic",
    haitu_kafuka: "magic",
    haitu_neo: "tech",
    haitu_PeterParker: "tech",
    haitu_Tony_Stark: "tech",
    haitu_professor: "tech",
    haitu_sunquan: "politics",
    haitu_verting: "tech",
};

const HAITU_CHARACTER_SKILL_IDS = [
    "Marvel_jisu", "Marvel_menpiao", "Marvel_zhugan", "YS_mimou", "YS_nance", "YS_qiexi",
    "_haitu_random_skin", "_haitu_zhizuoshu_skill", "anying", "aoshu", "asyouzhang", "ayuling",
    "azaowu", "bianxing2", "bimeng", "bingdong", "bingjia", "bingjia2",
    "bingpotong", "bingshi", "bingshi2", "bingshuang", "bingyan", "biri",
    "buwendingyibian_ai1", "buwendingyibian_ai2", "buwendingyibian_lose", "bzhuiji", "chongsheng", "chouhuo",
    "chuidiao", "chunbing", "dinvxuanshuang_skill", "ducai2", "ducai3", "dunji",
    "duxin", "duzhang", "duzhang2", "enze", "fbeifa", "fems_yanyi",
    "fengnu", "fengxian", "fengxing", "fengxing2", "fenlie", "fnaf_canchuan",
    "fnaf_factory", "fnaf_wanghuo", "fnaf_yichong", "fuhua", "fuhua2", "fuhua3",
    "fushi", "fuwen", "g_jinlianzhu", "g_shihuifen", "gjyuheng_plus_skill", "gjyuheng_plus_temp",
    "gjyuheng_pro_skill", "gjyuheng_skill", "gudonggeng", "guozai", "guozai2", "guozaix",
    "guozaix2", "gw_kunenfayin", "gw_nuhaifengbao", "gw_qinpendayu", "haiti_hengsuang", "haitu_Alexander",
    "haitu_Askill", "haitu_Berliner", "haitu_Bskill", "haitu_Halloween", "haitu_Lskill", "haitu_Marvel_caosi",
    "haitu_Marvel_ganying", "haitu_Matrix", "haitu_PK", "haitu_anhun", "haitu_aogu", "haitu_aoyi",
    "haitu_baitong", "haitu_baoguang", "haitu_baoping", "haitu_bati", "haitu_beici", "haitu_bgm",
    "haitu_bianzhi", "haitu_bingxi", "haitu_bingxin", "haitu_camo", "haitu_cancel", "haitu_cefeng",
    "haitu_cewai", "haitu_changban", "haitu_chaoti", "haitu_chaoyu", "haitu_chengxiao", "haitu_chenxing",
    "haitu_chongsheng", "haitu_chuangshi", "haitu_chuanlu", "haitu_chue", "haitu_cizhang", "haitu_conglong",
    "haitu_cunshen", "haitu_dangxian", "haitu_daohuo", "haitu_daomeng", "haitu_diangong", "haitu_dianping",
    "haitu_diaobing", "haitu_diedang", "haitu_diegui", "haitu_dinglv", "haitu_dongchao", "haitu_doumao",
    "haitu_ducai", "haitu_duobao", "haitu_duotian", "haitu_dushi", "haitu_duxiao", "haitu_duxiu",
    "haitu_dy_benglie", "haitu_dy_bihu", "haitu_dy_cisha", "haitu_dy_cisha_give", "haitu_dy_jufen", "haitu_dy_xuanshang",
    "haitu_edou", "haitu_ehou", "haitu_erru", "haitu_fanshi", "haitu_feiyan", "haitu_fengxian",
    "haitu_fnaf_changyuan", "haitu_fnaf_duohai", "haitu_fnaf_hailie", "haitu_fnaf_huayan", "haitu_fnaf_jiexin", "haitu_fnaf_jinwu",
    "haitu_fnaf_juantu", "haitu_fnaf_juantu_backup", "haitu_fnaf_lingti", "haitu_fnaf_qihun", "haitu_fnaf_qiongzhui", "haitu_fnaf_ranhaitu",
    "haitu_fnaf_ruyu", "haitu_fnaf_xiezou", "haitu_fnaf_xunshi", "haitu_fnaf_yejing", "haitu_fnaf_yexun", "haitu_fnaf_yidong",
    "haitu_fnaf_yingsu", "haitu_fnaf_yujie", "haitu_fnaf_zuosui", "haitu_fugui", "haitu_fuquan", "haitu_fushi",
    "haitu_gangqu", "haitu_ganyu", "haitu_ghost", "haitu_goldcity", "haitu_guance", "haitu_guangyi",
    "haitu_guangying", "haitu_guozai", "haitu_haike", "haitu_hamuna", "haitu_hanchang", "haitu_haogao",
    "haitu_hexin", "haitu_honglong", "haitu_honglun", "haitu_huahun", "haitu_hualiao", "haitu_huanhua",
    "haitu_huazhao", "haitu_huimeng", "haitu_hundun", "haitu_huzhou", "haitu_jiahuo", "haitu_jian",
    "haitu_jianli", "haitu_jianlin", "haitu_jianyi", "haitu_jiayi", "haitu_jiebian", "haitu_jieduan",
    "haitu_jieyan", "haitu_jieyi", "haitu_jiezao", "haitu_jiezhi", "haitu_jifu", "haitu_jigong",
    "haitu_jihuo", "haitu_jinci", "haitu_jingfang", "haitu_jingguai", "haitu_jinghuan", "haitu_jinqu",
    "haitu_jiushe", "haitu_jiuyuan", "haitu_jixiang", "haitu_jixing", "haitu_juelie", "haitu_juling",
    "haitu_juxi", "haitu_juzhen", "haitu_juzhu", "haitu_juzhu_get", "haitu_kaizeng", "haitu_kehua",
    "haitu_kexian", "haitu_kuanghua", "haitu_kuangxiang", "haitu_kuqiu", "haitu_lake", "haitu_leilian",
    "haitu_lianjin", "haitu_liaoyu", "haitu_library", "haitu_lietou", "haitu_lingdao", "haitu_linglong",
    "haitu_lingong", "haitu_lingqiao", "haitu_liushou", "haitu_liwen", "haitu_luedi", "haitu_lundu",
    "haitu_mangchong", "haitu_mijing", "haitu_mingyu", "haitu_moguo", "haitu_moshen", "haitu_move",
    "haitu_muran", "haitu_musicroom", "haitu_naji", "haitu_nangjian", "haitu_neiluan", "haitu_ol_linghan",
    "haitu_ol_shuyue", "haitu_ol_xuanpo", "haitu_ol_zhefu", "haitu_olfanpu", "haitu_olyuji", "haitu_poe",
    "haitu_polu", "haitu_puqu", "haitu_qianlin", "haitu_qianmeng", "haitu_qianying", "haitu_qiaozhuo",
    "haitu_qichong", "haitu_qieru", "haitu_qiling", "haitu_qingxi", "haitu_qiuzheng", "haitu_qixin",
    "haitu_quanbian", "haitu_qushen", "haitu_rainCandy_music", "haitu_re_tiaolv", "haitu_re_xiangting", "haitu_re_zhongbai",
    "haitu_rebenghai", "haitu_rebusi", "haitu_reduxiao", "haitu_reganyu", "haitu_rejuzhen", "haitu_remojian",
    "haitu_reolyuji", "haitu_reranxin", "haitu_reshixin", "haitu_revolute", "haitu_rexiaoci", "haitu_rexiezou",
    "haitu_rexihuo", "haitu_reyemao", "haitu_reyuekong", "haitu_rezhilan", "haitu_rezhimeng", "haitu_rezibi",
    "haitu_rongrong", "haitu_rouku", "haitu_ruxi", "haitu_santa", "haitu_saohei", "haitu_saoluan",
    "haitu_scene", "haitu_scpchaoyu", "haitu_shanchou", "haitu_shangzhan", "haitu_shencan", "haitu_shengdun",
    "haitu_shengjian", "haitu_shengyan", "haitu_shenqu", "haitu_shenquan", "haitu_shenxuan", "haitu_shenyou",
    "haitu_shetong", "haitu_sheying", "haitu_shiren", "haitu_shiyan", "haitu_shiying", "haitu_shouhu",
    "haitu_shouwu", "haitu_shown", "haitu_shubei", "haitu_shuchu", "haitu_shuji", "haitu_shuxiu",
    "haitu_shuyou", "haitu_sifu", "haitu_sishi", "haitu_sp_congjian", "haitu_sp_guanxing", "haitu_sp_guhuo",
    "haitu_sp_huoshou", "haitu_sp_jueqing", "haitu_sp_kongcheng", "haitu_sp_kuanggu", "haitu_sp_luanwu", "haitu_sp_luoshen",
    "haitu_sp_qingguo", "haitu_sp_tiandu", "haitu_sp_tuntian", "haitu_sp_wansha", "haitu_sp_weimu", "haitu_sp_xiaoyong",
    "haitu_sp_xiongluan", "haitu_sp_yiji", "haitu_sp_zaiqi", "haitu_suigeng", "haitu_suoji", "haitu_theater",
    "haitu_tiangong", "haitu_tianjia", "haitu_tianxin", "haitu_tiaodou", "haitu_tiaoji", "haitu_tiaolv",
    "haitu_tiemu", "haitu_tiewan", "haitu_tiexue", "haitu_touwei", "haitu_trangle", "haitu_tubian",
    "haitu_tucheng", "haitu_tuntian", "haitu_tuteng", "haitu_wantong", "haitu_weilie", "haitu_weishan",
    "haitu_weishe", "haitu_wude", "haitu_wuyuan", "haitu_xiangsha", "haitu_xianmeng", "haitu_xianshi",
    "haitu_xiaoci", "haitu_xiaoqiao", "haitu_xibing", "haitu_xieli", "haitu_xiezhan", "haitu_xiezou",
    "haitu_xihuo", "haitu_xinghan", "haitu_xizheng", "haitu_xuanji", "haitu_xuanju", "haitu_xuetu",
    "haitu_yangliu", "haitu_yanhua", "haitu_yanling", "haitu_yanzao", "haitu_yaoluan", "haitu_yeguang",
    "haitu_yewu", "haitu_yidu", "haitu_yingbiannote", "haitu_yinjun", "haitu_yishi", "haitu_yiwei",
    "haitu_yixu", "haitu_yongrong", "haitu_yongsui", "haitu_youji", "haitu_yuanjie", "haitu_yubian",
    "haitu_yuekong", "haitu_yuhe", "haitu_yupan", "haitu_yushen", "haitu_yuting", "haitu_zaibian",
    "haitu_zaodong", "haitu_zaoshi", "haitu_zhengfu", "haitu_zhenglei", "haitu_zhenguo", "haitu_zhesi",
    "haitu_zhiheng", "haitu_zhihuan", "haitu_zhijue", "haitu_zhijue_guhuo", "haitu_zhilan", "haitu_zhili",
    "haitu_zhimeng", "haitu_zhinian", "haitu_zhipu", "haitu_zhiwu", "haitu_zhongbai", "haitu_zhongbao",
    "haitu_zhujun", "haitu_zhuluan", "haitu_zibi", "haitu_zjz_jiangshi", "haitu_zongji", "haitu_zongjiu",
    "haitu_zongse", "haitu_zongtong", "haitu_zongzuan", "haitu_zoubi", "haitu_zuling", "haitushiqu",
    "hannu", "hanshuang", "heilonglinpian", "hhudun", "hiatu_gongzhi", "hiatu_zhiqiang",
    "hllingxi", "hlongyi", "hongxi", "hsbaowu_cangbaotu", "hsbaowu_huangjinyuanhou", "hsbaowu_huangjinyuanhou2",
    "hsdusu_shinancao", "hsguimou", "hshuanling", "hshuanyu", "hsmengjing_mengye", "hsnitai",
    "hspuzhao", "hstianqi", "hstianqi_dalian", "hstianqi_shali", "hswuji", "hsxingyi",
    "hsyanxin", "hualing", "huanfeng", "huanjue", "huanwu", "jd_guafuzhe_skill",
    "jd_huantong", "jd_jianwo", "jd_shishang", "jd_tianhuo", "jd_yvyv", "jianren",
    "jiaohui", "jihuo", "jingcu", "jingmeng", "jingxiang", "jinhua",
    "jinzhou", "jixuan", "kekao", "kongwu", "kongwu2", "kqizhou",
    "kuixin", "lianjin", "lianzhan", "lianzhan2", "liechao", "liehun",
    "lieqi", "lieyang", "lieyang2", "lingzhou", "liyutang", "luoshi",
    "luyugeng", "malymowang", "maoxian", "mapodoufu", "marvel_yanfa", "marvel_zhujia",
    "mdzhoufu", "mdzhoufu2", "mengun", "mengun2", "mengye", "mengye2",
    "mengye3", "midian", "mieshi", "mizhilianou", "mny_dy_huanhun", "mny_dy_kuangsha",
    "mny_dy_xihun", "mobao", "mobao2", "mobao3", "molicha", "moxie",
    "moyao", "mutoumianju_skill", "muyin", "nianfu", "nsaiqi", "nsbeiming",
    "nuyan", "nuyan2", "oldduxin", "oldenze", "oldfbeifa", "oldfenlie",
    "oldfushi", "oldhanshuang", "oldhuanjue", "oldmalymowang", "oldshifa", "oldyanshu",
    "oldyulu", "oldzhanhou", "peiyu", "peiyu2", "pyuhuo", "qianfu",
    "qianfu2", "qianghua", "qianghua2", "qianghuax", "qianhou", "qingliu",
    "qingtian", "qingtuan", "qingzun", "qths_baiyang", "qths_chizhuo", "qths_cizhe",
    "qths_fennu", "qths_hanqiong", "qths_hongfang", "qths_jiuyv", "qths_kuangzhan", "qths_tianwu",
    "qths_tongban", "qths_xinglei", "qths_yeqv", "qy_wanwu", "re_aoshu", "re_bingjia",
    "re_hs_maoxian", "re_qisha", "re_zhaomingdan", "ronghuo", "ronghuo2", "s_tuteng",
    "shengdun", "shengguang", "shengteng", "shengyan", "shengyan2", "shengzhang",
    "shifa", "shihuifen", "shijie", "shimo", "shixu", "shouji",
    "shouwang", "shouwang2", "srjici", "stuxi", "stuxi2", "szbianshen",
    "tanhuadong", "tanmi", "tansuo", "tom_buzhe", "tom_jueci", "tom_yemao",
    "tqchuanyue", "trigger", "ts_bianxun", "ts_buran", "ts_chanjv", "ts_chuandeng",
    "ts_daiquan", "ts_fuji", "ts_hongdu", "ts_jinmi", "ts_jiushi", "ts_muji",
    "ts_pianlie", "ts_qiangliang", "ts_qiangliang_weak", "ts_qiehou", "ts_qvxie", "ts_shixian",
    "ts_shuihuo", "ts_weibang", "ts_xiefu", "ts_zhili", "ts_zhuzong", "tuteng",
    "tuteng1", "tuteng2", "tuteng3", "tuteng4", "tuteng5", "tuteng6",
    "tuteng7", "tuteng8", "tuteng_h", "tuteng_lose", "tuteng_s", "wlianji",
    "wxuying", "wzhanyi", "xiajiao", "xiajiao2", "xiajiao3", "xianji",
    "xianji2", "xianji3", "xianzhi", "xiaorong", "xieneng", "xin_baizhao",
    "xin_lianxin", "xinci", "xingluo", "xiubu", "xiyong", "xjumo",
    "xmojian", "xshixin", "xueren", "xunbao", "xunbao2", "yanshu",
    "yibian", "yindan", "yingxi", "yingxi2", "yinzong", "yiwen",
    "yiwen2", "ylyuchu", "yougeng", "ysjqisha", "yuanbaorou", "yuansu",
    "yuanzheng", "yuelu", "yufa", "yufa2", "yufa3", "yulu",
    "yunvyuanshen_skill", "yushou", "yushou_huofu", "yushou_leiouke", "yushou_lose", "yushou_misha",
    "zengli", "zhanhou", "zhaochao", "zhaochao2", "zhongji", "zhongjia",
    "zhoujiang", "zhuilie", "zhuizong", "ziyangdan", "zuling", "zuzhou",
];

const HAITU_SKILL_FX_SKILL_TYPES = {
    ts_zhengjun: "politics",
    ts_mengji: "politics",
    ts_hushu: "martial",
    ts_youtu: "martial",
    ts_shanhan: "tech",
    ts_tieliu: "tech",
    ts_qianggong: "martial",
    ts_bawang: "politics",
    ts_xietiao: "magic",
    old_baizhao: "martial",
    xin_baizhao: "martial",
    haitu_yongrong: "martial",
    re_bingjia: "magic",
    bingjia: "magic",
    bingjia2: "magic",
    haitu_huzhou: "magic",
    haitu_shiying: "tech",
    haitu_chaoyu: "tech",
    haitu_scpchaoyu: "tech",
    ts_chuandeng: "politics",
    haitu_cunshen: "politics",
    haitu_jiushe: "politics",
    haitu_jiezao: "politics",
    haitu_kuqiu: "politics",
    haitu_jian: "politics",
    jd_shishang: "special",
    re_qisha: "magic",
    haitu_qianmeng: "magic",
    haitu_zhimeng: "magic",
    haitu_yuting: "magic",
    qths_fennu: "martial",
    qths_kuangzhan: "martial",
    qths_chizhuo: "magic",
    haitu_aogu: "politics",
    haitu_chenxing: "magic",
    haitu_duotian: "magic",
    haitu_ducai: "politics",
    haitu_zhengfu: "martial",
    haitu_weishe: "politics",
    haitu_naji: "magic",
    haitu_Bskill: "politics",
    jd_jianwo: "tech",
    haitu_tiexue: "politics",
    haitu_qieru: "politics",
    haitu_qixin: "politics",
    haitu_weilie: "martial",
    haitu_daohuo: "politics",
    haitu_lingong: "martial",
    haiti_hengsuang: "magic",
    haitu_fugui: "politics",
    haitu_zhujun: "martial",
    haitu_dianping: "politics",
    haitu_zongji: "politics",
    haitu_zongse: "politics",
    haitu_zongjiu: "politics",
    haitu_jiahuo: "politics",
    haitu_yidu: "politics",
    haitu_xiangsha: "martial",
    haitu_jixiang: "tech",
    haitu_rexiaoci: "tech",
    haitu_kuanghua: "martial",
    haitu_scpchaoyu: "tech",
    haitu_guangyi: "magic",
    haitu_shouwu: "martial",
    haitu_dinglv: "tech",
    haitu_qiuzheng: "tech",
    haitu_xuanji: "tech",
    haitu_tiangong: "tech",
    haitu_yanhua: "tech",
    haitu_tubian: "tech",
    haitu_tianxin: "tech",
    haitu_yixu: "tech",
    haitu_Askill: "martial",
    haitu_jianli: "martial",
    haitu_fuquan: "politics",
    haitu_neiluan: "politics",
    haitu_yinjun: "martial",
    haitu_huimeng: "magic",
    haitu_rongrong: "magic",
    haitu_wantong: "politics",
    haitu_liushou: "politics",
    haitu_lingqiao: "martial",
    haitu_diangong: "tech",
    haitu_shangzhan: "politics",
    haitu_lietou: "politics",
    haitu_xuanju: "politics",
    haitu_jiuyuan: "politics",
    haitu_quanbian: "politics",
    haitu_rouku: "magic",
    haitu_yanling: "magic",
    haitu_bingxin: "magic",
    haitu_jiezhi: "politics",
    jd_tianhuo: "magic",
    haitu_weidao: "martial",
    haitu_qiangjian: "politics",
    haitu_yingwu: "martial",
    haitu_zaohua: "politics",
    haitu_qinhu: "politics",
    haitu_dengming: "magic",
    haitu_tongxie: "politics",
    haitu_tianmeng: "magic",
    haitu_weishan: "politics",
    haitu_tiewan: "politics",
    haitu_yuekong: "magic",
    haitu_aoyi: "magic",
    haitu_shengjian: "martial",
    haitu_shenquan: "magic",
    haitu_lingdao: "tech",
    haitu_ren: "martial",
    haitu_daomeng: "magic",
    haitu_yuting: "magic",
    haitu_qianmeng: "magic",
    haitu_zhimeng: "magic",
    dy_daomeng: "magic",
    haitu_tiaolv: "magic",
    haitu_re_tiaolv: "magic",
    haitu_zhiheng: "politics",
    ssr_zhiheng: "politics",
    haitu_yuanjie: "tech",
    hkdg_dy_yuanjie: "tech",
    haitu_rejuzhen: "tech",
    haitu_Marvel_ganying: "tech",
    haitu_Marvel_caosi: "tech",
    haitu_re_xiangting: "tech",
    haitu_re_tiaolv: "magic",
};

const HAITU_SKILL_FX_PROMPT = {
    martial: { tag: "武术技能", verb: "施展了武术" },
    magic: { tag: "法术技能", verb: "释放了魔法" },
    politics: { tag: "权术技能", verb: "操弄权术" },
    tech: { tag: "技术技能", verb: "使用了超能力" },
    special: { tag: "特殊技能", verb: "触发了特殊异象" },
};

function haituSkillFxDisplayName(skill) {
    let label = get.translation(skill);
    if (!label || label === skill) {
        const info = lib.skill && lib.skill[skill];
        label = (info && info.name) || (lib.translate && lib.translate[skill]) || "";
    }
    if (label && get.plainText) label = get.plainText(label);
    if (!label || label === skill) {
        label = String(skill).replace(/^(haitu_|ts_|qths_|jd_|mny_|fnaf_|re_|hiatu_)/, "").replace(/_/g, " ");
    }
    return label || skill;
}

function haituSkillFxUserEnabled() {
    return !(lib.config && lib.config.extension_美元杀_haitu_skillEffects === false);
}

function haituSkillFxUserPosition() {
    const value = lib.config && lib.config.extension_美元杀_haitu_skillEffectPosition;
    return value === 1 || value === "1" || value === "屏幕" || value === "screen" ? "screen" : "card";
}

function haituSkillFxShowPrompt(player, type, skill) {
    const meta = HAITU_SKILL_FX_PROMPT[type];
    if (!meta || !document || !document.body) return;
    let playerName = (get.translation(player) || (player && player.name) || "某角色");
    try {
        playerName = typeof get.plainText === "function" ? get.plainText(playerName) : String(playerName).replace(/<[^>]+>/g, "");
    } catch (error) {
        playerName = String(playerName).replace(/<[^>]+>/g, "");
    }
    if (!playerName) playerName = "某角色";
    const skillName = haituSkillFxDisplayName(skill);
    const specialText = type === "special" ? HAITU_SPECIAL_SKILL_PROMPTS[skill] : "";
    const text = specialText || (playerName + meta.verb + "【" + skillName + "】");
    if (typeof game.log === "function") game.log(text);
    let container = document.getElementById("haitu-skill-fx-tips");
    if (!container) {
        container = document.createElement("div");
        container.id = "haitu-skill-fx-tips";
        container.className = "haitu-skill-fx-tips";
        document.body.appendChild(container);
    }
    const tip = document.createElement("div");
    tip.className = "haitu-skill-fx-tip haitu-skill-fx-tip-" + type;
    tip.textContent = text;
    container.appendChild(tip);
    while (container.childElementCount > 3) container.firstElementChild.remove();
    setTimeout(function () {
        tip.classList.add("out");
        setTimeout(function () {
            tip.remove();
            if (container && !container.childElementCount) container.remove();
        }, 260);
    }, 1700);
}

function haituSkillFxDecadeUIEnabled() {
    try {
        if (typeof game.hasExtension === "function") return !!game.hasExtension("十周年UI");
        return !!(lib.config && lib.config["extension_十周年UI_enable"]);
    } catch (error) {
        return false;
    }
}

const HAITU_SKILL_FX_BOOST_COLORS = {
    martial: "255, 100, 35",
    magic: "190, 110, 255",
    politics: "235, 190, 90",
    tech: "70, 255, 215",
};

function haituSkillFxDecadeFlash(player, type, position) {
    if (!document || !document.body) return;
    let cx = (window.innerWidth || 1280) / 2;
    let cy = (window.innerHeight || 720) / 2;
    if (position !== "screen" && player && player.getBoundingClientRect) {
        const rect = player.getBoundingClientRect();
        if (rect.width && rect.height) {
            cx = rect.left + rect.width / 2;
            cy = rect.top + rect.height / 2;
        }
    }
    const flash = document.createElement("div");
    flash.className = "haitu-decade-fx-flash haitu-decade-fx-flash-" + type;
    flash.style.setProperty("--haitu-fx-x", cx + "px");
    flash.style.setProperty("--haitu-fx-y", cy + "px");
    flash.style.setProperty("--haitu-fx-color", "rgba(" + (HAITU_SKILL_FX_BOOST_COLORS[type] || "255, 220, 150") + ", 0.5)");
    document.body.appendChild(flash);
    setTimeout(function () { flash.remove(); }, 820);
}

const HAITU_SPECIAL_SKILL_PROMPTS = {
    jd_shishang: "飞萤扑火，向死而生",
};

const HAITU_SKILL_FX_WORDS = {
    tech: ["科技", "机械", "机器", "电子", "电脑", "网络", "黑客", "程序", "人工智能", "超能力", "变种", "蜘蛛", "钢铁", "装甲", "外星", "宇宙", "时空", "量子", "基因", "辐射", "感应", "源界", "矩阵", "虚拟", "数据", "未来", "赛博", "机器人", "仿生"],
    magic: ["魔法", "法术", "巫", "咒", "神", "魔", "龙", "灵魂", "幻", "梦", "仙", "妖", "鬼", "元素", "炼金", "预言", "仪式", "言灵", "符", "阵", "道术", "通灵", "召唤"],
    politics: ["政治", "总统", "国王", "皇帝", "王", "帝", "权", "谋", "官", "宰相", "军师", "外交", "统治", "党", "选举", "财", "商", "资本", "经济", "谈判", "离间", "制衡", "政权"],
};

function haituSkillFxPlainText(value) {
    if (typeof value !== "string") return "";
    try {
        return typeof get.plainText === "function" ? get.plainText(value) : value.replace(/<[^>]+>/g, "");
    } catch (error) {
        return value.replace(/<[^>]+>/g, "");
    }
}

function haituSkillFxInferCharacterType(characterId) {
    if (HAITU_SKILL_FX_CHARACTER_TYPES[characterId]) return HAITU_SKILL_FX_CHARACTER_TYPES[characterId];
    const name = haituSkillFxPlainText(lib.translate[characterId] || characterId);
    const desc = haituSkillFxPlainText(lib.translate[characterId + "_info"] || "");
    const text = name + " " + desc;
    for (const type of ["tech", "magic", "politics"]) {
        if (HAITU_SKILL_FX_WORDS[type].some(word => text.includes(word))) return type;
    }
    return "martial";
}

function haituSkillFxInferFromSkill(skillId, baseMap) {
    const info = (lib.skill && lib.skill[skillId]) || {};
    const refs = [];
    for (const key of ["sourceSkill", "parentSkill", "mainSkill", "originSkill", "group"]) {
        const value = info[key];
        if (typeof value === "string") refs.push(value);
        else if (Array.isArray(value)) refs.push(...value.filter(item => typeof item === "string"));
    }
    for (const ref of refs) {
        if (baseMap[ref]) return baseMap[ref];
    }
    let base = skillId;
    while (base && base.indexOf("_") > 0) {
        base = base.slice(0, base.lastIndexOf("_"));
        if (baseMap[base]) return baseMap[base];
    }
    const label = haituSkillFxPlainText(lib.translate && (lib.translate[skillId + "_info"] || lib.translate[skillId]) || "");
    for (const type of ["tech", "magic", "politics"]) {
        if (HAITU_SKILL_FX_WORDS[type].some(word => label.includes(word))) return type;
    }
    return "martial";
}

function installCharacterBackgroundFallback() {
    if (typeof HTMLDivElement === "undefined" || !HTMLDivElement.prototype) return;
    const current = HTMLDivElement.prototype.setBackground;
    if (typeof current !== "function" || current.__haituAsyncFallback) return;
    const original = current;
    const imageCache = new Map();
    const toUrl = value => {
        let path = String(value || "").trim();
        if (!path) return "";
        for (let i = 0; i < 3; i++) {
            if (path.startsWith("img:")) path = path.slice(4);
            else if (path.startsWith("ext:")) path = "extension/" + path.slice(4);
            else if (path.startsWith("image:")) path = path.slice(6);
            else if (path.startsWith("db:") || path.startsWith("character:")) return "";
            else break;
        }
        path = path.replace(/\\/g, "/");
        if (!/\.(jpe?g|png|webp|gif)$/i.test(path)) return "";
        if (/^(https?:|data:|blob:|file:)/i.test(path)) return path;
        return (lib.assetURL || "") + path;
    };
    const loadImage = url => {
        if (imageCache.has(url)) return imageCache.get(url);
        const promise = new Promise(resolve => {
            const image = new Image();
            image.onload = () => resolve(true);
            image.onerror = () => resolve(false);
            image.src = url;
        });
        imageCache.set(url, promise);
        return promise;
    };
    HTMLDivElement.prototype.setBackground = function(name, type, ext, subfolder, ...rest) {
        const result = original.call(this, name, type, ext, subfolder, ...rest);
        try {
            if (type !== "character" || typeof name !== "string") return result;
            const token = (this.__haituBgToken || 0) + 1;
            this.__haituBgToken = token;
            const info = get.character(name);
            const candidates = [];
            const add = value => {
                const url = toUrl(value);
                if (url && !candidates.includes(url)) candidates.push(url);
            };
            if (info) {
                add(info.img);
                const tags = Array.isArray(info) ? (Array.isArray(info[4]) ? info[4] : []) : (Array.isArray(info.trashBin) ? info.trashBin : []);
                for (const tag of tags) if (typeof tag === "string") add(tag);
            }
            const baseName = name.split("::").pop();
            if (baseName) {
                add("image/character/" + baseName + ".jpg");
                add("image/character/" + baseName + ".png");
                if (baseName.startsWith("haitu_")) {
                    add("extension/美元杀/image/character/" + baseName + ".jpg");
                    add("extension/美元杀/image/character/" + baseName + ".png");
                }
            }
            const skinEntry = lib.config && lib.config.skin && lib.config.skin[name];
            const skinUrl = (!ext || !String(ext).includes("noskin")) && Array.isArray(skinEntry) ? toUrl(skinEntry[1]) : "";
            const sex = info && ["male", "female", "double"].includes(info[0]) ? info[0] : "male";
            const defaultPath = (lib.characterDefaultPicturePath || "image/character/default_silhouette_") + sex + ".jpg";
            const defaultUrl = toUrl(defaultPath);
            (async () => {
                let originalUrl = "";
                for (const url of candidates) {
                    if (await loadImage(url)) { originalUrl = url; break; }
                }
                const skinOk = skinUrl ? await loadImage(skinUrl) : false;
                if (this.__haituBgToken !== token) return;
                const layers = [];
                if (skinOk) layers.push(skinUrl);
                if (originalUrl && originalUrl !== skinUrl) layers.push(originalUrl);
                if (defaultUrl) layers.push(defaultUrl);
                if (layers.length) this.style.backgroundImage = layers.map(url => 'url("' + url + '")').join(",");
            })();
        } catch (error) {}
        return result;
    };
    HTMLDivElement.prototype.setBackground.__haituAsyncFallback = true;
    HTMLDivElement.prototype.__haituFallbackInstalled = true;
}

const HAITU_SKILL_FX_IGNORED = new Set(["_changjing", "_haitu_random_skin", "haitu_bgm", "haitu_tianjia", "haitu_cancel"]);

function haituSkillFxIsMechanic(skill) {
    if (!skill) return true;
    return HAITU_SKILL_FX_IGNORED.has(skill) ||
        /^_haitu_/.test(skill) ||
        /^haitu_yq_/.test(skill) ||
        /^haitu_dy_/.test(skill) ||
        /^haitu_stock/.test(skill) ||
        /^haitu_skin/.test(skill) ||
        /^haitu_huanfu/.test(skill) ||
        /^haitu_scene/.test(skill);
}

function haituSkillFxResolveType(skill) {
    if (haituSkillFxIsMechanic(skill) || skill === "haitu_skill_fx_watcher") return null;
    let id = skill;
    for (let depth = 0; id && depth < 8; depth++) {
        if (haituSkillFxTypeMap[id]) return haituSkillFxTypeMap[id];
        const info = lib.skill && lib.skill[id];
        id = info && (info.sourceSkill || info.parentSkill || info.mainSkill || info.originSkill);
    }
    let base = String(skill || "");
    while (base && base.indexOf("_") > 0) {
        base = base.slice(0, base.lastIndexOf("_"));
        if (haituSkillFxTypeMap[base]) return haituSkillFxTypeMap[base];
    }
    return null;
}

const haituSkillFxState = {
    canvas: null,
    ctx: null,
    effects: [],
    raf: 0,
    lastFrame: 0,
    width: 0,
    height: 0,
    ensure() {
        if (!document.body) return false;
        if (!this.canvas) {
            this.canvas = document.createElement("canvas");
            this.canvas.id = "haitu-skill-fx-canvas";
            Object.assign(this.canvas.style, {
                position: "fixed", inset: "0", width: "100%", height: "100%",
                pointerEvents: "none", zIndex: "2147483000",
            });
            document.body.appendChild(this.canvas);
            window.addEventListener("resize", () => this.resize());
        }
        this.resize();
        return !!this.ctx;
    },
    resize() {
        if (!this.canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = window.innerWidth;
        const height = window.innerHeight;
        if (this.width !== width || this.height !== height) {
            this.width = width;
            this.height = height;
            this.canvas.width = Math.max(1, Math.floor(width * dpr));
            this.canvas.height = Math.max(1, Math.floor(height * dpr));
            this.ctx = this.canvas.getContext("2d");
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
    },
    _boostTimer: 0,
    play(player, skill) {
        const type = haituSkillFxResolveType(skill);
        if (!type) return;
        const now = performance.now();
        if (player && player._haituSkillFxAt && now - player._haituSkillFxAt < 500 && player._haituSkillFxKey === skill) return;
        if (player) {
            player._haituSkillFxAt = now;
            player._haituSkillFxKey = skill;
        }
        haituSkillFxShowPrompt(player, type, skill);
        if (!haituSkillFxUserEnabled()) return;
        const position = haituSkillFxUserPosition();
        const decadeBoost = haituSkillFxDecadeUIEnabled();
        if (document.body) {
            document.body.classList.toggle("haitu-decade-fx-boost", decadeBoost);
            clearTimeout(this._boostTimer);
            if (decadeBoost) {
                this._boostTimer = setTimeout(() => {
                    document.body.classList.remove("haitu-decade-fx-boost");
                }, 1800);
            }
        }
        if (decadeBoost && !(position === "screen" && (type === "tech" || type === "martial" || type === "special"))) haituSkillFxDecadeFlash(player, type, position);
        if (position === "card" && player && player.classList) {
            const cls = "haitu-skill-fx-" + type;
            clearTimeout(player._haituSkillFxClassTimer);
            player.classList.add(cls);
            player._haituSkillFxClassTimer = setTimeout(() => {
                player.classList.remove(cls);
                player._haituSkillFxClassTimer = 0;
            }, decadeBoost ? 950 : 700);
        }
        if (!this.ensure()) return;
        const baseDuration = type === "magic" ? 1050 : 820;
        const duration = type === "special" ? 1650 : (decadeBoost ? baseDuration + 180 : baseDuration);
        const effects = [];
        if (position === "screen" && typeof window !== "undefined") {
            const viewportWidth = window.innerWidth || 1280;
            const viewportHeight = window.innerHeight || 720;
            if (type === "tech" || type === "martial" || type === "special") {
                effects.push({
                    type,
                    fullscreen: true,
                    x: 0,
                    y: 0,
                    w: viewportWidth,
                    h: viewportHeight,
                    start: now,
                    duration: Math.max(duration, type === "special" ? 1650 : (decadeBoost ? (type === "tech" ? 1350 : 1100) : (type === "tech" ? 1200 : 950))),
                    seed: Math.random() * 1000,
                    boost: decadeBoost,
                });
            } else {
                const side = Math.min(viewportWidth * (decadeBoost ? 0.5 : 0.42), decadeBoost ? 520 : 430);
                effects.push({
                    type,
                    x: viewportWidth / 2 - side / 2,
                    y: viewportHeight * (decadeBoost ? 0.28 : 0.33),
                    w: side,
                    h: side * 0.82,
                    start: now,
                    duration,
                    seed: Math.random() * 1000,
                    boost: decadeBoost,
                });
            }
        } else if (position === "card" && player && player.getBoundingClientRect) {
            const rect = player.getBoundingClientRect();
            if (rect.width && rect.height) {
                const pad = type === "special" ? Math.max(70, Math.min(rect.width, rect.height) * 0.8) : (decadeBoost ? Math.max(20, Math.min(rect.width, rect.height) * 0.2) : 0);
                effects.push({
                    type, x: rect.left - pad, y: rect.top - pad, w: rect.width + pad * 2, h: rect.height + pad * 2,
                    start: now, duration, seed: Math.random() * 1000, boost: decadeBoost,
                });
            }
        }
        if (position === "card" && type === "special" && (player === game.me || (game.me && player && player.name === game.me.name)) && typeof window !== "undefined") {
            const side = Math.min((window.innerWidth || 1280) * 0.38, 430);
            effects.push({
                type,
                x: (window.innerWidth || 1280) / 2 - side / 2,
                y: (window.innerHeight || 720) * 0.32,
                w: side,
                h: side * 0.9,
                start: now,
                duration,
                seed: Math.random() * 1000,
                boost: decadeBoost,
            });
        }
        if (!effects.length) return;
        for (const effect of effects) this.effects.push(effect);
        while (this.effects.length > (decadeBoost ? 6 : 4)) this.effects.shift();
        if (!this.raf) this.raf = requestAnimationFrame(ts => this.tick(ts));
    },
    preview(element, type) {
        if (!element || typeof element.getBoundingClientRect !== "function" || !haituSkillFxGroups[type]) return false;
        if (!this.ensure()) return false;
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        const now = performance.now();
        const duration = type === "special" ? 1650 : type === "magic" ? 1050 : 820;
        this.effects.push({ type, x: rect.left, y: rect.top, w: rect.width, h: rect.height, start: now, duration, seed: Math.random() * 1000, boost: false });
        while (this.effects.length > 4) this.effects.shift();
        if (!this.raf) this.raf = requestAnimationFrame(ts => this.tick(ts));
        return true;
    },
    drawFallback(ctx, effect, now) {
        const p = Math.min(1, Math.max(0, (now - effect.start) / effect.duration));
        const fade = Math.sin(Math.PI * Math.min(1, p * 1.15));
        const cx = effect.x + effect.w / 2;
        const cy = effect.y + effect.h / 2;
        const s = Math.min(effect.w, effect.h);
        const color = effect.type === "magic" ? "190, 110, 255" :
            effect.type === "martial" ? "255, 100, 35" :
                effect.type === "politics" ? "235, 190, 90" : "70, 255, 215";
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = Math.max(0, fade * 0.85);
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = "rgba(" + color + ", 0.95)";
        ctx.lineWidth = Math.max(2, s * 0.025);
        ctx.beginPath();
        ctx.arc(0, 0, s * (0.25 + p * 0.3), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(" + color + ", 0.16)";
        ctx.beginPath();
        ctx.arc(0, 0, s * (0.2 + p * 0.25), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    },
    tick(now) {
        if (!this.ctx) { this.raf = 0; return; }
        if (this.lastFrame && now - this.lastFrame < 33) {
            this.raf = requestAnimationFrame(ts => this.tick(ts));
            return;
        }
        this.lastFrame = now;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);
        this.effects = this.effects.filter(effect => now - effect.start < effect.duration);
        for (const effect of this.effects) {
            try {
                this.draw(ctx, effect, now);
            } catch (error) {
                if (!effect._haituDrawErrorLogged) {
                    effect._haituDrawErrorLogged = true;
                    console.warn("美元杀：技能特效绘制失败，已使用简化特效", effect.type, error);
                }
                this.drawFallback(ctx, effect, now);
            }
        }
        if (this.effects.length) this.raf = requestAnimationFrame(ts => this.tick(ts));
        else { this.raf = 0; ctx.clearRect(0, 0, this.width, this.height); }
    },
    drawFullscreenTech(ctx, effect, p) {
        const w = effect.w;
        const h = effect.h;
        const left = -w / 2;
        const top = -h / 2;
        const eased = 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 2.2);
        const scanY = top + h * eased;
        const seed = effect.seed || 0;
        ctx.fillStyle = "rgba(8, 45, 40, 0.16)";
        ctx.fillRect(left, top, w, h);
        const step = Math.max(36, Math.min(w, h) / 15);
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(70, 255, 220, 0.13)";
        for (let x = left; x <= left + w; x += step) {
            ctx.beginPath();
            ctx.moveTo(x, top);
            ctx.lineTo(x, top + h);
            ctx.stroke();
        }
        for (let y = top; y <= top + h; y += step) {
            ctx.beginPath();
            ctx.moveTo(left, y);
            ctx.lineTo(left + w, y);
            ctx.stroke();
        }
        const nodes = [];
        const count = 24;
        for (let i = 0; i < count; i++) {
            const nx = left + ((Math.sin(seed + i * 12.9898) * 0.5 + 0.5) * w);
            const ny = top + ((Math.cos(seed + i * 78.233) * 0.5 + 0.5) * h);
            if (ny <= scanY + 10) nodes.push({ x: nx, y: ny, i });
        }
        ctx.lineWidth = Math.max(1, Math.min(w, h) * 0.0018);
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const a = nodes[i], b = nodes[j];
                const dx = a.x - b.x, dy = a.y - b.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                if (distance > Math.min(w, h) * 0.17) continue;
                const passed = Math.min(a.y, b.y);
                const trail = Math.max(0, 1 - Math.abs(scanY - passed) / (h * 0.3));
                ctx.strokeStyle = "rgba(80, 255, 220, " + (0.12 + trail * 0.28) + ")";
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
            }
        }
        for (const node of nodes) {
            const trail = Math.max(0, 1 - Math.abs(scanY - node.y) / (h * 0.35));
            const size = Math.max(2, Math.min(w, h) * (0.004 + trail * 0.004));
            ctx.fillStyle = "rgba(105, 255, 225, " + (0.35 + trail * 0.6) + ")";
            ctx.fillRect(node.x - size / 2, node.y - size / 2, size, size);
            if (node.i % 3 === 0) {
                ctx.fillStyle = "rgba(180, 255, 240, " + (0.18 + trail * 0.25) + ")";
                ctx.fillRect(node.x - size, node.y - 1, size * 2, 2);
                ctx.fillRect(node.x - 1, node.y - size, 2, size * 2);
            }
        }
        for (let i = 0; i < 8; i++) {
            const bandY = scanY - i * 8;
            ctx.fillStyle = "rgba(70, 255, 220, " + (0.14 * (1 - i / 8)) + ")";
            ctx.fillRect(left, bandY, w, 8);
        }
        ctx.shadowColor = "rgba(80, 255, 225, 0.95)";
        ctx.shadowBlur = 24;
        ctx.strokeStyle = "rgba(170, 255, 240, 0.95)";
        ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.004);
        ctx.beginPath();
        ctx.moveTo(left, scanY);
        ctx.lineTo(left + w, scanY);
        ctx.stroke();
        ctx.shadowBlur = 0;
        for (let i = 0; i < 12; i++) {
            const x = left + ((Math.sin(seed + i * 5.13) * 0.5 + 0.5) * w);
            const y = top + ((Math.cos(seed + i * 9.71) * 0.5 + 0.5) * h);
            if (y > scanY) continue;
            const length = 10 + (i % 5) * 7;
            ctx.strokeStyle = "rgba(90, 255, 220, " + (0.08 + (i % 4) * 0.05) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + length);
            ctx.stroke();
        }
    },
    drawFullscreenMartial(ctx, effect, p) {
        const w = effect.w;
        const h = effect.h;
        const left = -w / 2;
        const top = -h / 2;
        const ease = 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);
        const x1 = left - w * 0.08;
        const y1 = top + h * 0.2;
        const x2 = left + w * 1.08;
        const y2 = top + h * 0.8;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const diagonal = Math.sqrt(dx * dx + dy * dy);
        ctx.lineCap = "round";
        ctx.shadowColor = "rgba(255, 92, 20, 0.95)";
        ctx.shadowBlur = 26;
        for (let i = 0; i < 3; i++) {
            const offset = (i - 1) * h * 0.035;
            ctx.beginPath();
            ctx.moveTo(x1, y1 + offset);
            ctx.lineTo(x2, y2 + offset);
            ctx.strokeStyle = i === 1 ? "rgba(255, 220, 160, 0.55)" : "rgba(255, 90, 20, 0.34)";
            ctx.lineWidth = Math.max(2, h * (i === 1 ? 0.012 : 0.007));
            ctx.stroke();
        }
        for (let i = 0; i < 2; i++) {
            const t = Math.max(0, ease - i * 0.16);
            const tail = Math.max(0, t - 0.34);
            const sx = x1 + dx * tail;
            const sy = y1 + dy * tail;
            const ex = x1 + dx * t;
            const ey = y1 + dy * t;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.strokeStyle = i === 0 ? "rgba(255, 245, 220, 0.95)" : "rgba(255, 140, 45, 0.55)";
            ctx.lineWidth = Math.max(3, h * (i === 0 ? 0.026 : 0.016));
            ctx.stroke();
        }
        ctx.shadowBlur = 0;
        for (let i = 0; i < 10; i++) {
            const t = Math.max(0, ease - (i % 5) * 0.04);
            const jitter = Math.sin(effect.seed + i * 3.7) * h * 0.06;
            const x = x1 + dx * t;
            const y = y1 + dy * t + jitter;
            const size = Math.max(1.5, h * (0.006 + (i % 3) * 0.004));
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fillStyle = i % 3 === 0 ? "rgba(255, 255, 235, 0.95)" : "rgba(255, 150, 50, 0.85)";
            ctx.fill();
            if (i % 3 === 0) {
                ctx.beginPath();
                ctx.arc(x, y, size * 3, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(255, 120, 30, 0.12)";
                ctx.fill();
            }
        }
        ctx.strokeStyle = "rgba(255, 120, 35, 0.12)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x1 - w * 0.05, y1 - h * 0.08);
        ctx.lineTo(x2 + w * 0.05, y2 + h * 0.08);
        ctx.stroke();
    },
    drawSpecialFirefly(ctx, effect, p) {
        const w = effect.w;
        const h = effect.h;
        const s = Math.min(w, h);
        const fullscreen = !!effect.fullscreen;
        const lampX = fullscreen ? w * 0.28 : s * 0.26;
        const lampY = fullscreen ? -h * 0.02 : -s * 0.1;
        const startX = fullscreen ? -w * 0.4 : -s * 0.34;
        const startY = fullscreen ? h * 0.26 : s * 0.24;
        const controlX = startX * 0.45 + lampX * 0.55 + Math.sin(effect.seed) * s * 0.12;
        const controlY = startY * 0.25 + lampY * 0.75 - s * 0.24;
        const raw = Math.min(1, Math.max(0, p * 1.2));
        const t = raw * raw * (3 - 2 * raw);
        const lerp = (a, b, k) => a + (b - a) * k;
        const point = k => {
            const inv = 1 - k;
            return {
                x: inv * inv * startX + 2 * inv * k * controlX + k * k * lampX,
                y: inv * inv * startY + 2 * inv * k * controlY + k * k * lampY,
            };
        };
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let i = 5; i >= 0; i--) {
            const radius = s * (0.05 + i * 0.022);
            ctx.beginPath();
            ctx.arc(lampX, lampY, radius, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255, 205, 110, " + (0.035 + (5 - i) * 0.012) + ")";
            ctx.fill();
        }
        ctx.shadowColor = "rgba(255, 185, 80, 0.9)";
        ctx.shadowBlur = 20;
        const flicker = 0.82 + Math.sin(p * 38 + effect.seed) * 0.1;
        ctx.fillStyle = "rgba(255, 220, 140, " + flicker + ")";
        ctx.beginPath();
        ctx.ellipse(lampX, lampY, s * 0.028, s * 0.062, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 248, 210, 0.95)";
        ctx.beginPath();
        ctx.ellipse(lampX, lampY - s * 0.012, s * 0.012, s * 0.032, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(115, 85, 45, 0.65)";
        ctx.lineWidth = Math.max(2, s * 0.012);
        ctx.beginPath();
        ctx.moveTo(lampX, lampY + s * 0.06);
        ctx.lineTo(lampX, lampY + s * 0.12);
        ctx.stroke();
        for (let i = 1; i <= 7; i++) {
            const k = Math.max(0, t - i * 0.028);
            const pos = point(k);
            const alpha = (1 - i / 9) * 0.45;
            const size = Math.max(0.8, s * (0.012 - i * 0.001));
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(105, 255, 225, " + alpha + ")";
            ctx.fill();
        }
        const pos = point(t);
        const pulse = 0.72 + Math.sin(p * 46 + effect.seed) * 0.2;
        for (let i = 3; i >= 1; i--) {
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, s * 0.014 * i, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(95, 255, 225, " + (0.08 + (3 - i) * 0.08) + ")";
            ctx.fill();
        }
        ctx.shadowColor = "rgba(120, 255, 235, 1)";
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, Math.max(2, s * 0.018), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(205, 255, 245, " + pulse + ")";
        ctx.fill();
        ctx.shadowBlur = 0;
        const wing = Math.abs(Math.sin(p * 32 + effect.seed)) * s * 0.028 + s * 0.01;
        ctx.strokeStyle = "rgba(190, 255, 245, 0.75)";
        ctx.lineWidth = Math.max(1, s * 0.006);
        ctx.beginPath();
        ctx.moveTo(pos.x - wing * 0.2, pos.y - wing * 0.3);
        ctx.quadraticCurveTo(pos.x - wing, pos.y - wing * 1.6, pos.x - wing * 0.4, pos.y - wing * 0.2);
        ctx.moveTo(pos.x + wing * 0.2, pos.y - wing * 0.3);
        ctx.quadraticCurveTo(pos.x + wing, pos.y - wing * 1.6, pos.x + wing * 0.4, pos.y - wing * 0.2);
        ctx.stroke();
        if (t > 0.9) {
            const burst = (t - 0.9) / 0.1;
            ctx.beginPath();
            ctx.arc(lampX, lampY, s * (0.04 + burst * 0.12), 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(255, 235, 175, " + (0.55 * (1 - burst)) + ")";
            ctx.lineWidth = Math.max(1, s * 0.008);
            ctx.stroke();
        }
        ctx.restore();
    },
    draw(ctx, effect, now) {
        const p = Math.min(1, Math.max(0, (now - effect.start) / effect.duration));
        const fullscreenTech = !!(effect.fullscreen && effect.type === "tech");
        const fullscreenMartial = !!(effect.fullscreen && effect.type === "martial");
        const fade = Math.sin(Math.PI * Math.min(1, p * 1.15)) * (1 - p * 0.15);
        const cx = effect.x + effect.w / 2;
        const cy = effect.y + effect.h / 2;
        const s = Math.min(effect.w, effect.h);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = Math.max(0, fade * (effect.boost ? 1.3 : 1));
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        if (effect.boost && !fullscreenTech && !fullscreenMartial && effect.type !== "special") {
            const boostColor = HAITU_SKILL_FX_BOOST_COLORS[effect.type] || "255, 220, 150";
            ctx.shadowColor = "rgba(" + boostColor + ", 0.9)";
            ctx.shadowBlur = 34;
            ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
            ctx.lineWidth = Math.max(2, s * 0.012);
            ctx.beginPath();
            ctx.arc(0, 0, s * (0.5 + p * 0.25), 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = "rgba(" + boostColor + ", 0.7)";
            ctx.lineWidth = Math.max(3, s * 0.02);
            ctx.beginPath();
            ctx.arc(0, 0, s * (0.34 + p * 0.25), 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
        }
        if (effect.type === "special") {
            this.drawSpecialFirefly(ctx, effect, p);
        } else if (effect.type === "martial") {
            if (fullscreenMartial) {
                this.drawFullscreenMartial(ctx, effect, p);
            } else {
                ctx.rotate(-0.42);
                for (let i = 0; i < 3; i++) {
                    const offset = (i - 1) * s * 0.2;
                    ctx.beginPath();
                    ctx.moveTo(-s * 0.72, offset - s * 0.16);
                    ctx.lineTo(s * 0.72, offset + s * 0.16);
                    ctx.strokeStyle = i === 1 ? "rgba(255, 220, 150, 0.95)" : "rgba(255, 92, 24, 0.8)";
                    ctx.lineWidth = Math.max(1.5, s * (i === 1 ? 0.035 : 0.018));
                    ctx.shadowColor = "rgba(255, 84, 16, 0.9)";
                    ctx.shadowBlur = 18;
                    ctx.stroke();
                }
                ctx.shadowBlur = 0;
                ctx.beginPath();
                ctx.arc(0, 0, s * (0.22 + p * 0.42), 0, Math.PI * 2);
                ctx.strokeStyle = "rgba(255, 190, 80, 0.55)";
                ctx.lineWidth = Math.max(1, s * 0.012);
                ctx.stroke();
                for (let i = 0; i < 12; i++) {
                    const angle = effect.seed + i * 2.1;
                    const distance = s * (0.2 + p * 0.6) * (0.45 + (i % 3) * 0.28);
                    ctx.beginPath();
                    ctx.arc(Math.cos(angle) * distance, Math.sin(angle) * distance, Math.max(1, s * 0.012), 0, Math.PI * 2);
                    ctx.fillStyle = "rgba(255, 210, 120, 0.85)";
                    ctx.fill();
                }
            }
        } else if (effect.type === "magic") {
            ctx.rotate(p * 0.42);
            const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.82);
            aura.addColorStop(0, "rgba(245, 225, 255, 0.34)");
            aura.addColorStop(0.22, "rgba(185, 110, 255, 0.3)");
            aura.addColorStop(0.58, "rgba(116, 40, 230, 0.2)");
            aura.addColorStop(1, "rgba(45, 0, 92, 0)");
            ctx.fillStyle = aura;
            ctx.beginPath();
            ctx.arc(0, 0, s * 0.82, 0, Math.PI * 2);
            ctx.fill();

            const flash = Math.max(0, 1 - p * 2.2);
            if (flash > 0) {
                const burst = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.5);
                burst.addColorStop(0, "rgba(255, 248, 255, " + (0.8 * flash) + ")");
                burst.addColorStop(0.35, "rgba(220, 170, 255, " + (0.45 * flash) + ")");
                burst.addColorStop(1, "rgba(150, 80, 255, 0)");
                ctx.fillStyle = burst;
                ctx.beginPath();
                ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.shadowColor = "rgba(190, 120, 255, 0.95)";
            ctx.shadowBlur = 18;
            for (let i = 0; i < 4; i++) {
                ctx.beginPath();
                ctx.arc(0, 0, s * (0.22 + i * 0.11 + p * 0.28), 0, Math.PI * 2);
                ctx.strokeStyle = i === 1 ? "rgba(235, 205, 255, 0.95)" : "rgba(170, 95, 255, 0.8)";
                ctx.lineWidth = Math.max(1.5, s * (i === 1 ? 0.012 : 0.008));
                ctx.setLineDash(i === 2 ? [s * 0.045, s * 0.08] : []);
                ctx.stroke();
            }
            ctx.setLineDash([]);

            for (let i = 0; i < 12; i++) {
                const angle = i * Math.PI * 2 / 12 + p * 0.5;
                ctx.beginPath();
                ctx.moveTo(Math.cos(angle) * s * 0.12, Math.sin(angle) * s * 0.12);
                ctx.lineTo(Math.cos(angle) * s * (0.68 + p * 0.2), Math.sin(angle) * s * (0.68 + p * 0.2));
                ctx.strokeStyle = "rgba(188, 112, 255, 0.2)";
                ctx.lineWidth = Math.max(1, s * 0.012);
                ctx.stroke();
            }

            for (let tri = 0; tri < 2; tri++) {
                ctx.save();
                ctx.rotate(tri * Math.PI / 3);
                ctx.beginPath();
                for (let i = 0; i < 3; i++) {
                    const angle = -Math.PI / 2 + i * Math.PI * 2 / 3;
                    const radius = s * (0.34 + p * 0.14);
                    if (i === 0) ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
                    else ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
                }
                ctx.closePath();
                ctx.strokeStyle = tri === 0 ? "rgba(232, 190, 255, 0.9)" : "rgba(185, 105, 255, 0.8)";
                ctx.lineWidth = Math.max(1.5, s * 0.009);
                ctx.stroke();
                ctx.restore();
            }
            ctx.shadowBlur = 0;

            for (let i = 0; i < 16; i++) {
                const angle = i * Math.PI * 2 / 24;
                const r1 = s * (0.48 + p * 0.18);
                const r2 = r1 + s * (i % 3 === 0 ? 0.1 : 0.055);
                ctx.beginPath();
                ctx.moveTo(Math.cos(angle) * r1, Math.sin(angle) * r1);
                ctx.lineTo(Math.cos(angle) * r2, Math.sin(angle) * r2);
                ctx.strokeStyle = i % 4 === 0 ? "rgba(245, 220, 255, 0.95)" : "rgba(200, 130, 255, 0.78)";
                ctx.lineWidth = Math.max(1, s * (i % 4 === 0 ? 0.009 : 0.006));
                ctx.stroke();
            }

            for (let i = 0; i < 18; i++) {
                const angle = effect.seed + i * 1.7;
                const distance = s * (0.16 + p * 0.72) * (0.25 + (i % 5) * 0.18);
                const size = Math.max(1.2, s * (0.008 + (i % 4) * 0.006));
                ctx.beginPath();
                ctx.arc(Math.cos(angle) * distance, Math.sin(angle) * distance, size, 0, Math.PI * 2);
                ctx.fillStyle = i % 4 === 0 ? "rgba(255, 246, 255, 0.98)" : (i % 2 ? "rgba(218, 158, 255, 0.95)" : "rgba(150, 78, 255, 0.9)");
                ctx.fill();
                if (i % 3 === 0) {
                    ctx.beginPath();
                    ctx.arc(Math.cos(angle) * distance, Math.sin(angle) * distance, size * 2.6, 0, Math.PI * 2);
                    ctx.fillStyle = "rgba(170, 90, 255, 0.16)";
                    ctx.fill();
                }
            }
        } else if (effect.type === "politics") {
            ctx.rotate(Math.PI / 4);
            for (let i = 0; i < 3; i++) {
                const size = s * (0.2 + i * 0.1 + p * 0.2);
                ctx.strokeStyle = i === 1 ? "rgba(255, 230, 150, 0.8)" : "rgba(220, 170, 60, 0.55)";
                ctx.lineWidth = Math.max(1, s * 0.008);
                ctx.strokeRect(-size, -size, size * 2, size * 2);
            }
            ctx.beginPath();
            ctx.moveTo(-s * 0.45, 0); ctx.lineTo(s * 0.45, 0);
            ctx.moveTo(0, -s * 0.45); ctx.lineTo(0, s * 0.45);
            ctx.strokeStyle = "rgba(255, 220, 140, 0.35)";
            ctx.stroke();
            for (let i = 0; i < 9; i++) {
                const gx = ((i % 3) - 1) * s * 0.22;
                const gy = (Math.floor(i / 3) - 1) * s * 0.22;
                ctx.fillStyle = "rgba(255, 235, 170, 0.7)";
                ctx.fillRect(gx - 1, gy - 1, 2, 2);
            }
        } else if (effect.type === "tech") {
            if (fullscreenTech) {
                this.drawFullscreenTech(ctx, effect, p);
            } else {
                const step = Math.max(8, s / 9);
                ctx.strokeStyle = "rgba(70, 255, 210, 0.28)";
                ctx.lineWidth = 1;
                for (let x = -effect.w / 2; x <= effect.w / 2; x += step) {
                    ctx.beginPath(); ctx.moveTo(x, -effect.h / 2); ctx.lineTo(x, effect.h / 2); ctx.stroke();
                }
                for (let y = -effect.h / 2; y <= effect.h / 2; y += step) {
                    ctx.beginPath(); ctx.moveTo(-effect.w / 2, y); ctx.lineTo(effect.w / 2, y); ctx.stroke();
                }
                const scanY = -effect.h / 2 + effect.h * p;
                ctx.fillStyle = "rgba(80, 255, 225, 0.18)";
                ctx.fillRect(-effect.w / 2, scanY - s * 0.025, effect.w, s * 0.05);
                for (let i = 0; i < 7; i++) {
                    const y = -effect.h / 2 + ((Math.sin(effect.seed + i * 4.2) * 0.5 + 0.5) * effect.h);
                    const x = -effect.w / 2 + ((Math.cos(effect.seed + i * 2.7) * 0.5 + 0.5) * effect.w);
                    const w = s * (0.08 + (i % 3) * 0.06);
                    ctx.fillStyle = i % 2 ? "rgba(90, 255, 220, 0.7)" : "rgba(120, 190, 255, 0.65)";
                    ctx.fillRect(x, y, w, Math.max(1, s * 0.008));
                }
            }
        }
        ctx.restore();
    },
};

function haituSkillFxBalanceScore(skill, type) {
    const info = (lib.skill && lib.skill[skill]) || {};
    const name = haituSkillFxDisplayName(skill);
    const text = haituSkillFxPlainText((lib.translate && (lib.translate[skill + "_info"] || lib.translate[skill])) || "") + " " + name;
    let score = 0;
    for (const word of (HAITU_SKILL_FX_WORDS[type] || [])) {
        if (text.includes(word)) score += 2;
    }
    if (type === "magic") {
        for (const word of ["法", "术", "咒", "魔", "灵", "魂", "梦", "幻", "阵", "符", "冰", "甲", "护", "妖", "鬼", "龙", "星", "月", "预", "祭", "言"]) {
            if (name.includes(word)) score += 2;
        }
    } else if (type === "tech") {
        for (const word of ["科技", "机械", "网络", "程序", "数据", "电子", "机器", "基因", "量子", "赛博", "未来", "适应", "愈", "装甲", "钢铁", "矩阵", "源", "核", "系统", "人工", "时空", "超"]) {
            if (name.includes(word)) score += 2;
        }
    } else if (type === "politics") {
        for (const word of ["权", "谋", "政", "王", "帝", "国", "军", "官", "朝", "统", "治", "财", "商", "资本", "谈判", "制衡", "传", "舍", "身", "求", "皂", "令"]) {
            if (name.includes(word)) score += 2;
        }
    }
    for (const word of ["刀", "剑", "枪", "弓", "拳", "击", "斩", "杀", "战", "斗", "攻", "防", "闪", "突", "射", "骑", "兵", "武", "勇", "猛", "怒", "劈", "刺"]) {
        if (name.includes(word)) score -= 1;
    }
    return score;
}

function haituSkillFxRebalanceBuckets(buckets, priority) {
    const types = ["magic", "politics", "tech"];
    const total = ["martial", "magic", "politics", "tech"].reduce((sum, type) => sum + buckets[type].size, 0);
    const base = Math.floor(total / 4);
    const extra = total - base * 4;
    const capacity = {};
    for (const type of types) capacity[type] = base + (extra > 0 ? 1 : 0);
    const candidates = [...buckets.martial].sort((a, b) => {
        const pa = priority[a] || 1;
        const pb = priority[b] || 1;
        if (pa !== pb) return pa - pb;
        const sa = Math.max(...types.map(type => haituSkillFxBalanceScore(a, type))) - haituSkillFxBalanceScore(a, "martial");
        const sb = Math.max(...types.map(type => haituSkillFxBalanceScore(b, type))) - haituSkillFxBalanceScore(b, "martial");
        if (sa !== sb) return sb - sa;
        return String(a).localeCompare(String(b));
    });
    let index = 0;
    while (buckets.martial.size > base && index < candidates.length) {
        const skill = candidates[index++];
        if (!buckets.martial.has(skill)) continue;
        let target = null;
        let best = -Infinity;
        for (const type of types) {
            if (buckets[type].size >= capacity[type]) continue;
            const score = haituSkillFxBalanceScore(skill, type);
            const load = buckets[type].size;
            const value = score * 10 - load;
            if (value > best) {
                best = value;
                target = type;
            }
        }
        if (!target) break;
        buckets.martial.delete(skill);
        buckets[target].add(skill);
    }
}

function installHaituSkillEffectSystem() {
    const buckets = { martial: new Set(), magic: new Set(), politics: new Set(), tech: new Set(), special: new Set() };
    const priority = {};
    let pack = (lib.characterPack && (lib.characterPack.Akira || lib.characterPack["美元杀"])) ||
        (characterPack && characterPack.character) || {};
    if (pack && pack.character && typeof pack.character === "object") pack = pack.character;
    if (!Object.keys(pack).some(id => id.indexOf("haitu_") === 0) && lib.characterPack) {
        for (let candidate of Object.values(lib.characterPack)) {
            if (candidate && candidate.character && typeof candidate.character === "object") candidate = candidate.character;
            if (candidate && Object.keys(candidate).some(id => id.indexOf("haitu_") === 0)) {
                pack = candidate;
                break;
            }
        }
    }
    for (const characterId of Object.keys(pack)) {
        const info = pack[characterId];
        if (!Array.isArray(info) || !Array.isArray(info[3])) continue;
        const type = haituSkillFxInferCharacterType(characterId);
        for (const skill of info[3]) {
            if (typeof skill === "string" && skill && !haituSkillFxIsMechanic(skill)) {
                buckets[type].add(skill);
                priority[skill] = Math.max(priority[skill] || 0, 2);
            }
        }
    }
    for (const [skill, type] of Object.entries(HAITU_SKILL_FX_SKILL_TYPES)) {
        if (haituSkillFxIsMechanic(skill)) continue;
        for (const bucket of Object.values(buckets)) bucket.delete(skill);
        buckets[type].add(skill);
        priority[skill] = 3;
    }
    const provisional = {};
    for (const [type, bucket] of Object.entries(buckets)) {
        for (const skill of bucket) provisional[skill] = type;
    }
    for (const skill of HAITU_CHARACTER_SKILL_IDS) {
        if (haituSkillFxIsMechanic(skill) || provisional[skill]) continue;
        const type = haituSkillFxInferFromSkill(skill, provisional);
        provisional[skill] = type;
        buckets[type].add(skill);
        priority[skill] = Math.max(priority[skill] || 0, 1);
    }
    haituSkillFxRebalanceBuckets(buckets, priority);
    haituMartialSkills.length = 0;
    haituMagicSkills.length = 0;
    haituPoliticsSkills.length = 0;
    haituTechSkills.length = 0;
    haituSpecialSkills.length = 0;
    haituMartialSkills.push(...buckets.martial);
    haituMagicSkills.push(...buckets.magic);
    haituPoliticsSkills.push(...buckets.politics);
    haituTechSkills.push(...buckets.tech);
    haituSpecialSkills.push(...buckets.special);
    for (const [type, list] of Object.entries(haituSkillFxGroups)) {
        for (const skill of list) haituSkillFxTypeMap[skill] = type;
    }
    const haituAllSkills = new Set(HAITU_CHARACTER_SKILL_IDS.filter(skill => !haituSkillFxIsMechanic(skill)));
    for (const info of Object.values(pack)) {
        if (Array.isArray(info) && Array.isArray(info[3])) {
            for (const skill of info[3]) if (typeof skill === "string" && !haituSkillFxIsMechanic(skill)) haituAllSkills.add(skill);
        }
    }
    const haituMissingSkills = [...haituAllSkills].filter(skill => !haituSkillFxTypeMap[skill]);
    game.haituSkillFxAudit = {
        counts: {
            武术: haituMartialSkills.length,
            法术: haituMagicSkills.length,
            权术: haituPoliticsSkills.length,
            技术: haituTechSkills.length,
            特殊: haituSpecialSkills.length,
        },
        total: haituAllSkills.size,
        mapped: haituAllSkills.size - haituMissingSkills.length,
        missing: haituMissingSkills,
    };
    game.haituSkillFxGroups = haituSkillFxGroups;
    const haituSkillGroupsZh = {
        武术: haituMartialSkills,
        法术: haituMagicSkills,
        权术: haituPoliticsSkills,
        技术: haituTechSkills,
        特殊: haituSpecialSkills,
    };
    game.haituSkillGroups = haituSkillGroupsZh;
    lib.haituSkillGroups = haituSkillGroupsZh;
    lib.haituSkillFxGroups = haituSkillFxGroups;
    game.haituSkillFxPlay = (player, skill) => haituSkillFxState.play(player, skill);
    game.haituSkillFxPreview = (element, type) => haituSkillFxState.preview(element, type);
    if (lib.skill && lib.skill.haitu_skill_fx_watcher) {
        lib.skill.haitu_skill_fx_watcher.filter = function () { return false; };
    }
    if (lib.skill && lib.skill.global) {
        if (typeof lib.skill.global.delete === "function") lib.skill.global.delete("haitu_skill_fx_watcher");
        else if (Array.isArray(lib.skill.global)) {
            const index = lib.skill.global.indexOf("haitu_skill_fx_watcher");
            if (index >= 0) lib.skill.global.splice(index, 1);
        }
    }
    if (!lib.haituSkillFxLogSkillWrapped) {
        const logTargets = [];
        if (lib.element && lib.element.player) logTargets.push(lib.element.player);
        if (lib.element && lib.element.Player && lib.element.Player.prototype) logTargets.push(lib.element.Player.prototype);
        for (const target of logTargets) {
            if (!target || typeof target.logSkill !== "function" || target.__haituSkillFxWrapped) continue;
            const originalLogSkill = target.logSkill;
            target.logSkill = function (name) {
                try {
                    haituSkillFxState.play(this, name);
                } catch (error) {
                    // 动画失败不能影响技能本身
                }
                if (typeof originalLogSkill === "function") return originalLogSkill.apply(this, arguments);
            };
            target.__haituSkillFxWrapped = true;
        }
        lib.haituSkillFxLogSkillWrapped = true;
    }
    if (!lib.haituSkillFxLogvWrapped && game) {
        const originalLogv = typeof game.logv === "function" ? game.logv : null;
        game.logv = function (player, skill) {
            try {
                haituSkillFxState.play(player, skill);
            } catch (error) {
                // 动画失败不能影响技能本身
            }
            if (typeof originalLogv === "function") return originalLogv.apply(this, arguments);
        };
        lib.haituSkillFxLogvWrapped = true;
    }
    lib.haituSkillFxInstalled = true;
}


// haitu.css 是配合「十周年UI」的界面样式，只有同时满足下面两点才加载：
//   1. 十周年UI 已安装并启用；
//   2. 它的「切换样式」是 十周年 / 移动版 / 一将成名（on / off / othersOff）。
// 十周年UI 的其它外观（online(手机)、欢乐三国杀、名将杀、ol电脑）不加载。
function installHaituCardTextStyle() {
    const removeOurStyles = function (node) {
        [
            "font-size", "line-height", "bottom", "font-family", "font-weight",
            "color", "text-shadow", "letter-spacing", "position", "left", "top",
            "width", "height", "max-width", "max-height", "background-size",
            "background-position", "background-repeat", "overflow", "white-space"
        ].forEach(function (key) {
            node.style.removeProperty(key);
        });
    };
    const apply = function () {
        if (!ui.arena) return;
        const arena = ui.arena;
        const mobileAppearance = lib.config.extension_十周年UI_newDecadeStyle === "off";
        const mobileLayout = arena.classList.contains("mobile") ||
            arena.classList.contains("dui-mobile") ||
            arena.dataset.layout === "mobile" ||
            document.body.classList.contains("mobile") ||
            document.body.classList.contains("dui-mobile");
        if (!mobileAppearance && !mobileLayout) {
            arena.querySelectorAll(".player > .seat, .player > .camp-wrap > .camp-name").forEach(removeOurStyles);
            return;
        }
        arena.querySelectorAll(".player > .seat").forEach(function (seat) {
            seat.style.setProperty("font-size", "10px", "important");
            seat.style.setProperty("line-height", "10px", "important");
            seat.style.setProperty("bottom", "-8px", "important");
            seat.style.setProperty("font-family", '"Microsoft YaHei", "Noto Sans SC", sans-serif', "important");
            seat.style.setProperty("font-weight", "500", "important");
            seat.style.setProperty("color", "rgba(238, 238, 238, 0.78)", "important");
            seat.style.setProperty("text-shadow", "0 1px 2px rgba(0, 0, 0, 0.9)", "important");
            seat.style.setProperty("letter-spacing", "0", "important");
        });
        arena.querySelectorAll(".player > .camp-wrap > .camp-name").forEach(function (name) {
            name.style.setProperty("font-size", "10px", "important");
            name.style.setProperty("line-height", "10px", "important");
        });
    };
    const start = function () {
        apply();
        if (!ui.arena) return;
        const observer = new MutationObserver(apply);
        observer.observe(ui.arena, { childList: true, subtree: true });
        setTimeout(function () {
            observer.disconnect();
        }, 15000);
    };
    if (lib.arenaReady) lib.arenaReady.push(start);
    else setTimeout(start, 0);
}
function shouldLoadHaituCss() {
    let enabled = false;
    try {
        enabled = typeof game.hasExtension === "function" ? game.hasExtension("十周年UI") : false;
    } catch (error) {
        enabled = false;
    }
    if (!enabled) {
        return false;
    }
    const style = lib.config.extension_十周年UI_newDecadeStyle || "on";
    return style === "on" || style === "off" || style === "othersOff";
}

export default function () {
    let haituMusic = null;
    let isHaituMusicPlaying = false;

    function playHaituMusic() {
        // 暂停原有的背景音乐（如果有）
        if (ui.backgroundMusic) {
            ui.backgroundMusic.pause();
        }

        if (!haituMusic) {
            haituMusic = new Audio(lib.assetURL + 'extension/美元杀/BGM/music.mp3');
            haituMusic.loop = true;
            haituMusic.onerror = function () {
                console.warn('美元杀背景音乐文件不存在，跳过播放');
            };
        }

        haituMusic.play().catch(function (e) {
            console.log("播放美元杀背景音乐失败:", e);
        });

        isHaituMusicPlaying = true;
    }

    function stopHaituMusic() {
        if (haituMusic && isHaituMusicPlaying) {
            haituMusic.pause();
            isHaituMusicPlaying = false;
            // 恢复原有的背景音乐（如果之前有）
            if (ui.backgroundMusic) {
                ui.backgroundMusic.play().catch(function (e) {
                    console.log("恢复原背景音乐失败:", e);
                });
            }
        }
    }
    // 供大厅/其他界面调用：BGM 的启停位置统一由大厅控制，不再由抽卡界面直接控制。
    game.haituPlayMusic = playHaituMusic;
    game.haituStopMusic = stopHaituMusic;
    lib.haituPlayMusic = playHaituMusic;
    lib.haituStopMusic = stopHaituMusic;

    if (Array.isArray(lib.config.characters) && !lib.config.characters.includes('Akira') && !lib.config.extension_美元杀_autoOpenPack) {
        lib.config.characters.push('Akira')
        game.saveConfig('characters', lib.config.characters)
        game.saveConfig('extension_美元杀_autoOpenPack', true)
    }

    let galleryWindow = null;
    let socialGiftUsedThisBoot = false;
    const xiulianManager = createXiulianManager({ game, get });
    const virtualAccManager = createVirtualAccManager({ game, lib, get });

    const ensureVirtualAccStyleLoaded = () => {
        const styleId = "haitu-virtual-acc-style";
        if (document.getElementById(styleId)) {
            return;
        }
        const link = document.createElement("link");
        link.id = styleId;
        link.rel = "stylesheet";
        link.href = lib.assetURL + "extension/美元杀/virtual-acc/virtual-acc.css";
        document.head.appendChild(link);
    };

    const ensureStandardCharacterPackEnabled = () => {
        if (!lib.config || !Array.isArray(lib.config.characters)) {
            return;
        }
        if (lib.config.characters.includes("standard")) {
            return;
        }
        if (typeof lib.config.characters.add === "function") {
            lib.config.characters.add("standard");
        } else {
            lib.config.characters.push("standard");
        }
        if (typeof game.saveConfig === "function") {
            game.saveConfig("characters", lib.config.characters);
        }
    };

    const createDrawToolkit = () => {
        const rarityOrder = ["legend", "epic", "rare", "junk", "common"];
        const rarityAliasMap = {
            legend: "legend",
            epic: "epic",
            rare: "rare",
            junk: "junk",
            common: "common",
        };
        const rarityLabelMap = {
            legend: "传说",
            epic: "史诗",
            rare: "精品",
            junk: "普通",
            common: "普通",
        };
        const rarityColorMap = {
            legend: "#ff6b2b",
            epic: "#f4c652",
            rare: "#9f7cff",
            junk: "#d9d9d9",
            common: "#d9d9d9",
        };
        const drawVideoFileMap = {
            legend: "legend.mp4",
            epic: "epic.mp4",
            rare: "rare.mp4",
            junk: "junk.mp4",
        };
        const drawRate = {
            legend: 0.6,
            epic: 1,
            rare: 10,
            common: 88.4,
        };
        const pityLimit = {
            rare: 10,
            high: 90,
        };
        const drawCost = {
            single: 160,
            ten: 1600,
        };
        // 限定奖池：稀有度概率与保底同常驻池；抽中某稀有度时，若本期有该稀有度的UP武将，
        // 则 50% 为UP武将，未中UP时该池同稀有度下一次必定为UP。
        const standardDrawPool = {
            id: "standard",
            name: "常驻祈愿",
            kind: "常驻",
            subtitle: "全武将常驻卡池",
            banner: "image/drawBg.jpg",
            up: [],
        };
        const limitedDrawPools = [
            {
                id: "kafka",
                name: "星夜言灵",
                kind: "角色UP",
                subtitle: "卡芙卡 限时UP",
                banner: "image/pool/kafka.jpg",
                up: ["haitu_kafuka"],
            },
            {
                id: "napoleon",
                name: "法兰西荣光",
                kind: "角色UP",
                subtitle: "SP拿破仑 · 拿破仑 UP",
                banner: "image/pool/napoleon.jpg",
                up: ["haitu_sp_napolun", "haitu_napoleon"],
            },
            {
                id: "usa",
                name: "星条旗之夜",
                kind: "国家UP",
                subtitle: "美利坚阵营 UP",
                banner: "image/pool/usa.jpg",
                up: ["haitu_Kennidy", "haitu_yabolahan", "haitu_aisenhaoweier", "haitu_dulumen", "haitu_maxieer", "haitu_telangpu"],
            },
            {
                id: "ww2",
                name: "钢铁洪流",
                kind: "战争UP",
                subtitle: "第二次世界大战 名将UP",
                banner: "image/pool/ww2.jpg",
                up: ["haitu_badun", "haitu_longmeier", "haitu_wensidunqiujier", "haitu_Stalin", "haitu_MacArthur", "haitu_aisenhaoweier", "haitu_maxieer"],
            },
        ];
        const limitedUpRate = 0.5;
        const getDrawPool = id => limitedDrawPools.find(pool => pool.id === id) || standardDrawPool;
        const getDrawPools = () => [standardDrawPool, ...limitedDrawPools].map(pool => ({ ...pool, up: pool.up.slice() }));
        const getActiveDrawPoolId = () => getDrawPool(game.getExtensionConfig("美元杀", "haitu_drawActivePool")).id;
        const setActiveDrawPoolId = id => {
            const pool = getDrawPool(id);
            game.saveExtensionConfig("美元杀", "haitu_drawActivePool", pool.id);
            return pool.id;
        };
        const getPoolGuaranteeState = () => {
            const state = game.getExtensionConfig("美元杀", "haitu_drawPoolGuarantee");
            return state && typeof state === "object" && !Array.isArray(state) ? { ...state } : {};
        };
        const savePoolGuaranteeState = state => {
            game.saveExtensionConfig("美元杀", "haitu_drawPoolGuarantee", state);
        };
        const getPoolGuarantee = poolId => {
            const state = getPoolGuaranteeState();
            const result = {};
            for (const key in state) {
                if (state[key] && key.indexOf(poolId + ":") === 0) {
                    result[key.slice(poolId.length + 1)] = true;
                }
            }
            return result;
        };
        const orbReplaceRate = {
            common: 0.5,
            junk: 0.5,
            rare: 0.5,
            epic: 1,
            legend: 0.01,
        };
        const orbReplaceAmount = {
            common: 1,
            junk: 1,
            rare: 5,
            epic: 66,
            legend: 666,
        };
        const forbiddenCharacterTags = ["forbidai", "unseen"];
        const selectBoxOrder = ["junk", "rare", "epic", "legend"];
        const selectBoxMeta = {
            junk: { key: "junk", rarityKey: "junk", label: "普通武将自选宝箱", icon: "common_select.png", cost: 5 },
            rare: { key: "rare", rarityKey: "rare", label: "稀有武将自选宝箱", icon: "rare_select.png", cost: 30 },
            epic: { key: "epic", rarityKey: "epic", label: "史诗武将自选宝箱", icon: "epic_select.png", cost: 100 },
            legend: { key: "legend", rarityKey: "legend", label: "传说武将自选宝箱", icon: "legend_select.png", cost: 500 },
        };
        let inventoryItemMeta = {};
        let drawVideoQueue = Promise.resolve();
        let roleDataMap = {};
        let economyData = {
            money: 0,
            shishibz: 0,
            xinghesha: 0,
            prestige: 0,
            huanyanfen: 0,
            extraSkins: {},
            mercenaryCamp: null,
            skinUnlocks: [],
            selectBoxes: {
                junk: 0,
                rare: 0,
                epic: 0,
                legend: 0,
            },
            items: {},
            tasks: null,
            level: 1,
            levelExp: 0,
            drawHistory: [],
            stats: {
                modes: {
                    identity: { games: 0, win: 0 },
                    guozhan: { games: 0, win: 0 },
                    versusTwo: { games: 0, win: 0 },
                    doudizhu: { games: 0, win: 0 },
                },
                identityRoles: {
                    zhu: { games: 0, win: 0 },
                    zhong: { games: 0, win: 0 },
                    fan: { games: 0, win: 0 },
                    nei: { games: 0, win: 0 },
                    commoner: { games: 0, win: 0 },
                },
                characters: {},
                updatedAt: 0,
            },
        };
        let roleDataLoadPromise = null;
        let roleDataWriteQueue = Promise.resolve();
        let pendingSave = null;
        let itemCatalogLoadPromise = null;

        const getSaved = () => {
            return Object.keys(roleDataMap);
        };

        const normalizeRoleDataEntry = entry => {
            const source = entry && typeof entry === "object" ? entry : {};
            const toSafeInt = value => {
                const number = Number(value);
                if (!Number.isFinite(number) || number < 0) {
                    return 0;
                }
                return Math.floor(number);
            };
            const fragments = toSafeInt(source.fragments);
            const star = Math.max(0, Math.min(6, toSafeInt(source.star)));
            const extraSkill = typeof source.extraSkill === "string" ? source.extraSkill.trim() : "";
            return { fragments, star, extraSkill };
        };

        const normalizeRoleDataMap = map => {
            const source = map && typeof map === "object" ? map : {};
            const normalized = {};
            for (const key in source) {
                if (!Object.prototype.hasOwnProperty.call(source, key) || typeof key !== "string" || !key) {
                    continue;
                }
                normalized[key] = normalizeRoleDataEntry(source[key]);
            }
            return normalized;
        };

        const getRoleDataMap = () => {
            return normalizeRoleDataMap(roleDataMap);
        };

        const toSafeInt = value => {
            const number = Number(value);
            if (!Number.isFinite(number) || number < 0) {
                return 0;
            }
            return Math.floor(number);
        };

        const normalizeItemInventory = items => {
            const source = items && typeof items === "object" ? items : {};
            const normalized = {};
            for (const key in source) {
                if (!Object.prototype.hasOwnProperty.call(source, key) || typeof key !== "string" || !key) {
                    continue;
                }
                normalized[key] = toSafeInt(source[key]);
            }
            return normalized;
        };

        const resolveItemIcon = meta => {
            const icon = meta && typeof meta.icon === "string" ? meta.icon.trim().replace(/^\/+/, "") : "";
            if (!icon) {
                return "";
            }
            if (icon.includes("/")) {
                return lib.assetURL + "extension/美元杀/" + icon;
            }
            return lib.assetURL + "extension/美元杀/image/" + icon;
        };

        const loadItemCatalog = (forceReload = false) => {
            if (itemCatalogLoadPromise && !forceReload) {
                return itemCatalogLoadPromise;
            }
            itemCatalogLoadPromise = Promise.resolve(loadVirtualItems(game)).then(loadedItems => {
                const source = loadedItems && typeof loadedItems === "object" ? loadedItems : {};
                const merged = { ...TASK_ITEM_META };
                for (const id in source) {
                    if (!Object.prototype.hasOwnProperty.call(source, id)) {
                        continue;
                    }
                    const item = source[id];
                    if (!item || typeof item !== "object" || !item.id) {
                        continue;
                    }
                    merged[item.id] = {
                        ...item,
                        usable: !!item.usable,
                    };
                }
                for (const key in inventoryItemMeta) {
                    if (Object.prototype.hasOwnProperty.call(inventoryItemMeta, key)) {
                        delete inventoryItemMeta[key];
                    }
                }
                Object.assign(inventoryItemMeta, merged);
                economyData.items = normalizeItemInventory(economyData.items);
                for (const id in inventoryItemMeta) {
                    if (!Object.prototype.hasOwnProperty.call(inventoryItemMeta, id)) {
                        continue;
                    }
                    if (!Object.prototype.hasOwnProperty.call(economyData.items, id)) {
                        economyData.items[id] = toSafeInt(inventoryItemMeta[id].ownNumber);
                    }
                }
                return inventoryItemMeta;
            }).catch(error => {
                alert("美元杀：加载物品目录失败", error);
                return inventoryItemMeta;
            });
            return itemCatalogLoadPromise;
        };

        const STATS_MODE_KEYS = ["identity", "guozhan", "versusTwo", "doudizhu"];
        const STATS_IDENTITY_ROLES = ["zhu", "zhong", "fan", "nei", "commoner"];
        const STATS_IDENTITY_ROLE_MAP = {
            zhu: "zhu",
            zhong: "zhong",
            mingzhong: "zhong",
            fan: "fan",
            zeishou: "fan",
            nei: "nei",
            commoner: "commoner",
        };
        const STATS_MODE_MAP = { identity: "identity", guozhan: "guozhan", doudizhu: "doudizhu" };

        const DRAW_HISTORY_LIMIT = 300;
        const normalizeDrawHistory = source => {
            if (!Array.isArray(source)) {
                return [];
            }
            const list = [];
            for (const entry of source) {
                if (!entry || typeof entry !== "object") {
                    continue;
                }
                const rewardType = entry.rewardType === "orb" ? "orb" : "character";
                const name = typeof entry.name === "string" ? entry.name : "";
                if (!name && rewardType !== "orb") {
                    continue;
                }
                list.push({
                    time: Math.max(0, toSafeInt(entry.time)),
                    name,
                    rewardType,
                    rarity: typeof entry.rarity === "string" && entry.rarity ? entry.rarity : "common",
                    duplicate: !!entry.duplicate,
                    isNew: !!entry.isNew,
                    orbAmount: Math.max(0, toSafeInt(entry.orbAmount)),
                });
            }
            return list.slice(-DRAW_HISTORY_LIMIT);
        };

        const normalizeStats = source => {
            const src = source && typeof source === "object" ? source : {};
            const modes = src.modes && typeof src.modes === "object" ? src.modes : {};
            const readEntry = entry => {
                const value = entry && typeof entry === "object" ? entry : {};
                const games = Math.max(0, toSafeInt(value.games));
                const win = Math.min(games, Math.max(0, toSafeInt(value.win)));
                return { games, win };
            };
            const normalizedModes = {};
            for (const key of STATS_MODE_KEYS) {
                normalizedModes[key] = readEntry(modes[key]);
            }
            const rolesSrc = src.identityRoles && typeof src.identityRoles === "object" ? src.identityRoles : {};
            const identityRoles = {};
            for (const role of STATS_IDENTITY_ROLES) {
                identityRoles[role] = readEntry(rolesSrc[role]);
            }
            const characters = {};
            if (src.characters && typeof src.characters === "object") {
                for (const [id, count] of Object.entries(src.characters)) {
                    if (typeof id !== "string" || !id) {
                        continue;
                    }
                    const value = Math.max(0, toSafeInt(count));
                    if (value > 0) {
                        characters[id] = value;
                    }
                }
            }
            return {
                modes: normalizedModes,
                identityRoles,
                characters,
                updatedAt: toSafeInt(src.updatedAt),
            };
        };

        const normalizeMercenaryCamp = data => {
            if (!data || typeof data !== "object") return null;
            const slots = Array.isArray(data.slots) ? data.slots.filter(slot => slot && typeof slot === "object" && ["common", "rare", "epic", "legend"].includes(slot.rarity) && typeof slot.character === "string").map(slot => ({
                rarity: slot.rarity,
                character: slot.character,
                purchased: slot.purchased === true,
            })) : [];
            return {
                refreshedAt: toSafeInt(data.refreshedAt),
                slots,
            };
        };

        const normalizeEconomyData = data => {
            const source = data && typeof data === "object" ? data : {};
            const sourceBoxes = source.selectBoxes && typeof source.selectBoxes === "object" ? source.selectBoxes : {};
            return {
                money: toSafeInt(source.money),
                shishibz: toSafeInt(source.shishibz),
                xinghesha: toSafeInt(source.xinghesha),
                prestige: toSafeInt(source.prestige),
                huanyanfen: Math.max(0, toSafeInt(source.huanyanfen)),
                extraSkins: source.extraSkins && typeof source.extraSkins === "object" && !Array.isArray(source.extraSkins)
                    ? Object.fromEntries(Object.entries(source.extraSkins).map(([key, list]) => [key, Array.isArray(list) ? list.filter(item => item && typeof item === "object" && item.registeredName && item.imagePath) : []]))
                    : {},
                mercenaryCamp: normalizeMercenaryCamp(source.mercenaryCamp),
                skinUnlocks: Array.isArray(source.skinUnlocks) ? Array.from(new Set(source.skinUnlocks.filter(key => typeof key === "string" && key))) : [],
                selectBoxes: {
                    junk: toSafeInt(sourceBoxes.junk),
                    rare: toSafeInt(sourceBoxes.rare),
                    epic: toSafeInt(sourceBoxes.epic),
                    legend: toSafeInt(sourceBoxes.legend),
                },
                items: normalizeItemInventory(source.items),
                tasks: source.tasks && typeof source.tasks === "object" ? source.tasks : null,
                level: Math.max(1, Math.min(30, toSafeInt(source.level) || 1)),
                levelExp: Math.max(0, toSafeInt(source.levelExp)),
                stats: normalizeStats(source.stats),
                drawHistory: normalizeDrawHistory(source.drawHistory),
            };
        };

        const encodeRoleData = roles => JSON.stringify({
                version: 1,
                money: economyData.money,
                shishibz: economyData.shishibz,
                xinghesha: economyData.xinghesha,
                prestige: economyData.prestige,
                huanyanfen: economyData.huanyanfen,
                extraSkins: economyData.extraSkins,
                mercenaryCamp: economyData.mercenaryCamp,
                skinUnlocks: Array.isArray(economyData.skinUnlocks) ? economyData.skinUnlocks : [],
                selectBoxes: {
                    junk: economyData.selectBoxes.junk,
                    rare: economyData.selectBoxes.rare,
                    epic: economyData.selectBoxes.epic,
                    legend: economyData.selectBoxes.legend,
                },
                items: normalizeItemInventory(economyData.items),
                tasks: economyData.tasks,
                level: economyData.level,
                levelExp: economyData.levelExp,
                stats: economyData.stats,
                drawHistory: economyData.drawHistory,
                characters: normalizeRoleDataMap(roles),
            }, null, 2);

        // 一次操作可能同时发放货币、道具和任务奖励。同一轮同步修改只序列化一次。
        const persistRoleDataFile = roles => {
            if (pendingSave) {
                pendingSave.roles = roles;
                return roleDataWriteQueue;
            }
            const batch = pendingSave = { roles };
            const snapshot = Promise.resolve().then(() => {
                pendingSave = null;
                try { window.dispatchEvent(new CustomEvent("haitu-economy-change")); } catch (error) { }
                return encodeRoleData(batch.roles);
            });
            roleDataWriteQueue = Promise.all([roleDataWriteQueue, snapshot]).then(([, payload]) => {
                if (typeof game.promises?.writeFile !== "function") return false;
                return Promise.resolve(game.promises.writeFile(payload, "extension/美元杀", "data.json")).then(() => true);
            }).catch(error => {
                console.warn("美元杀：存档写入失败", error);
                return false;
            });
            return roleDataWriteQueue;
        };

        const persistOwnedCharacterConfig = map => {
            if (typeof game.saveExtensionConfig !== "function") {
                return;
            }
            const normalized = normalizeRoleDataMap(map);
            const owned = Object.keys(normalized).filter(name => typeof name === "string" && name);
            game.saveExtensionConfig("美元杀", "haitu_ownedCharacters", owned);
        };

        const saveRoleDataMap = map => {
            const normalized = normalizeRoleDataMap(map);
            roleDataMap = normalized;
            persistOwnedCharacterConfig(normalized);
            persistRoleDataFile(normalized);
            return normalized;
        };

        const tryLoadRoleDataFile = (forceReload = false) => {
            if (roleDataLoadPromise && !forceReload) {
                return roleDataLoadPromise;
            }
            if (!game.promises || typeof game.promises.readFileAsText !== "function") {
                roleDataLoadPromise = Promise.resolve(roleDataMap);
                return roleDataLoadPromise;
            }
            const readFile = () => game.promises.readFileAsText("extension/美元杀/data.json");
            roleDataLoadPromise = roleDataWriteQueue.then(readFile).then(text => {
                if (!text) {
                    return roleDataMap;
                }
                const parsed = JSON.parse(String(text));
                roleDataMap = normalizeRoleDataMap(parsed && parsed.characters);
                economyData = normalizeEconomyData(parsed);
                for (const id in inventoryItemMeta) {
                    if (!Object.prototype.hasOwnProperty.call(inventoryItemMeta, id)) {
                        continue;
                    }
                    if (!Object.prototype.hasOwnProperty.call(economyData.items, id)) {
                        economyData.items[id] = toSafeInt(inventoryItemMeta[id].ownNumber);
                    }
                }
                persistOwnedCharacterConfig(roleDataMap);
                try { game.haituApplyExtraSkins?.(); } catch (error) { }
                return roleDataMap;
            }).catch(error => {
                // 分发包不包含个人进度。首次启动时由第一次保存创建文件。
                if (error?.code !== "ENOENT" && error?.code !== 1) console.error("美元杀：读取 data.json 失败", error);
                return roleDataMap;
            });
            return roleDataLoadPromise;
        };

        const clearRoleData = () => {
            roleDataMap = {};
            persistOwnedCharacterConfig(roleDataMap);
            economyData = normalizeEconomyData(null);
            return persistRoleDataFile(roleDataMap);
        };

        const getCharacterTags = name => {
            const tagSet = new Set();
            if (typeof name !== "string" || !name) {
                return [];
            }
            let info = null;
            try {
                info = get.character(name);
            } catch (error) {
                info = null;
            }
            const tryAppend = value => {
                if (!value) {
                    return;
                }
                if (Array.isArray(value)) {
                    value.forEach(item => {
                        if (typeof item === "string" && item) {
                            tagSet.add(item.toLowerCase());
                        }
                    });
                    return;
                }
                if (typeof value === "string") {
                    tagSet.add(value.toLowerCase());
                }
            };
            if (info && typeof info === "object") {
                tryAppend(info.tags);
                tryAppend(info[4]);
            }
            try {
                tryAppend(get.character(name, 4));
            } catch (error) {
                // Ignore malformed characters.
            }
            return Array.from(tagSet);
        };

        const isForbiddenPoolCharacter = name => {
            const tags = getCharacterTags(name);
            return forbiddenCharacterTags.some(tag => tags.includes(tag));
        };

        const purgeForbiddenSavedCharacters = (shouldShowToast = true) => {
            const map = getRoleDataMap();
            const removed = Object.keys(map).filter(name => isForbiddenPoolCharacter(name));
            if (!removed.length) {
                if (shouldShowToast) {
                    showToast("未检测到可销毁的 forbidai/unseen 武将", null, null, "gain");
                }
                return {
                    success: true,
                    removed,
                    refund: 0,
                    economy: getEconomyData(),
                };
            }

            let refund = 0;
            for (const name of removed) {
                const rarity = getRarity(name);
                const rarityKey = rarity === "junk" ? "common" : rarity;
                refund += toSafeInt(orbReplaceAmount[rarityKey]);
                delete map[name];
            }
            saveRoleDataMap(map);

            const savedNewList = game.getExtensionConfig("美元杀", "haitu_drawNewCharacters");
            if (Array.isArray(savedNewList)) {
                const removedSet = new Set(removed);
                const filtered = savedNewList.filter(name => typeof name === "string" && !removedSet.has(name));
                game.saveExtensionConfig("美元杀", "haitu_drawNewCharacters", filtered);
            }

            if (refund > 0) {
                changeEpicOrbs(refund, "跳过检测并销毁返还", shouldShowToast);
            }
            if (shouldShowToast) {
                showToast("已销毁 " + removed.length + " 名异常武将", null, null, "gain");
            }
            return {
                success: true,
                removed,
                refund,
                economy: getEconomyData(),
            };
        };

        // 从已拥有列表中移除指定名字（用于清理无效武将）
        const removeSavedCharacters = names => {
            const nameSet = new Set(names.filter(n => typeof n === "string" && n));
            if (!nameSet.size) return { success: true, removed: [] };
            const map = getRoleDataMap();
            const removed = [];
            for (const name of Object.keys(map)) {
                if (nameSet.has(name)) {
                    delete map[name];
                    removed.push(name);
                }
            }
            if (removed.length) {
                saveRoleDataMap(map);
                const savedNewList = game.getExtensionConfig("美元杀", "haitu_drawNewCharacters");
                if (Array.isArray(savedNewList)) {
                    const removedSet = new Set(removed);
                    const filtered = savedNewList.filter(name => typeof name === "string" && !removedSet.has(name));
                    game.saveExtensionConfig("美元杀", "haitu_drawNewCharacters", filtered);
                }
            }
            return { success: true, removed };
        };

        const getEconomyData = () => {
            return {
                ...economyData,
                selectBoxes: { ...economyData.selectBoxes },
                items: { ...economyData.items },
                mercenaryCamp: economyData.mercenaryCamp ? { ...economyData.mercenaryCamp, slots: Array.isArray(economyData.mercenaryCamp.slots) ? economyData.mercenaryCamp.slots.map(slot => ({ ...slot })) : [] } : null,
                skinUnlocks: Array.isArray(economyData.skinUnlocks) ? [...economyData.skinUnlocks] : [],
                extraSkins: economyData.extraSkins ? JSON.parse(JSON.stringify(economyData.extraSkins)) : {},
                stats: getStats(),
            };
        };

        const HAITU_MAX_LEVEL = 30;
        const haituLevelRequirement = level => {
            const current = Math.max(1, Math.min(HAITU_MAX_LEVEL, Number(level) || 1));
            return 50 + (current - 1) * 10 + (current >= 11 ? 500 : 0) + (current >= 21 ? 1000 : 0);
        };
        const getLevelState = () => {
            const level = Math.max(1, Math.min(HAITU_MAX_LEVEL, Number(economyData.level) || 1));
            const need = haituLevelRequirement(level);
            const exp = level >= HAITU_MAX_LEVEL ? Math.min(need, Math.max(0, Number(economyData.levelExp) || 0)) : Math.max(0, Math.min(need - 1, Number(economyData.levelExp) || 0));
            return { level, exp, need, maxLevel: HAITU_MAX_LEVEL, percent: need > 0 ? Math.min(100, exp / need * 100) : 100 };
        };
        const showExperienceNotice = (amount, reason = "") => {
            if (typeof document === "undefined" || !document.body) return;
            let stack = document.getElementById("haitu-exp-notice-stack");
            if (!stack) {
                stack = document.createElement("div");
                stack.id = "haitu-exp-notice-stack";
                stack.className = "haitu-exp-notice-stack";
                document.body.appendChild(stack);
            }
            while (stack.children.length >= 4) stack.firstElementChild.remove();
            const node = document.createElement("div");
            node.className = "haitu-exp-notice";
            const value = document.createElement("div");
            value.className = "haitu-exp-notice-value";
            value.innerHTML = "<b>+" + amount + "</b><span>EXP</span>";
            const copy = document.createElement("div");
            copy.className = "haitu-exp-notice-copy";
            copy.textContent = reason || "获得经验";
            node.append(value, copy);
            stack.appendChild(node);
            requestAnimationFrame(() => node.classList.add("show"));
            setTimeout(() => {
                node.classList.remove("show");
                setTimeout(() => node.remove(), 260);
            }, 2300);
        };

        const showLevelUpNotice = level => {
            if (typeof document === "undefined" || !document.body) return;
            const old = document.getElementById("haitu-level-up-notice");
            if (old) old.remove();
            const node = document.createElement("div");
            node.id = "haitu-level-up-notice";
            node.className = "haitu-level-up-notice";
            node.innerHTML = '<div class="haitu-level-up-glow"></div><div class="haitu-level-up-mark">LV</div><div class="haitu-level-up-copy"><div class="haitu-level-up-kicker">LEVEL UP</div><div class="haitu-level-up-title"></div><div class="haitu-level-up-sub">经验已累积，新的特权正在解锁</div></div>';
            node.querySelector(".haitu-level-up-title").textContent = "恭喜升到 LV " + level;
            document.body.appendChild(node);
            requestAnimationFrame(() => node.classList.add("show"));
            setTimeout(() => {
                node.classList.remove("show");
                setTimeout(() => node.remove(), 320);
            }, 4200);
        };

        const gainExperience = (amount, reason = "", showLevelToast = true) => {
            const value = Math.max(0, Math.floor(Number(amount) || 0));
            if (!value) return getLevelState();
            try { showExperienceNotice(value, reason); } catch (error) { }
            economyData.level = Math.max(1, Math.min(HAITU_MAX_LEVEL, Number(economyData.level) || 1));
            economyData.levelExp = Math.max(0, Number(economyData.levelExp) || 0) + value;
            let levelUps = 0;
            while (economyData.level < HAITU_MAX_LEVEL) {
                const need = haituLevelRequirement(economyData.level);
                if (economyData.levelExp < need) break;
                economyData.levelExp -= need;
                economyData.level += 1;
                levelUps += 1;
            }
            if (economyData.level >= HAITU_MAX_LEVEL) {
                economyData.levelExp = Math.min(economyData.levelExp, haituLevelRequirement(HAITU_MAX_LEVEL));
            }
            persistRoleDataFile(roleDataMap);
            try { game.haituRefreshLevelUI?.(); } catch (error) { }
            if (levelUps > 0 && showLevelToast) {
                try { showLevelUpNotice(economyData.level); } catch (error) { }
            }
            return getLevelState();
        };

        const getStats = () => {
            const stats = economyData.stats || normalizeStats(null);
            const modes = {};
            for (const key of STATS_MODE_KEYS) {
                modes[key] = { ...stats.modes[key] };
            }
            const identityRoles = {};
            for (const role of STATS_IDENTITY_ROLES) {
                identityRoles[role] = { ...stats.identityRoles[role] };
            }
            return {
                modes,
                identityRoles,
                characters: { ...stats.characters },
                updatedAt: stats.updatedAt,
            };
        };

        const recordMatchStats = ({ mode, submode, identity, result, characters } = {}) => {
            let key = STATS_MODE_MAP[mode] || "";
            if (mode === "versus") {
                key = submode === "two" ? "versusTwo" : "";
            }
            if (!key) {
                return { success: false, reason: "mode_not_supported" };
            }
            if (result !== true && result !== false) {
                return { success: false, reason: "result_unknown" };
            }
            economyData.stats = economyData.stats || normalizeStats(null);
            if (!economyData.stats.identityRoles) {
                economyData.stats.identityRoles = normalizeStats(null).identityRoles;
            }
            if (!economyData.stats.modes[key]) {
                economyData.stats.modes[key] = { games: 0, win: 0 };
            }
            const entry = economyData.stats.modes[key];
            entry.games += 1;
            if (result === true) {
                entry.win += 1;
            }
            if (key === "identity") {
                const role = STATS_IDENTITY_ROLE_MAP[identity] || "";
                if (role) {
                    const roleEntry = economyData.stats.identityRoles[role];
                    roleEntry.games += 1;
                    if (result === true) {
                        roleEntry.win += 1;
                    }
                }
            }
            const names = Array.isArray(characters) ? characters : [];
            for (const id of new Set(names)) {
                if (typeof id !== "string" || !id) {
                    continue;
                }
                economyData.stats.characters[id] = toSafeInt(economyData.stats.characters[id]) + 1;
            }
            economyData.stats.updatedAt = Date.now();
            persistRoleDataFile(roleDataMap);
            return { success: true, stats: getStats() };
        };

        const getDrawHistory = () => {
            return Array.isArray(economyData.drawHistory) ? economyData.drawHistory.map(entry => ({ ...entry })) : [];
        };

        const recordDrawHistory = draws => {
            const list = Array.isArray(draws) ? draws : [];
            if (!list.length) {
                return getDrawHistory();
            }
            if (taskSystem && typeof taskSystem.recordCounter === "function") {
                taskSystem.recordCounter("draws", list.length, "daily");
            }
            if (!Array.isArray(economyData.drawHistory)) {
                economyData.drawHistory = [];
            }
            const now = Date.now();
            let experienceGain = 0;
            for (const draw of list) {
                if (!draw || typeof draw !== "object") {
                    continue;
                }
                const rewardType = draw.rewardType === "orb" ? "orb" : "character";
                const name = typeof draw.name === "string" ? draw.name : "";
                if (!name && rewardType !== "orb") {
                    continue;
                }
                economyData.drawHistory.push({
                    time: now,
                    name,
                    rewardType,
                    rarity: typeof draw.rarity === "string" && draw.rarity ? draw.rarity : "common",
                    duplicate: !!draw.duplicate,
                    isNew: !!draw.isNew,
                    orbAmount: Math.max(0, toSafeInt(draw.orbAmount)),
                });
                if (rewardType === "character") {
                    experienceGain += ({ junk: 5, common: 5, rare: 50, epic: 200, legend: 500 })[draw.rarity] || 5;
                }
            }
            if (experienceGain) gainExperience(experienceGain, "抽到武将");
            if (economyData.drawHistory.length > DRAW_HISTORY_LIMIT) {
                economyData.drawHistory = economyData.drawHistory.slice(-DRAW_HISTORY_LIMIT);
            }
            persistRoleDataFile(roleDataMap);
            return getDrawHistory();
        };

        const clearDrawHistory = () => {
            economyData.drawHistory = [];
            persistRoleDataFile(roleDataMap);
            return [];
        };

        const getItemInventory = () => {
            return normalizeItemInventory(economyData.items);
        };

        const addNewItem = (id, amount = 1, options = {}) => {
            const itemId = typeof id === "string" ? id.trim() : "";
            const count = Math.max(1, toSafeInt(amount));
            const showRewardToast = !(options && options.showRewardToast === false);
            if (!itemId || !inventoryItemMeta[itemId]) {
                return {
                    success: false,
                    reason: "invalid_item",
                    inventory: getItemInventory(),
                };
            }
            if (!economyData.items || typeof economyData.items !== "object") {
                economyData.items = {};
            }
            if (showRewardToast) {
                showToast("获得 " + inventoryItemMeta[itemId].label, resolveItemIcon(inventoryItemMeta[itemId]), count, "gain");
            }
            economyData.items[itemId] = toSafeInt(economyData.items[itemId]) + count;
            persistRoleDataFile(roleDataMap);
            return {
                success: true,
                id: itemId,
                added: count,
                inventory: getItemInventory(),
            };
        };

        const rollMoreShishibzReward = () => {
            const chance = Math.random() * 100;
            if (chance < 0.001) {
                return 666;
            }
            if (chance < 1.001) {
                return 66;
            }
            if (chance < 3.001) {
                return 33;
            }
            if (chance < 13.001) {
                return 1 + Math.floor(Math.random() * 20);
            }
            return 1 + Math.floor(Math.random() * 5);
        };

        const useItem = (id, options = {}) => {
            const itemId = typeof id === "string" ? id.trim() : "";
            if (TASK_BOX_IDS.includes(itemId)) return openTaskBox(itemId, options.character);
            const showRewardToast = !(options && options.showRewardToast === false);
            if (!itemId || !inventoryItemMeta[itemId]) {
                return {
                    success: false,
                    reason: "invalid_item",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            const currentCount = toSafeInt(economyData.items && economyData.items[itemId]);
            if (!currentCount) {
                return {
                    success: false,
                    reason: "item_not_owned",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            if (!inventoryItemMeta[itemId].usable) {
                return {
                    success: false,
                    reason: "item_not_usable",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            if (itemId === "dashiqiu") {
                return {
                    success: false,
                    reason: "target_required",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            economyData.items[itemId] = Math.max(0, currentCount - 1);
            persistRoleDataFile(roleDataMap);

            let orbGain = 0;
            if (itemId === "more_shishibz") {
                orbGain = rollMoreShishibzReward();
                changeEpicOrbs(orbGain, "使用史诗宝珠惊喜礼盒", showRewardToast);
            }
            return {
                success: true,
                id: itemId,
                orbGain,
                inventory: getItemInventory(),
                economy: getEconomyData(),
            };
        };

        const useItemBatch = (id, amount = 1, options = {}) => {
            const itemId = typeof id === "string" ? id.trim() : "";
            if (TASK_BOX_IDS.includes(itemId)) return { success: false, reason: "open_individually" };
            const useCount = Math.max(1, toSafeInt(amount));
            const showRewardToast = !(options && options.showRewardToast === false);
            if (!itemId || !inventoryItemMeta[itemId]) {
                return {
                    success: false,
                    reason: "invalid_item",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            const currentCount = toSafeInt(economyData.items && economyData.items[itemId]);
            if (!currentCount) {
                return {
                    success: false,
                    reason: "item_not_owned",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            if (useCount > currentCount) {
                return {
                    success: false,
                    reason: "insufficient_item",
                    available: currentCount,
                    request: useCount,
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            if (!inventoryItemMeta[itemId].usable) {
                return {
                    success: false,
                    reason: "item_not_usable",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            if (itemId === "dashiqiu") {
                return {
                    success: false,
                    reason: "target_required",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }

            economyData.items[itemId] = Math.max(0, currentCount - useCount);
            persistRoleDataFile(roleDataMap);

            let totalOrbGain = 0;
            if (itemId === "more_shishibz") {
                for (let i = 0; i < useCount; i++) {
                    totalOrbGain += rollMoreShishibzReward();
                }
                if (totalOrbGain > 0) {
                    const reason = "使用史诗宝珠惊喜礼盒 x" + useCount;
                    changeEpicOrbs(totalOrbGain, reason, showRewardToast);
                }
            }

            return {
                success: true,
                id: itemId,
                used: useCount,
                totalOrbGain,
                inventory: getItemInventory(),
                economy: getEconomyData(),
            };
        };

        /*
        @id string 物品 ID
        @successRate number 成功率（0～100）
        @consumeRegardless boolean 是否无论成功或失败都消耗物品
        @info string 成功时的额外提示信息
        物品使用结果：
        {
            success: boolean 是否成功使用物品
            attempted: boolean 是否尝试使用物品（即物品存在且持有数量大于 0）
            reason: string|null 失败原因（invalid_item、invalid_success_rate、invalid_consume_option、item_not_owned、use_failed、persist_failed）
            id: string|null 物品 ID
            itemName: string|null 物品名称
            info: string|null 成功时的额外提示信息
            roll: number|null 随机掷骰结果（1～100）
            successRate: number|null 成功率（0～100）
            consumed: boolean 是否消耗了物品
            remainingCount: number|null 使用后剩余的持有数量
            inventory: object 当前物品库存快照
            economy: object 当前经济数据快照
        }
        */
        const useItemInGame = (
            id,
            successRate = 100,
            consumeRegardless = true,
            info = ""
        ) => {
            const itemId = typeof id === "string" ? id.trim() : "";
            const effectInfo = typeof info === "string" ? info.trim() : "";

            const createResult = (success, extra = {}) => ({
                success,
                ...extra,
                inventory: getItemInventory(),
                economy: getEconomyData(),
            });

            // 检查物品 ID
            const itemMeta = inventoryItemMeta[itemId];

            if (!itemId || !itemMeta) {
                showToast(
                    "无法使用该物品：物品不存在",
                    "",
                    null,
                    "error"
                );

                return createResult(false, {
                    attempted: false,
                    reason: "invalid_item",
                    consumed: false,
                });
            }

            // 检查成功率
            if (
                !Number.isInteger(successRate) ||
                successRate < 0 ||
                successRate > 100
            ) {
                return createResult(false, {
                    attempted: false,
                    reason: "invalid_success_rate",
                    consumed: false,
                });
            }

            // 检查消耗选项
            if (typeof consumeRegardless !== "boolean") {
                return createResult(false, {
                    attempted: false,
                    reason: "invalid_consume_option",
                    consumed: false,
                });
            }

            // 获取持有数量
            const currentCount = toSafeInt(
                economyData.items && economyData.items[itemId]
            );

            if (currentCount <= 0) {
                // 如果没有的话就无法使用呗
                return createResult(false, {
                    attempted: false,
                    reason: "item_not_owned",
                    id: itemId,
                    consumed: false,
                });
            }

            /*
             * 随机生成 1～100：
             *
             * 成功率 0   → 永远失败
             * 成功率 50  → 50% 成功
             * 成功率 100 → 永远成功
             */
            const roll = Math.floor(Math.random() * 100) + 1;
            const useSucceeded = roll <= successRate;

            /*
             * consumeRegardless = true：
             * 无论成功或失败都消耗。
             *
             * consumeRegardless = false：
             * 只有成功才消耗。
             */
            const consumed = consumeRegardless || useSucceeded;

            // 需要消耗时扣除物品
            if (consumed) {
                economyData.items[itemId] = Math.max(
                    0,
                    currentCount - 1
                );

                try {
                    persistRoleDataFile(roleDataMap);
                } catch (error) {
                    // 保存失败，恢复库存
                    economyData.items[itemId] = currentCount;

                    console.error(`保存物品使用结果失败：${itemId}`, error);

                    showToast(
                        `使用「${itemMeta.name ||
                        itemMeta.displayName ||
                        itemId
                        }」失败：数据保存失败`,
                        itemMeta.icon || itemMeta.iconsrc || "",
                        null,
                        "error"
                    );

                    return createResult(false, {
                        attempted: true,
                        reason: "persist_failed",
                        id: itemId,
                        roll,
                        successRate,
                        consumed: false,
                    });
                }
            }

            const itemName =
                itemMeta.name ||
                itemMeta.displayName ||
                itemId;

            const iconSrc =
                itemMeta.icon ||
                itemMeta.iconsrc ||
                itemMeta.iconSrc ||
                "";

            // 显示成功提示
            if (useSucceeded) {
                const successMessage = effectInfo
                    ? `成功使用了「${itemName}」：${effectInfo}`
                    : `成功使用了「${itemName}」`;

                showToast(
                    successMessage,
                    iconSrc,
                    consumed ? 1 : null,
                    "success"
                );
            }

            return createResult(useSucceeded, {
                attempted: true,
                reason: useSucceeded ? null : "use_failed",
                id: itemId,
                itemName,
                info: useSucceeded ? effectInfo : "",
                roll,
                successRate,
                consumed,
                remainingCount: consumed
                    ? Math.max(0, currentCount - 1)
                    : currentCount,
            });
        };

        const consumeGiftResource = payload => {
            const gift = payload && typeof payload === "object" ? payload : {};
            const kind = String(gift.kind || "").trim();
            const amount = Math.max(0, Math.floor(Number(gift.amount) || 0));

            if (!kind || amount <= 0) {
                return { success: false, reason: "invalid_payload", economy: getEconomyData(), inventory: getItemInventory() };
            }

            if (kind === "money" || kind === "xinghesha" || kind === "prestige" || kind === "huanyanfen") {
                return { success: false, reason: "gift_currency_forbidden", economy: getEconomyData(), inventory: getItemInventory() };
            }

            if (kind === "orb") {
                if (economyData.shishibz < amount) {
                    return { success: false, reason: "insufficient_orbs", economy: getEconomyData(), inventory: getItemInventory() };
                }
                changeEpicOrbs(-amount, "送礼", false);
                return { success: true, kind, spent: amount, economy: getEconomyData(), inventory: getItemInventory() };
            }

            if (kind === "selectBox") {
                const rarity = String(gift.rarity || "").trim();
                const key = rarity === "common" ? "junk" : rarity;
                if (!selectBoxMeta[key]) {
                    return { success: false, reason: "invalid_rarity", economy: getEconomyData(), inventory: getItemInventory() };
                }
                const current = Math.max(0, Math.floor(Number(economyData.selectBoxes[key]) || 0));
                if (current < amount) {
                    return { success: false, reason: "insufficient_select_box", economy: getEconomyData(), inventory: getItemInventory() };
                }
                economyData.selectBoxes[key] = current - amount;
                persistRoleDataFile(roleDataMap);
                return { success: true, kind, rarity: key, spent: amount, economy: getEconomyData(), inventory: getItemInventory() };
            }

            if (kind === "item") {
                const itemId = String(gift.itemId || "").trim();
                if (!itemId || !inventoryItemMeta[itemId]) {
                    return { success: false, reason: "invalid_item", economy: getEconomyData(), inventory: getItemInventory() };
                }
                const current = Math.max(0, Math.floor(Number(economyData.items[itemId]) || 0));
                if (current < amount) {
                    return { success: false, reason: "insufficient_item", economy: getEconomyData(), inventory: getItemInventory() };
                }
                economyData.items[itemId] = current - amount;
                persistRoleDataFile(roleDataMap);
                return { success: true, kind, itemId, spent: amount, economy: getEconomyData(), inventory: getItemInventory() };
            }

            return { success: false, reason: "unsupported_kind", economy: getEconomyData(), inventory: getItemInventory() };
        };

        const buyItem = (id, amount = 1) => {
            const itemId = typeof id === "string" ? id.trim() : "";
            const count = Math.max(1, toSafeInt(amount));
            const meta = inventoryItemMeta[itemId];
            if (!itemId || !meta) {
                return {
                    success: false,
                    reason: "invalid_item",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            const unitCost = toSafeInt(meta.cost);
            const unitOrbCost = toSafeInt(meta.orbCost);
            if (!unitCost && !unitOrbCost) {
                return {
                    success: false,
                    reason: "invalid_cost",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            if (unitOrbCost > 0) {
                const totalOrbCost = unitOrbCost * count;
                if (economyData.shishibz < totalOrbCost) {
                    return {
                        success: false,
                        reason: "insufficient_orbs",
                        need: totalOrbCost,
                        inventory: getItemInventory(),
                        economy: getEconomyData(),
                    };
                }
                changeEpicOrbs(-totalOrbCost, "购买物品", true);
                if (!economyData.items || typeof economyData.items !== "object") {
                    economyData.items = {};
                }
                economyData.items[itemId] = toSafeInt(economyData.items[itemId]) + count;
                persistRoleDataFile(roleDataMap);
                showToast("获得 " + meta.label, resolveItemIcon(meta), count, "gain");
                return {
                    success: true,
                    id: itemId,
                    count,
                    cost: totalOrbCost,
                    costType: "orb",
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            const totalCost = unitCost * count;
            if (economyData.money < totalCost) {
                return {
                    success: false,
                    reason: "insufficient_money",
                    need: totalCost,
                    inventory: getItemInventory(),
                    economy: getEconomyData(),
                };
            }
            changeMoney(-totalCost, "购买物品", true);
            if (!economyData.items || typeof economyData.items !== "object") {
                economyData.items = {};
            }
            economyData.items[itemId] = toSafeInt(economyData.items[itemId]) + count;
            persistRoleDataFile(roleDataMap);
            showToast("获得 " + meta.label, resolveItemIcon(meta), count, "gain");
            return {
                success: true,
                id: itemId,
                count,
                cost: totalCost,
                costType: "money",
                inventory: getItemInventory(),
                economy: getEconomyData(),
            };
        };

        const consumeDefensiveItem = (itemId, reason) => {
            const id = typeof itemId === "string" ? itemId.trim() : "";
            if (!id) {
                return { success: false, reason: "invalid_item" };
            }
            const current = Math.max(0, toSafeInt(economyData.items && economyData.items[id]));
            if (current < 1) {
                return { success: false, reason: "item_not_owned" };
            }
            economyData.items[id] = current - 1;
            persistRoleDataFile(roleDataMap);
            showToast((inventoryItemMeta[id] && inventoryItemMeta[id].label) || id, resolveItemIcon(inventoryItemMeta[id]), 1, "cost");
            if (reason) {
                showMoneyToast(reason, "gain");
            }
            return {
                success: true,
                id,
                remain: Math.max(0, toSafeInt(economyData.items[id])),
                inventory: getItemInventory(),
            };
        };

        const useDashiqiu = name => {
            const characterId = typeof name === "string" ? name.trim() : "";
            if (!characterId || get.character(characterId).isNull) {
                return { success: false, reason: "invalid_target" };
            }
            if (isForbiddenPoolCharacter(characterId)) {
                return { success: false, reason: "forbidden_target", character: characterId };
            }
            const currentCount = toSafeInt(economyData.items && economyData.items.dashiqiu);
            if (!currentCount) {
                return { success: false, reason: "item_not_owned", character: characterId };
            }

            economyData.items.dashiqiu = currentCount - 1;
            const videoTask = queueVideoFile("dashiqiu.mp4");
            if (!getSaved().includes(characterId)) {
                unlockCharacter(characterId);
                return {
                    success: true,
                    mode: "character",
                    character: characterId,
                    videoTask,
                    inventory: getItemInventory(),
                };
            }
            const fragmentResult = grantCharacterFragment(characterId, 1);
            return {
                success: !!(fragmentResult && fragmentResult.success),
                mode: "fragment",
                character: characterId,
                fragmentResult,
                videoTask,
                inventory: getItemInventory(),
            };
        };

        const createEconomyToast = type => {
            let container = document.querySelector(".haitu-money-toast-container");
            if (!container) {
                container = document.createElement("div");
                container.className = "haitu-money-toast-container";
                document.body.appendChild(container);
            }
            while (container.children.length >= 3) {
                container.firstElementChild.remove();
            }
            const toast = document.createElement("div");
            toast.className = "haitu-money-toast haitu-money-toast-" + type;
            container.appendChild(toast);
            setTimeout(() => {
                if (!toast.isConnected) {
                    return;
                }
                toast.classList.add("closing");
                setTimeout(() => toast.remove(), 180);
            }, 1820);
            return toast;
        };

        const showMoneyToast = (message, type) => {
            const toast = createEconomyToast(type);
            toast.textContent = message;
        };

        const showEpicOrbToast = (amount, reason, type) => {
            const toast = createEconomyToast(type);
            toast.classList.add("haitu-orb-toast");
            const description = document.createElement("span");
            const action = amount > 0 ? "获得" : "扣除";
            description.textContent = (reason ? reason + "：" : "") + action;
            const icon = document.createElement("img");
            icon.className = "haitu-orb-toast-icon";
            icon.src = lib.assetURL + "extension/美元杀/image/shishibz.png";
            icon.alt = "史诗宝珠";
            const quantity = document.createElement("span");
            quantity.className = "haitu-orb-toast-quantity";
            quantity.textContent = "×" + Math.abs(amount);
            toast.append(description, icon, quantity);
        };

        const showToast = (message, iconsrc, amount, type) => {
            const toast = createEconomyToast(type);
            toast.classList.add("haitu-orb-toast");
            const description = document.createElement("span");
            setRichText(description, message);
            let icon = null;
            let quantity = null;
            if (iconsrc) {
                icon = document.createElement("img");
                icon.className = "haitu-orb-toast-icon";
                icon.src = iconsrc;
                icon.alt = "icon";
            }
            if (amount) {
                quantity = document.createElement("span");
                quantity.className = "haitu-orb-toast-quantity";
                quantity.textContent = "×" + Math.abs(Number(amount));
            }
            const list = [description];
            if (icon) {
                list.push(icon);
            }
            if (quantity) {
                list.push(quantity);
            }
            toast.append(...list);
        };

        const getMoneyGainMultiplier = (notify = true) => {
            const names = Array.from(new Set([
                game.me && typeof game.me.name === "string" ? game.me.name : "",
                game.me && typeof game.me.name1 === "string" ? game.me.name1 : "",
                game.me && typeof game.me.name2 === "string" ? game.me.name2 : "",
            ].filter(Boolean)));
            let multiplier = 1;
            const hasHaiGuo = names.some(name => name.indexOf("haitu_") === 0);
            const hasTwoStar = names.some(name => getStarCount(name) >= 2);
            if (hasHaiGuo) {
                multiplier += 1;
                if (notify) showToast("海国武将加成：获得美元奖励 +100%", null, null, "gain");
            }
            if (hasTwoStar) {
                multiplier += 1;
                if (notify) showToast("2 星武将加成：获得美元奖励 +100%", null, null, "gain");
            }
            return multiplier;
        };

        const changeMoney = (amount, reason, shouldShowToast = true, applyGainBonus = true) => {
            const number = Number(amount);
            if (!Number.isFinite(number)) {
                return getEconomyData();
            }
            let requestedDelta = Math.trunc(number);

            if (!requestedDelta) {
                return getEconomyData();
            }
            const previousMoney = economyData.money;
            if (requestedDelta > 0 && applyGainBonus) {
                requestedDelta *= getMoneyGainMultiplier();
            }
            economyData.money = Math.max(0, previousMoney + requestedDelta);
            const actualDelta = economyData.money - previousMoney;
            if (!actualDelta) {
                return getEconomyData();
            }
            persistRoleDataFile(roleDataMap);
            if (shouldShowToast) {
                const action = actualDelta > 0 ? "获得" : "扣除";
                const prefix = reason ? reason + "：" : "";
                showMoneyToast(prefix + action + " " + Math.abs(actualDelta) + " 美元", actualDelta > 0 ? "gain" : "cost");
            }
            return getEconomyData();
        };

        const changeEpicOrbs = (amount, reason, showToast = true) => {
            const number = Number(amount);
            if (!Number.isFinite(number)) {
                return getEconomyData();
            }
            const requestedDelta = Math.trunc(number);
            if (!requestedDelta) {
                return getEconomyData();
            }
            const previousOrbs = economyData.shishibz;
            economyData.shishibz = Math.max(0, previousOrbs + requestedDelta);
            const actualDelta = economyData.shishibz - previousOrbs;
            if (!actualDelta) {
                return getEconomyData();
            }
            persistRoleDataFile(roleDataMap);
            if (showToast) {
                showEpicOrbToast(actualDelta, reason, actualDelta > 0 ? "gain" : "cost");
            }
            return getEconomyData();
        };

        const gainEpicOrbs = (amount, reason) => {
            return changeEpicOrbs(toSafeInt(amount), reason, true);
        };

        const skinPlainText = value => {
            let text = Array.isArray(value) ? value.join("") : String(value ?? "");
            if (typeof get.plainText === "function") {
                try {
                    const plain = get.plainText(text);
                    if (typeof plain === "string") text = plain;
                } catch (error) {
                    // ignore
                }
            }
            return text.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').trim();
        };

        const normalizeSkinImagePath = path => {
            let value = typeof path === "string" ? path.trim() : "";
            if (!value) return "";
            if (value.startsWith("img:")) value = value.slice(4);
            if (value.startsWith("ext:")) value = "extension/" + value.slice(4);
            if (value.startsWith("db:")) value = value.slice(3);
            return value.replace(/\\/g, "/");
        };

        const normalizeSkinConfigMap = value => {
            if (!value || typeof value !== "object") return value;
            for (const character of Object.keys(value)) {
                const entry = value[character];
                if (!Array.isArray(entry) || typeof entry[1] !== "string") continue;
                const normalized = normalizeSkinImagePath(entry[1]);
                if (normalized && normalized !== entry[1]) value[character] = [entry[0], normalized];
            }
            return value;
        };
        const normalizeEquippedSkinConfig = () => normalizeSkinConfigMap(lib.config && lib.config.skin);

        const getSkinImageUrl = path => {
            const value = normalizeSkinImagePath(path);
            if (!value) return "";
            if (/^(https?:|data:|blob:)/i.test(value)) return value;
            return lib.assetURL + value;
        };

        const SKIN_RARITY_META = {
            common: { label: "普通", weight: 64, css: "common" },
            rare: { label: "稀有", weight: 25, css: "rare" },
            epic: { label: "史诗", weight: 8, css: "epic" },
            legend: { label: "传说", weight: 2, css: "legend" },
            transcendent: { label: "至臻", weight: 0.5, css: "transcendent" },
            unique: { label: "绝版", weight: 1, css: "unique" },
            restrictive: { label: "限定", weight: 1, css: "restrictive" },
        };
        const normalizeSkinRarity = level => {
            const text = String(level || "").trim();
            const key = text.toLowerCase();
            if (text.includes("至臻") || key === "zhizhen" || key === "transcendent") return "transcendent";
            if (text.includes("限定") || key === "xianding") return "restrictive";
            if (text.includes("绝版") || key === "jueban") return "unique";
            if (text.includes("传说") || key === "chuanshuo" || key === "dongtai" || text === "动态") return "legend";
            if (text.includes("史诗") || key === "shishi") return "epic";
            if (text.includes("稀有") || text.includes("精品") || key === "xiyou") return "rare";
            return "common";
        };
        const inferSkinLevel = (rawName, imagePath) => {
            // 图鉴可能在千幻皮肤包注册之前读取出战皮肤。
            if (rawName === "星海蝶烬" || rawName === "星夜言灵") return "至臻";
            const text = String(rawName || "") + " " + String(imagePath || "");
            const lower = text.toLowerCase();
            if (/xianding|限定/.test(lower)) return "限定";
            if (/jueban|绝版/.test(lower)) return "绝版";
            if (/chuanshuo|传说|dongtai|动态/.test(lower)) return "传说";
            if (/shishi|史诗|juexing|觉醒|lingzhuang|灵装/.test(lower)) return "史诗";
            if (/xiyou|稀有|精品/.test(lower)) return "稀有";
            return "普通";
        };
        const getSkinInfo = (character, rawSkinName, imagePath = "") => {
            const baseName = String(imagePath || "").split("/").pop().replace(/\.[^.]+$/, "");
            const candidates = Array.from(new Set([
                rawSkinName,
                baseName,
                baseName.replace(/__\d+$/, ""),
                String(rawSkinName || "").replace(/__\d+$/, ""),
            ].filter(Boolean)));
            const packs = Array.isArray(lib.qhlypkg) ? lib.qhlypkg : [];
            for (const pack of packs) {
                if (!pack || typeof pack !== "object") continue;
                if (typeof pack.filterCharacter === "function") {
                    try { if (!pack.filterCharacter(character)) continue; } catch (error) { continue; }
                }
                const skininfo = pack.skininfo && typeof pack.skininfo === "object" ? pack.skininfo : null;
                if (!skininfo) continue;
                for (const candidate of candidates) {
                    const info = skininfo[candidate];
                    if (info && typeof info === "object") return info;
                    const matched = Object.entries(skininfo).find(([key]) => key.startsWith(candidate + "__"))?.[1];
                    if (matched && typeof matched === "object") return matched;
                }
            }
            try {
                if (typeof game.qhly_getSkinInfo === "function") {
                    for (const candidate of candidates) {
                        const info = game.qhly_getSkinInfo(character, candidate, null);
                        if (info && typeof info === "object" && (info.level || info.translation)) return info;
                    }
                }
            } catch (error) { }
            return null;
        };
        const externalSkinCache = new Map();
        let externalSkinLoadPromise = null;
        let externalSkinReady = false;
        const scanExternalSkinDirectories = async externalPacks => {
            if (!game.promises || typeof game.promises.getFileList !== "function") return;
            for (const pack of externalPacks) {
                const root = pack && pack.skin && typeof pack.skin.standard === "string" ? pack.skin.standard : "";
                if (!root) continue;
                let folders = [];
                try {
                    const result = await game.promises.getFileList(root.replace(/\/+$/, ""));
                    folders = Array.isArray(result && result[0]) ? result[0] : [];
                } catch (error) { continue; }
                for (const folder of folders) {
                    const character = String(folder || "").replace(/\/+$/, "");
                    if (!character || !lib.character || !lib.character[character]) continue;
                    if (typeof pack.filterCharacter === "function") {
                        try { if (!pack.filterCharacter(character)) continue; } catch (error) { continue; }
                    }
                    let files = [];
                    try {
                        const result = await game.promises.getFileList(root.replace(/\/+$/, "") + "/" + character);
                        files = Array.isArray(result && result[1]) ? result[1] : [];
                    } catch (error) { continue; }
                    for (const filename of files) {
                        if (typeof filename !== "string" || !/\.(jpe?g|png|webp|gif)$/i.test(filename)) continue;
                        const file = root.replace(/\/+$/, "") + "/" + character + "/" + filename;
                        const info = getSkinInfo(character, filename, file);
                        const rawName = filename.replace(/\.[^.]+$/, "");
                        const skinName = skinPlainText(info && info.translation) || skinPlainText(rawName) || rawName;
                        const rarity = normalizeSkinRarity((info && info.level) || inferSkinLevel(filename, file));
                        const rarityMeta = SKIN_RARITY_META[rarity];
                        const key = character + "::" + skinName;
                        if (externalSkinCache.has(key)) continue;
                        externalSkinCache.set(key, {
                            key,
                            character,
                            characterName: skinPlainText(get.translation(character)) || character,
                            skinName,
                            rawSkinName: filename,
                            imagePath: file,
                            imageUrl: getSkinImageUrl(file),
                            src: normalizeSkinImagePath(file),
                            level: rarityMeta.label,
                            rarity,
                            weight: rarityMeta.weight,
                            external: true,
                        });
                    }
                }
            }
        };

        const ensureExternalSkins = () => {
            if (externalSkinReady || externalSkinLoadPromise) return;
            const packs = Array.isArray(lib.qhlypkg) ? lib.qhlypkg : [];
            const externalPacks = packs.filter(entry => {
                if (!entry || typeof entry.filterCharacter !== "function") return false;
                const path = String((entry.skin && entry.skin.standard) || "") + String(entry.prefix || "");
                return !path.includes("美元杀");
            });
            const knownPacks = [
                { prefix: "tgtt_", root: "extension/太古天庭/skin/image/" },
                { prefix: "bj", root: "extension/北极/skin/standard/" },
            ];
            for (const item of knownPacks) {
                if (externalPacks.some(pack => String(pack.skin && pack.skin.standard || "").includes(item.root))) continue;
                externalPacks.push({
                    skin: { standard: item.root },
                    filterCharacter: id => typeof id === "string" && id.startsWith(item.prefix),
                });
            }
            const directoryPromise = scanExternalSkinDirectories(externalPacks);
            if (typeof game.qhly_getSkinList !== "function") {
                externalSkinLoadPromise = directoryPromise.then(() => {
                    externalSkinReady = true;
                    externalSkinLoadPromise = null;
                    try { game.haituRefreshExternalSkins?.(); } catch (error) { }
                }).catch(() => {
                    externalSkinReady = true;
                    externalSkinLoadPromise = null;
                });
                return;
            }
            const characters = Object.keys(lib.character || {}).filter(id => {
                if (!id || /^haitu_/i.test(id)) return false;
                return externalPacks.some(entry => {
                    try { return entry.filterCharacter(id); } catch (error) { return false; }
                });
            });
            if (!characters.length) {
                externalSkinLoadPromise = directoryPromise.then(() => {
                    externalSkinReady = true;
                    externalSkinLoadPromise = null;
                    try { game.haituRefreshExternalSkins?.(); } catch (error) { }
                });
                return;
            }
            const loadCharacterSkins = character => new Promise(resolve => {
                try {
                    game.qhly_getSkinList(character, (ok, list) => {
                        if (ok !== false && Array.isArray(list)) {
                            const pack = externalPacks.find(entry => {
                                try { return entry.filterCharacter(character); } catch (error) { return false; }
                            });
                            const characterName = skinPlainText(get.translation(character)) || character;
                            for (const filename of list) {
                                if (typeof filename !== "string" || !/\.(jpe?g|png|webp|gif)$/i.test(filename)) continue;
                                let file = "";
                                try { file = game.qhly_getSkinFile ? game.qhly_getSkinFile(character, filename) : ""; } catch (error) { }
                                if (!file && pack && pack.skin && typeof pack.skin.standard === "string") {
                                    file = pack.skin.standard + character + "/" + filename;
                                }
                                if (!file) continue;
                                const info = getSkinInfo(character, filename, file);
                                const rawName = filename.replace(/\.[^.]+$/, "");
                                const skinName = skinPlainText(info && info.translation) || skinPlainText(rawName) || rawName;
                                const levelValue = (info && info.level) || (() => {
                                    try { return game.qhly_getSkinLevel ? game.qhly_getSkinLevel(character, filename, true, false) : ""; } catch (error) { return ""; }
                                })();
                                const rarity = normalizeSkinRarity(levelValue || inferSkinLevel(filename, file));
                                const rarityMeta = SKIN_RARITY_META[rarity];
                                const key = character + "::" + skinName;
                                if (externalSkinCache.has(key)) continue;
                                externalSkinCache.set(key, {
                                    key,
                                    character,
                                    characterName,
                                    skinName,
                                    rawSkinName: filename,
                                    imagePath: file,
                                    imageUrl: getSkinImageUrl(file),
                                    src: normalizeSkinImagePath(file),
                                    level: rarityMeta.label,
                                    rarity,
                                    weight: rarityMeta.weight,
                                    external: true,
                                });
                            }
                        }
                        resolve();
                    }, true, true);
                } catch (error) { resolve(); }
            });
            const queue = characters.slice();
            const workers = Array.from({ length: Math.min(lib.device ? 2 : 6, queue.length) }, async () => {
                while (queue.length) {
                    const character = queue.shift();
                    await loadCharacterSkins(character);
                }
            });
            externalSkinLoadPromise = Promise.all([Promise.all(workers), directoryPromise]).then(() => {
                externalSkinReady = true;
                externalSkinLoadPromise = null;
                try { game.haituRefreshExternalSkins?.(); } catch (error) { }
            }).catch(() => {
                externalSkinReady = true;
                externalSkinLoadPromise = null;
            });
        };
        // 同一帧内的筛选、计数和换肤共享目录。下一轮允许其他扩展刷新元数据。
        let skinSnapshot;
        const getSkinCatalog = () => {
            ensureExternalSkins();
            if (skinSnapshot) return skinSnapshot.slice();
            try { applyExtraSkins(); } catch (error) { }
            const catalog = [];
            const seen = new Set();
            const substitutes = lib.characterSubstitute && typeof lib.characterSubstitute === "object" ? lib.characterSubstitute : {};
            for (const character of Object.keys(substitutes)) {
                const entries = substitutes[character];
                if (!Array.isArray(entries)) continue;
                let characterName = skinPlainText(get.translation(character)) || skinPlainText(character);
                if (/^haitu_/i.test(characterName)) characterName = characterName.replace(/^haitu_/i, "");
                for (const entry of entries) {
                    if (!Array.isArray(entry)) continue;
                    const rawSkinName = entry[0];
                    const skinName = skinPlainText((lib.translate && lib.translate[rawSkinName]) || get.translation(rawSkinName) || rawSkinName);
                    const extraConfigured = (() => {
                        const list = economyData.extraSkins && economyData.extraSkins[character];
                        return Array.isArray(list) && list.some(item => item && (item.registeredName === rawSkinName || item.registeredName === skinName));
                    })();
                    if (!skinName || (skinName === "原画" && !extraConfigured)) continue;
                    if (/^[a-z0-9_]+$/i.test(skinName)) continue;
                    if (skinName === character || skinName === characterName) continue;
                    const paths = Array.isArray(entry[1]) ? entry[1] : [entry[1]];
                    const imagePath = paths.find(path => typeof path === "string" && /\.(jpe?g|png|webp|gif)$/i.test(path));
                    if (!imagePath) continue;
                    const key = character + "::" + skinName;
                    if (seen.has(key)) continue;
                    seen.add(key);
                    const skinInfo = getSkinInfo(character, rawSkinName, imagePath);
                    const rarity = normalizeSkinRarity((skinInfo && skinInfo.level) || inferSkinLevel(rawSkinName, imagePath));
                    const rarityMeta = SKIN_RARITY_META[rarity];
                    catalog.push({
                        key,
                        character,
                        characterName,
                        skinName,
                        rawSkinName,
                        imagePath,
                        imageUrl: getSkinImageUrl(imagePath),
                        src: normalizeSkinImagePath(imagePath),
                        level: rarityMeta.label,
                        rarity,
                        weight: rarityMeta.weight,
                    });
                }
            }
            for (const item of externalSkinCache.values()) {
                if (seen.has(item.key)) continue;
                seen.add(item.key);
                catalog.push(item);
            }
            catalog.sort((left, right) => {
                const characterDiff = left.characterName.localeCompare(right.characterName, "zh-Hans-CN");
                if (characterDiff) return characterDiff;
                return left.skinName.localeCompare(right.skinName, "zh-Hans-CN");
            });
            skinSnapshot = catalog;
            Promise.resolve().then(() => { skinSnapshot = null; });
            return catalog.slice();
        };

        const getSkinUnlockKeys = () => Array.isArray(economyData.skinUnlocks) ? economyData.skinUnlocks.slice() : [];
        let unlockSource, unlockIndex;
        const isSkinUnlocked = key => {
            const keys = economyData.skinUnlocks;
            if (unlockSource !== keys || !unlockIndex || unlockIndex.size !== (keys?.length || 0)) {
                unlockSource = keys;
                unlockIndex = new Set(keys || []);
            }
            if (unlockIndex.has(key)) return true;
            const parts = String(key || "").split("::");
            if (parts.length === 2) {
                const extra = economyData.extraSkins && economyData.extraSkins[parts[0]];
                if (Array.isArray(extra) && extra.some(item => item && item.registeredName === parts[1])) return true;
            }
            return false;
        };
        const addSkinUnlock = key => {
            if (!Array.isArray(economyData.skinUnlocks)) economyData.skinUnlocks = [];
            if (!economyData.skinUnlocks.includes(key)) economyData.skinUnlocks.push(key);
        };

        const canShowSkinToast = () => typeof document !== "undefined" && document.body && typeof document.createElement === "function";

        const showXingheshaToast = (amount, reason, type) => {
            const toast = createEconomyToast(type);
            toast.classList.add("haitu-orb-toast");
            const description = document.createElement("span");
            const action = amount > 0 ? "获得" : "扣除";
            description.textContent = (reason ? reason + "：" : "") + action + " 星河纱 ×" + Math.abs(amount);
            const icon = document.createElement("img");
            icon.className = "haitu-orb-toast-icon";
            icon.src = lib.assetURL + "extension/美元杀/image/currency/xinghesha.png";
            icon.alt = "星河纱";
            toast.append(description, icon);
        };

        const showXingheshaGainToast = (amount, reason) => showXingheshaToast(amount, reason, "gain");

        const changeXinghesha = (amount, reason, shouldShowToast = true) => {
            const number = Number(amount);
            if (!Number.isFinite(number)) return getEconomyData();
            const requestedDelta = Math.trunc(number);
            if (!requestedDelta) return getEconomyData();
            const previous = toSafeInt(economyData.xinghesha);
            economyData.xinghesha = Math.max(0, previous + requestedDelta);
            const actualDelta = economyData.xinghesha - previous;
            if (!actualDelta) return getEconomyData();
            persistRoleDataFile(roleDataMap);
            if (shouldShowToast && typeof document !== "undefined" && document.body && typeof document.createElement === "function") {
                showXingheshaToast(actualDelta, reason, actualDelta > 0 ? "gain" : "cost");
            }
            return getEconomyData();
        };

        const gainXinghesha = (amount, reason) => changeXinghesha(toSafeInt(amount), reason, true);

        const showHuanyanfenToast = (amount, reason, type) => {
            if (!canShowSkinToast()) return;
            const toast = createEconomyToast(type);
            toast.classList.add("haitu-orb-toast");
            const description = document.createElement("span");
            const action = amount > 0 ? "获得" : "消耗";
            description.textContent = (reason ? reason + "：" : "") + action + " 幻岩粉 ×" + Math.abs(amount);
            const icon = document.createElement("img");
            icon.className = "haitu-orb-toast-icon";
            icon.src = lib.assetURL + "extension/美元杀/image/currency/huanyanfen.png";
            icon.alt = "幻岩粉";
            toast.append(description, icon);
        };

        const changeHuanyanfen = (amount, reason, shouldShowToast = true) => {
            const number = Number(amount);
            if (!Number.isFinite(number)) return getEconomyData();
            const requestedDelta = Math.trunc(number);
            if (!requestedDelta) return getEconomyData();
            const previous = toSafeInt(economyData.huanyanfen);
            economyData.huanyanfen = Math.max(0, previous + requestedDelta);
            const actualDelta = economyData.huanyanfen - previous;
            if (!actualDelta) return getEconomyData();
            persistRoleDataFile(roleDataMap);
            if (shouldShowToast) showHuanyanfenToast(actualDelta, reason, actualDelta > 0 ? "gain" : "cost");
            return getEconomyData();
        };

        const gainHuanyanfen = (amount, reason) => changeHuanyanfen(toSafeInt(amount), reason, true);
        game.haituChangeHuanyanfen = lib.haituChangeHuanyanfen = changeHuanyanfen;
        game.haituGainHuanyanfen = lib.haituGainHuanyanfen = gainHuanyanfen;

        const MER_CAMP_COSTS = { common: 50, rare: 100, epic: 200, legend: 300 };
        const MER_CAMP_ORDER = ["common", "rare", "epic", "legend"];
        const MER_CAMP_REFRESH_MS = 12 * 60 * 60 * 1000;

        const showPrestigeToast = (amount, reason, type) => {
            const toast = createEconomyToast(type);
            toast.classList.add("haitu-orb-toast");
            const description = document.createElement("span");
            const action = amount > 0 ? "获得" : "扣除";
            description.textContent = (reason ? reason + "：" : "") + action + " 威望 ×" + Math.abs(amount);
            const icon = document.createElement("img");
            icon.className = "haitu-orb-toast-icon";
            icon.src = lib.assetURL + "extension/美元杀/image/gold_rose.png";
            icon.alt = "威望";
            toast.append(description, icon);
        };

        const changePrestige = (amount, reason, shouldShowToast = true) => {
            const number = Number(amount);
            if (!Number.isFinite(number)) return getEconomyData();
            const requestedDelta = Math.trunc(number);
            if (!requestedDelta) return getEconomyData();
            const previous = toSafeInt(economyData.prestige);
            economyData.prestige = Math.max(0, previous + requestedDelta);
            const actualDelta = economyData.prestige - previous;
            if (!actualDelta) return getEconomyData();
            persistRoleDataFile(roleDataMap);
            if (shouldShowToast && typeof document !== "undefined" && document.body && typeof document.createElement === "function") {
                showPrestigeToast(actualDelta, reason, actualDelta > 0 ? "gain" : "cost");
            }
            return getEconomyData();
        };

        const isMercenaryCharacterValid = (name, rarity) => {
            if (!name || typeof name !== "string" || !lib.character || !lib.character[name] || isForbiddenPoolCharacter(name)) return false;
            let info;
            try {
                info = get.character(name);
            } catch (error) {
                return false;
            }
            if (!info || info.isNull) return false;
            const actual = getRarity(name);
            return rarity === "common" ? actual === "common" || actual === "junk" : actual === rarity;
        };

        const getMercenaryCandidates = rarity => {
            return getAvailable(rarity).filter(name => isMercenaryCharacterValid(name, rarity));
        };

        const getMercenaryFallbackPool = rarity => {
            let pool = getMercenaryCandidates(rarity);
            if (pool.length) return pool;
            pool = getAllCharacters().filter(name => {
                const actual = getRarity(name);
                return rarity === "common" ? actual === "common" || actual === "junk" : actual === rarity;
            });
            return pool.length ? pool : getAllCharacters();
        };

        const shuffleMercenaryCandidates = list => {
            const copy = list.slice();
            for (let i = copy.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
            }
            return copy;
        };

        const generateMercenarySlots = () => {
            const slots = [];
            for (const rarity of MER_CAMP_ORDER) {
                const pool = shuffleMercenaryCandidates(getMercenaryFallbackPool(rarity));
                for (let index = 0; index < 5; index++) {
                    slots.push({ rarity, character: pool.length ? pool[index % pool.length] : "", purchased: false });
                }
            }
            return slots;
        };

        const ensureMercenaryCamp = (force = false) => {
            const now = Date.now();
            let camp = economyData.mercenaryCamp;
            const due = !camp || !camp.refreshedAt || now - Number(camp.refreshedAt) >= MER_CAMP_REFRESH_MS;
            if (force || due || !Array.isArray(camp.slots) || camp.slots.length !== 20) {
                camp = { refreshedAt: now, slots: generateMercenarySlots() };
                economyData.mercenaryCamp = camp;
                persistRoleDataFile(roleDataMap);
                return camp;
            }
            let changed = false;
            const used = new Set(camp.slots.map(slot => slot.character).filter(Boolean));
            for (const slot of camp.slots) {
                if (isMercenaryCharacterValid(slot.character, slot.rarity)) continue;
                const pool = shuffleMercenaryCandidates(getMercenaryFallbackPool(slot.rarity));
                const replacement = pool.find(name => !used.has(name)) || pool[0] || "";
                slot.character = replacement;
                slot.purchased = false;
                if (replacement) used.add(replacement);
                changed = true;
            }
            if (changed) persistRoleDataFile(roleDataMap);
            return camp;
        };

        const getMercenaryCamp = () => {
            const camp = ensureMercenaryCamp(false);
            return {
                refreshedAt: camp.refreshedAt,
                refreshAt: Number(camp.refreshedAt) + MER_CAMP_REFRESH_MS,
                slots: camp.slots.map((slot, index) => ({ ...slot, index })),
                costs: { ...MER_CAMP_COSTS },
            };
        };

        const buyMercenarySlot = (rarity, index) => {
            const camp = ensureMercenaryCamp(false);
            const matching = camp.slots.filter((slot, globalIndex) => slot.rarity === rarity);
            const slot = matching[index];
            if (!slot) return { success: false, reason: "invalid_slot" };
            if (slot.purchased) return { success: false, reason: "already_purchased" };
            if (!isMercenaryCharacterValid(slot.character, rarity)) {
                ensureMercenaryCamp(false);
                return { success: false, reason: "invalid_character" };
            }
            const cost = MER_CAMP_COSTS[rarity] || 0;
            if (toSafeInt(economyData.prestige) < cost) {
                return { success: false, reason: "insufficient_prestige", cost };
            }
            economyData.prestige = toSafeInt(economyData.prestige) - cost;
            slot.purchased = true;
            persistRoleDataFile(roleDataMap);
            const reward = grantCharacterDrawReward(slot.character);
            if (!reward || !reward.success) {
                economyData.prestige += cost;
                slot.purchased = false;
                persistRoleDataFile(roleDataMap);
                return { success: false, reason: reward && reward.reason || "grant_failed", cost };
            }
            return { success: true, slot: { ...slot }, cost, reward };
        };

        const isSkinRealMode = () => {
            try {
                if (typeof game.getExtensionConfig === "function") {
                    const result = game.getExtensionConfig("美元杀", "haitu_hideUnownedCharacter");
                    if (result !== undefined) return result === true;
                }
            } catch (error) {
                // ignore
            }
            return lib.config && lib.config.extension_美元杀_haitu_hideUnownedCharacter === true;
        };

        const buyRandomSkinPack = () => {
            const cost = 30;
            if (toSafeInt(economyData.xinghesha) < cost) {
                return { success: false, reason: "insufficient_xinghesha", cost };
            }
            const catalog = getSkinCatalog();
            const locked = catalog.filter(item => !isSkinUnlocked(item.key));
            if (!locked.length) {
                return { success: false, reason: "all_unlocked", cost };
            }
            const totalWeight = locked.reduce((sum, entry) => sum + (Number(entry.weight) || 1), 0);
            let roll = Math.random() * totalWeight;
            let item = locked[locked.length - 1];
            for (const entry of locked) {
                roll -= Number(entry.weight) || 1;
                if (roll <= 0) { item = entry; break; }
            }
            economyData.xinghesha = Math.max(0, toSafeInt(economyData.xinghesha) - cost);
            addSkinUnlock(item.key);
            persistRoleDataFile(roleDataMap);
            if (canShowSkinToast()) {
                showXingheshaToast(-cost, "随机皮肤包", "cost");
                showToast("随机皮肤解锁：" + item.skinName, item.imageUrl, null, "gain");
            }
            return { success: true, item, cost };
        };

        const buySelectedSkinPack = key => {
            const cost = 200;
            if (toSafeInt(economyData.xinghesha) < cost) {
                return { success: false, reason: "insufficient_xinghesha", cost };
            }
            const item = getSkinCatalog().find(entry => entry.key === key);
            if (!item) {
                return { success: false, reason: "invalid_skin", cost };
            }
            const duplicate = isSkinUnlocked(key);
            economyData.xinghesha = Math.max(0, toSafeInt(economyData.xinghesha) - cost);
            if (!duplicate) addSkinUnlock(key);
            persistRoleDataFile(roleDataMap);
            if (canShowSkinToast()) showXingheshaToast(-cost, "自选皮肤包", "cost");
            if (duplicate) {
                changeMoney(200, "重复皮肤返还", false);
                if (canShowSkinToast()) showToast("重复皮肤，返还 200 美元", "", null, "gain");
            } else if (canShowSkinToast()) {
                showToast("解锁皮肤：" + item.skinName, item.imageUrl, null, "gain");
            }
            return { success: true, item, cost, duplicate, refund: duplicate ? 200 : 0 };
        };

        const EXTRA_SKIN_COSTS = {
            common: 30,
            rare: 60,
            epic: 60,
            legend: 90,
            unique: 120,
            restrictive: 120,
            transcendent: null,
        };
        const getExtraSkinCost = item => {
            if (!item) return null;
            if (item.original) return 30;
            if (item.rarity === "transcendent" || item.level === "至臻") return null;
            if (Object.prototype.hasOwnProperty.call(EXTRA_SKIN_COSTS, item.rarity)) return EXTRA_SKIN_COSTS[item.rarity];
            return 30;
        };
        const getMainSkinPack = () => {
            const packs = Array.isArray(lib.qhlypkg) ? lib.qhlypkg : [];
            return packs.find(pack => pack && pack.skininfo && typeof pack.filterCharacter === "function" && (() => {
                try { return pack.filterCharacter("haitu_kafuka"); } catch (error) { return false; }
            })()) || packs.find(pack => pack && pack.skininfo && String((pack.skin && pack.skin.standard) || "").includes("美元杀"));
        };
        const toSubstituteImagePath = path => {
            if (typeof path !== "string" || !path) return "";
            if (/^(img:|ext:|db:|character:|image:)/.test(path)) return path;
            return "img:" + path;
        };
        const ensureExtraSkinRegistered = (mainId, config) => {
            if (!mainId || !config || !config.registeredName || !config.imagePath) return false;
            if (!lib.characterSubstitute || typeof lib.characterSubstitute !== "object") lib.characterSubstitute = {};
            if (!Array.isArray(lib.characterSubstitute[mainId])) lib.characterSubstitute[mainId] = [];
            const list = lib.characterSubstitute[mainId];
            const existingEntry = list.find(entry => Array.isArray(entry) && entry[0] === config.registeredName);
            if (existingEntry) existingEntry[1] = [toSubstituteImagePath(config.imagePath)];
            if (config.original && config.registeredName === "原画") {
                const sourceName = skinPlainText(get.translation(config.sourceCharacter)) || config.sourceCharacter || "来源";
                let newName = "原画·" + sourceName;
                let suffix = 2;
                const used = new Set(list.map(entry => Array.isArray(entry) ? entry[0] : ""));
                while (used.has(newName)) newName = "原画·" + sourceName + suffix++;
                const oldEntry = list.find(entry => Array.isArray(entry) && entry[0] === "原画");
                if (oldEntry) { oldEntry[0] = newName; oldEntry[1] = [toSubstituteImagePath(config.imagePath)]; }
                else list.push([newName, [config.imagePath]]);
                config.registeredName = newName;
                const originalImage = getCharacterOriginalImage(mainId);
                if (!config.mainOriginalImage) config.mainOriginalImage = originalImage;
                if (originalImage && !list.some(entry => Array.isArray(entry) && ["原画", "原皮", "经典形象"].includes(entry[0]))) {
                    list.unshift(["原画", [toSubstituteImagePath(originalImage)]]);
                }
            }
            if (!list.some(entry => Array.isArray(entry) && entry[0] === config.registeredName)) {
                list.push([config.registeredName, [toSubstituteImagePath(config.imagePath)]]);
            }
            const pack = getMainSkinPack();
            if (pack) {
                if (!pack.skininfo || typeof pack.skininfo !== "object") pack.skininfo = {};
                pack.skininfo[config.registeredName] = {
                    level: config.level || "普通",
                    translation: config.registeredName,
                    info: config.original ? "变身屋配置的原画皮肤" : "变身屋配置的额外皮肤",
                    order: 90,
                    skill: {},
                };
            }
            if (!lib.translate) lib.translate = {};
            if (!lib.translate[config.registeredName]) lib.translate[config.registeredName] = config.registeredName;
            return true;
        };
        const syncConfiguredSkinsFromQhly = () => {
            const qhlyMap = lib.config && lib.config.qhly_config;
            if (!qhlyMap || typeof qhlyMap !== "object") return;
            const extra = economyData.extraSkins && typeof economyData.extraSkins === "object" ? economyData.extraSkins : {};
            if (!Object.keys(extra).length) return;
            let changed = false;
            for (const [id, list] of Object.entries(extra)) {
                if (!Array.isArray(list)) continue;
                const entry = qhlyMap[id];
                if (!Array.isArray(entry) || typeof entry[1] !== "string") continue;
                const qhlyPath = normalizeSkinImagePath(entry[1]);
                if (!qhlyPath) continue;
                const configured = list.some(item => item && normalizeSkinImagePath(item.imagePath) === qhlyPath);
                if (!configured) continue;
                if (!lib.config.skin || typeof lib.config.skin !== "object") lib.config.skin = {};
                const current = lib.config.skin[id];
                if (Array.isArray(current) && normalizeSkinImagePath(current[1]) === qhlyPath) continue;
                lib.config.skin[id] = [entry[0], qhlyPath];
                changed = true;
            }
            return changed;
        };

        const applyConfiguredCustomSkinsOnce = () => {
            if (!lib.config || lib.config["extension_美元杀_customSkinAutoApplied"]) return;
            const extra = economyData.extraSkins && typeof economyData.extraSkins === "object" ? economyData.extraSkins : {};
            let changed = false;
            for (const [id, list] of Object.entries(extra)) {
                if (!Array.isArray(list) || !list.length) continue;
                const config = list[list.length - 1];
                if (!config || !config.imagePath) continue;
                const path = normalizeSkinImagePath(config.imagePath);
                if (!path) continue;
                if (!lib.config.skin || typeof lib.config.skin !== "object") lib.config.skin = {};
                const current = lib.config.skin[id];
                if (Array.isArray(current) && normalizeSkinImagePath(current[1]) === path) continue;
                lib.config.skin[id] = [config.registeredName || config.sourceSkinName || "原画", path];
                changed = true;
            }
            lib.config["extension_美元杀_customSkinAutoApplied"] = true;
            setTimeout(() => {
                try { game.saveConfig("extension_美元杀_customSkinAutoApplied", true); } catch (error) {}
                if (changed) {
                    try { game.saveConfig("skin", lib.config.skin); } catch (error) {}
                }
            }, 0);
        };

        const repairDynamicEquippedSkinPaths = () => {
            const skin = lib.config && lib.config.skin;
            if (!skin || typeof skin !== "object") return;
            for (const [id, value] of Object.entries(skin)) {
                if (!Array.isArray(value) || typeof value[1] !== "string") continue;
                if (!/\/(?:kafka|firefly)-dynamic\//.test(value[1])) continue;
                const original = getCharacterOriginalImage(id);
                const path = normalizeSkinImagePath(original);
                if (!path || !/^extension\/美元杀\/image\/character\//.test(path)) continue;
                skin[id] = [value[0], path];
            }
        };

        const applyExtraSkins = () => {
            normalizeEquippedSkinConfig();
            syncConfiguredSkinsFromQhly();
            applyConfiguredCustomSkinsOnce();
            repairDynamicEquippedSkinPaths();
            const extra = economyData.extraSkins && typeof economyData.extraSkins === "object" ? economyData.extraSkins : {};
            for (const [mainId, list] of Object.entries(extra)) {
                if (!Array.isArray(list)) continue;
                for (const config of list) ensureExtraSkinRegistered(mainId, config);
            }
        };
        const getExtraSkins = mainId => {
            const extra = economyData.extraSkins && typeof economyData.extraSkins === "object" ? economyData.extraSkins : {};
            return Array.isArray(extra[mainId]) ? extra[mainId].map(item => ({ ...item })) : [];
        };
        const getCharacterOriginalImage = id => {
            const info = lib.character && lib.character[id];
            if (!info) return "";
            if (typeof info.img === "string" && info.img) return info.img;
            if (Array.isArray(info[4])) {
                const image = info[4].find(value => typeof value === "string" && /\.(jpe?g|png|webp|gif)$/i.test(value));
                if (image) return image;
            }
            // 标准武将通常没有单独的 img 字段，默认原画位于 image/character/<id>.jpg。
            if (typeof id === "string" && id && lib.characterPack) {
                for (const pack of Object.values(lib.characterPack)) {
                    if (pack && typeof pack === "object" && Object.prototype.hasOwnProperty.call(pack, id)) {
                        return "image/character/" + id + ".jpg";
                    }
                }
            }
            return typeof id === "string" && id ? ("image/character/" + id + ".jpg") : "";
        };
        const getOriginalSkinItem = sourceId => {
            const list = lib.characterSubstitute && lib.characterSubstitute[sourceId];
            let entry = Array.isArray(list) ? list.find(item => Array.isArray(item) && ["原画", "原皮", "经典形象"].includes(item[0])) : null;
            let imagePath = entry ? (Array.isArray(entry[1]) ? entry[1][0] : entry[1]) : "";
            if (!imagePath) imagePath = getCharacterOriginalImage(sourceId);
            if (typeof imagePath !== "string" || !imagePath) return null;
            return {
                key: sourceId + "::" + (entry ? entry[0] : "原画"),
                character: sourceId,
                characterName: skinPlainText(get.translation(sourceId)) || sourceId,
                skinName: entry ? entry[0] : "原画",
                rawSkinName: entry ? entry[0] : "原画",
                imagePath,
                imageUrl: getSkinImageUrl(imagePath),
                level: "原画",
                rarity: "common",
                weight: 1,
                original: true,
            };
        };
        const addExtraSkin = (mainId, sourceItem) => {
            if (!mainId || !sourceItem || !sourceItem.character) return { success: false, reason: "invalid" };
            if (mainId === sourceItem.character) return { success: false, reason: "same_character" };
            const cost = getExtraSkinCost(sourceItem);
            if (cost === null) return { success: false, reason: "not_allowed" };
            const sourceName = skinPlainText(get.translation(sourceItem.character)) || sourceItem.character;
            const existing = Array.isArray(economyData.extraSkins[mainId]) ? economyData.extraSkins[mainId] : [];
            if (existing.some(item => item && item.sourceCharacter === sourceItem.character && item.sourceSkinName === sourceItem.skinName)) {
                return { success: false, reason: "duplicate" };
            }
            if (toSafeInt(economyData.huanyanfen) < cost) return { success: false, reason: "insufficient", cost };
            let registeredName = sourceItem.original ? (sourceItem.skinName + "·" + sourceName) : sourceItem.skinName;
            const used = new Set((lib.characterSubstitute[mainId] || []).map(entry => Array.isArray(entry) ? entry[0] : ""));
            if (used.has(registeredName)) registeredName = sourceItem.skinName + "·" + sourceName;
            let suffix = 2;
            while (used.has(registeredName)) registeredName = sourceItem.skinName + "·" + sourceName + suffix++;
            const config = {
                sourceCharacter: sourceItem.character,
                sourceSkinName: sourceItem.skinName,
                registeredName,
                imagePath: sourceItem.imagePath,
                level: sourceItem.original ? "原画" : (sourceItem.level || "普通"),
                rarity: sourceItem.original ? "common" : (sourceItem.rarity || "common"),
                original: !!sourceItem.original,
                mainOriginalImage: getCharacterOriginalImage(mainId),
            };
            changeHuanyanfen(-cost, "变身屋·配置皮肤", true);
            if (!economyData.extraSkins || typeof economyData.extraSkins !== "object") economyData.extraSkins = {};
            if (!Array.isArray(economyData.extraSkins[mainId])) economyData.extraSkins[mainId] = [];
            economyData.extraSkins[mainId].push(config);
            ensureExtraSkinRegistered(mainId, config);
            try {
                if (!lib.config.skin || typeof lib.config.skin !== "object") lib.config.skin = {};
                const imagePath = normalizeSkinImagePath(config.imagePath);
                if (imagePath) {
                    lib.config.skin[mainId] = [config.registeredName || config.sourceSkinName || "原画", imagePath];
                    try { game.saveConfig("skin", lib.config.skin); } catch (error) {}
                }
            } catch (error) {}
            persistRoleDataFile(roleDataMap);
            return { success: true, cost, config };
        };
        game.haituApplyExtraSkins = lib.haituApplyExtraSkins = applyExtraSkins;

        let lastAllowedSkinConfig = null;
        const cloneSkinConfig = config => {
            const copy = {};
            for (const key of Object.keys(config || {})) {
                const value = config[key];
                copy[key] = Array.isArray(value) ? value.slice() : value;
            }
            return copy;
        };

        const matchSkinConfigItem = (character, value, catalog) => {
            if (!Array.isArray(value)) return null;
            const file = skinPlainText(value[0]);
            const src = normalizeSkinImagePath(value[1]);
            const candidates = catalog.filter(item => item.character === character);
            if (!candidates.length) return null;
            const srcName = src.split("/").pop();
            const byPath = candidates.find(item => {
                if (!src) return false;
                const itemName = item.src.split("/").pop();
                return item.src === src || (srcName && itemName === srcName) || (src && item.src.endsWith("/" + srcName));
            });
            if (byPath) return byPath;
            const stem = file.replace(/\.[^.]+$/, "").replace(/__\d+$/, "").trim();
            return candidates.find(item => {
                return stem === item.skinName || file === item.skinName || file.startsWith(item.skinName);
            }) || null;
        };

        const guardSkinSwitch = nextConfig => {
            if (!isSkinRealMode()) return { allowed: true };
            const catalog = getSkinCatalog();
            const bases = new Set(catalog.map(item => item.character));
            const previous = lastAllowedSkinConfig || {};
            for (const character of Object.keys(nextConfig || {})) {
                if (!bases.has(character)) continue;
                const value = nextConfig[character];
                if (JSON.stringify(previous[character] || null) === JSON.stringify(value || null)) continue;
                if (!value) continue;
                const item = matchSkinConfigItem(character, value, catalog);
                if (!item || !isSkinUnlocked(item.key)) {
                    return { allowed: false, character, item, skinName: item ? item.skinName : "未知皮肤" };
                }
            }
            return { allowed: true };
        };

        const validateEquippedSkinImages = () => {
            const skinConfig = lib.config && lib.config.skin;
            if (!skinConfig || typeof skinConfig !== "object") return;
            for (const [character, value] of Object.entries(skinConfig)) {
                if (!Array.isArray(value) || typeof value[1] !== "string") continue;
                const raw = value[1].trim();
                if (!raw || /^(db:|character:)/i.test(raw)) continue;
                const path = normalizeSkinImagePath(raw);
                if (!path) continue;
                const url = /^(https?:|data:|blob:)/i.test(path) ? path : (lib.assetURL || "") + path;
                const probe = new Image();
                probe.onerror = () => {
                    const current = lib.config && lib.config.skin && lib.config.skin[character];
                    if (!Array.isArray(current) || normalizeSkinImagePath(current[1]) !== path) return;
                    delete lib.config.skin[character];
                    try { game.saveConfig("skin", lib.config.skin); } catch (error) {}
                    try {
                        for (const player of (game.players || []).concat(game.dead || [])) {
                            if (!player) continue;
                            for (const key of ["name1", "name2"]) {
                                if (player[key] !== character) continue;
                                const avatar = key === "name1" ? player.node && player.node.avatar : player.node && player.node.avatar2;
                                try { avatar && avatar.setBackground(character, "character"); } catch (error) {}
                            }
                        }
                    } catch (error) {}
                };
                probe.src = url;
            }
        };

        const installSkinSwitchGuard = () => {
            normalizeEquippedSkinConfig();
            if (game.haituSkinGuardInstalled) return;
            game.haituSkinGuardInstalled = true;
            if (typeof game.saveConfig === "function") {
                lastAllowedSkinConfig = cloneSkinConfig(lib.config.skin);
                // 真实模式只在保存皮肤时校验；初始数据尚未加载时不要清理自定义皮肤。
                const originalSaveConfig = game.saveConfig;
                game.saveConfig = function (key, value, ...args) {
                    if (key === "skin" && value && typeof value === "object") {
                        normalizeSkinConfigMap(value);
                        const result = guardSkinSwitch(value);
                        if (!result.allowed) {
                            if (lib.config.skin && typeof lib.config.skin === "object") {
                                for (const name of Object.keys(lib.config.skin)) delete lib.config.skin[name];
                                Object.assign(lib.config.skin, cloneSkinConfig(lastAllowedSkinConfig));
                            }
                            if (canShowSkinToast()) showToast("真实模式：皮肤「" + result.skinName + "」未解锁，切换已取消", "", null, "cost");
                            return false;
                        }
                        lastAllowedSkinConfig = cloneSkinConfig(value);
                    }
                    return originalSaveConfig.apply(this, [key, value, ...args]);
                };
            }
            const playerProto = lib.element && lib.element.player;
            if (playerProto && typeof playerProto.changeSkin === "function" && !playerProto.haituSkinChangeGuardInstalled) {
                playerProto.haituSkinChangeGuardInstalled = true;
                const originalChangeSkin = playerProto.changeSkin;
                const normalizeSkinName = value => skinPlainText(value).replace(/__\d+$/, "").replace(/[()（）\s_]/g, "").replace(/动态/g, "").replace(/动/g, "");
                playerProto.changeSkin = function (map, character, ...args) {
                    try {
                        if (isSkinRealMode() && character && String(character).trim() !== "原画") {
                            const catalog = getSkinCatalog();
                            const bases = [];
                            if (map && typeof map.characterName === "string") bases.push(map.characterName);
                            for (const key of ["name1", "name", "name2"]) {
                                if (this[key] && !bases.includes(this[key])) bases.push(this[key]);
                            }
                            const targetName = normalizeSkinName(character);
                            const target = catalog.find(item => bases.includes(item.character) && (item.skinName === character || normalizeSkinName(item.skinName) === targetName));
                            if (target && !isSkinUnlocked(target.key)) {
                                if (canShowSkinToast()) showToast("真实模式：皮肤「" + target.skinName + "」未解锁，切换已取消", "", null, "cost");
                                return false;
                            }
                        }
                    } catch (error) {
                        // 统计/保护失败时不影响正常换肤
                    }
                    const result = originalChangeSkin.apply(this, [map, character, ...args]);
                    try { game.haituKafkaSkin?.refresh?.(); game.haituFireflySkin?.refresh?.(); } catch (error) { }
                    return result;
                };
            }
            lib.haituGuardSkinSwitch = guardSkinSwitch;
        };

        const getSelectBoxCandidates = rarityKey => {
            const key = rarityKey === "common" ? "junk" : rarityKey;
            if (!selectBoxMeta[key]) {
                return [];
            }
            return getAllCharacters().filter(name => {
                if (typeof name !== "string" || !name) {
                    return false;
                }
                let rarity = "common";
                try {
                    if (get.character(name).isNull) {
                        return false;
                    }
                    rarity = getRarity(name);
                } catch (error) {
                    return false;
                }
                if (key === "junk") {
                    return rarity === "junk" || rarity === "common";
                }
                return rarity === key;
            });
        };

        const getSelectBoxInventory = () => {
            return { ...economyData.selectBoxes };
        };

        const buySelectBox = (rarityKey, amount = 1) => {
            const key = rarityKey === "common" ? "junk" : rarityKey;
            const meta = selectBoxMeta[key];
            const count = Math.max(1, toSafeInt(amount));
            if (!meta) {
                return { success: false, reason: "invalid_rarity", inventory: getSelectBoxInventory(), economy: getEconomyData() };
            }
            const cost = meta.cost * count;
            if (economyData.shishibz < cost) {
                return { success: false, reason: "insufficient_orbs", need: cost, economy: getEconomyData(), inventory: getSelectBoxInventory() };
            }
            changeEpicOrbs(-cost, "购买宝箱", true);
            economyData.selectBoxes[key] += count;
            persistRoleDataFile(roleDataMap);
            return {
                success: true,
                rarity: key,
                cost,
                count,
                inventory: getSelectBoxInventory(),
                economy: getEconomyData(),
            };
        };

        const openSelectBox = (rarityKey, characterName) => {
            const key = rarityKey === "common" ? "junk" : rarityKey;
            const meta = selectBoxMeta[key];
            const name = typeof characterName === "string" ? characterName : "";
            if (!meta || !name) {
                return { success: false, reason: "invalid_request", inventory: getSelectBoxInventory(), economy: getEconomyData() };
            }
            if (!economyData.selectBoxes[key]) {
                return { success: false, reason: "no_box", rarity: key, inventory: getSelectBoxInventory(), economy: getEconomyData() };
            }
            const candidates = getSelectBoxCandidates(key);
            if (!candidates.includes(name)) {
                return { success: false, reason: "invalid_character", rarity: key, inventory: getSelectBoxInventory(), economy: getEconomyData() };
            }
            const wasOwned = getSaved().includes(name);
            if (wasOwned) {
                addFragment(name, 1);
            } else {
                unlockCharacter(name);
            }
            economyData.selectBoxes[key] = Math.max(0, economyData.selectBoxes[key] - 1);
            persistRoleDataFile(roleDataMap);
            return {
                success: true,
                rarity: key,
                character: name,
                duplicate: wasOwned,
                fragmentGain: wasOwned ? 1 : 0,
                inventory: getSelectBoxInventory(),
                economy: getEconomyData(),
            };
        };

        const grantSelectBoxReward = (rarityKey, amount = 1, reason = "") => {
            const key = rarityKey === "common" ? "junk" : rarityKey;
            const meta = selectBoxMeta[key];
            const count = Math.max(1, toSafeInt(amount));
            if (!meta) {
                return { success: false, reason: "invalid_rarity", inventory: getSelectBoxInventory(), economy: getEconomyData() };
            }
            economyData.selectBoxes[key] = Math.max(0, toSafeInt(economyData.selectBoxes[key])) + count;
            persistRoleDataFile(roleDataMap);
            if (reason) {
                showToast(reason, resolveItemIcon({ icon: "image/" + meta.icon }), count, "gain");
            }
            return {
                success: true,
                rarity: key,
                count,
                inventory: getSelectBoxInventory(),
                economy: getEconomyData(),
            };
        };

        // 经济体系
        const spendMoney = amount => {
            const cost = toSafeInt(amount);
            if (!cost || economyData.money < cost) {
                return false;
            }
            economyData.money -= cost;
            persistRoleDataFile(roleDataMap);
            return true;
        };

        const exchangeEpicOrbs = amount => {
            const count = toSafeInt(amount);
            if (!count || count > economyData.shishibz) {
                return {
                    success: false,
                    reason: "insufficient_orbs",
                    economy: getEconomyData(),
                };
            }
            economyData.shishibz -= count;
            economyData.money += count * 1;
            persistRoleDataFile(roleDataMap);
            showMoneyToast("兑换美元：获得 " + count + " 美元", "gain");
            return {
                success: true,
                exchanged: count,
                gainedMoney: count * 1,
                economy: getEconomyData(),
            };
        };

        const fragmentExchangeRule = {
            junk: { fragmentCost: 5, orbGain: 1 },
            rare: { fragmentCost: 1, orbGain: 1 },
            epic: { fragmentCost: 1, orbGain: 10 },
            legend: { fragmentCost: 1, orbGain: 30 },
        };

        const normalizeExchangeRarity = rarity => {
            return rarity === "common" ? "junk" : rarity;
        };

        const exchangeCharacterFragments = names => {
            const priority = Array.isArray(names)
                ? Array.from(new Set(names.filter(name => typeof name === "string" && name)))
                : [];
            if (!priority.length) {
                return { success: false, reason: "empty_selection" };
            }
            const rarity = normalizeExchangeRarity(getRarity(priority[0]));
            const rule = fragmentExchangeRule[rarity];
            if (!rule || priority.some(name => normalizeExchangeRarity(getRarity(name)) !== rarity)) {
                return { success: false, reason: "mixed_rarity" };
            }
            const map = getRoleDataMap();
            const available = priority.reduce((total, name) => {
                return total + (map[name] ? map[name].fragments : 0);
            }, 0);
            const exchangeCount = Math.floor(available / rule.fragmentCost);
            if (!exchangeCount) {
                return {
                    success: false,
                    reason: "insufficient_fragments",
                    rarity,
                    available,
                    required: rule.fragmentCost,
                };
            }
            let remainingCost = exchangeCount * rule.fragmentCost;
            const consumed = {};
            for (const name of priority) {
                if (!remainingCost || !map[name]) {
                    break;
                }
                const amount = Math.min(map[name].fragments, remainingCost);
                if (!amount) {
                    continue;
                }
                map[name].fragments -= amount;
                consumed[name] = amount;
                remainingCost -= amount;
            }
            const gainedOrbs = exchangeCount * rule.orbGain;
            roleDataMap = normalizeRoleDataMap(map);
            gainEpicOrbs(gainedOrbs, "碎片兑换");
            return {
                success: true,
                rarity,
                consumed,
                consumedFragments: exchangeCount * rule.fragmentCost,
                gainedOrbs,
                economy: getEconomyData(),
            };
        };

        const getRoleData = name => {
            const map = getRoleDataMap();
            return normalizeRoleDataEntry(map[name]);
        };

        const patchRoleData = (name, patcher) => {
            const id = typeof name === "string" ? name : "";
            if (!id) {
                return normalizeRoleDataEntry(null);
            }
            const map = getRoleDataMap();
            const current = normalizeRoleDataEntry(map[id]);
            const nextPatch = patcher(current) || current;
            map[id] = normalizeRoleDataEntry(nextPatch);
            saveRoleDataMap(map);
            return map[id];
        };

        const unlockCharacter = name => {
            const id = typeof name === "string" ? name : "";
            if (!id || Object.prototype.hasOwnProperty.call(roleDataMap, id)) {
                return false;
            }
            patchRoleData(id, () => ({
                fragments: 0,
                star: 0,
                extraSkill: "",
            }));
            return true;
        };

        const getFragmentCount = name => {
            return getRoleData(name).fragments;
        };

        const addFragment = (name, amount) => {
            const gain = Math.max(0, Math.floor(Number(amount) || 0));
            const roleData = patchRoleData(name, current => ({
                ...current,
                fragments: current.fragments + gain,
            }));
            return roleData.fragments;
        };

        const grantCharacterFragment = (name, amount = 1) => {
            const id = typeof name === "string" ? name : "";
            const gain = Math.max(1, Math.floor(Number(amount) || 1));
            if (!id || !getSaved().includes(id)) {
                return { success: false, reason: "character_not_owned" };
            }
            const fragmentsAfter = addFragment(id, gain);
            return {
                success: true,
                character: id,
                gain,
                fragmentsAfter,
                starAfter: getStarCount(id),
            };
        };

        const getStarCount = name => {
            return getRoleData(name).star;
        };

        const getExtraSkill = name => {
            return getRoleData(name).extraSkill;
        };

        const setExtraSkill = (name, skillId) => {
            const skill = typeof skillId === "string" ? skillId.trim() : "";
            const roleData = patchRoleData(name, current => ({
                ...current,
                extraSkill: skill,
            }));
            return roleData.extraSkill;
        };

        const normalizePityState = state => {
            const source = state && typeof state === "object" ? state : {};
            const toSafeInt = value => {
                const number = Number(value);
                if (!Number.isFinite(number) || number < 0) {
                    return 0;
                }
                return Math.floor(number);
            };
            return {
                totalDraws: toSafeInt(source.totalDraws),
                rareMiss: toSafeInt(source.rareMiss),
                highMiss: toSafeInt(source.highMiss),
            };
        };

        const getPityState = () => {
            const state = game.getExtensionConfig("美元杀", "haitu_drawPityState");
            return normalizePityState(state);
        };

        const savePityState = state => {
            const normalized = normalizePityState(state);
            game.saveExtensionConfig("美元杀", "haitu_drawPityState", normalized);
            return normalized;
        };

        const getAllCharacters = () => {
            const list = [];
            if (lib.character) {
                for (const name in lib.character) {
                    if (typeof name !== "string" || list.includes(name)) {
                        continue;
                    }
                    if (isForbiddenPoolCharacter(name)) {
                        continue;
                    }
                    if (!list.includes(name)) {
                        list.push(name);
                    }
                }
            }
            return list;
        };

        const getRarity = name => {
            const rarity = (lib.rank && lib.rank.rarity) || {};
            if (Array.isArray(rarity.legend) && rarity.legend.includes(name)) {
                return "legend";
            }
            if (Array.isArray(rarity.epic) && rarity.epic.includes(name)) {
                return "epic";
            }
            if (Array.isArray(rarity.rare) && rarity.rare.includes(name)) {
                return "rare";
            }
            if (Array.isArray(rarity.junk) && rarity.junk.includes(name)) {
                return "junk";
            }
            return "common";
        };

        const getAvailable = rarity => {
            const targetRarity = rarity ? (rarityAliasMap[rarity] || rarity) : null;
            return getAllCharacters().filter(name => {
                if (!targetRarity) {
                    return true;
                }
                const rarityKey = getRarity(name);
                if (targetRarity === "common") {
                    return rarityKey === "common" || rarityKey === "junk";
                }
                return rarityKey === targetRarity;
            });
        };

        const random = list => list[Math.floor(Math.random() * list.length)];

        const rollRarity = pityState => {
            const state = normalizePityState(pityState);

            // 90th draw without epic/legend: guaranteed high rarity, 10% legend / 90% epic.
            if (state.highMiss >= pityLimit.high - 1) {
                return Math.random() < 0.1 ? "legend" : "epic";
            }

            // 10th draw without rare: guaranteed rare.
            if (state.rareMiss >= pityLimit.rare - 1) {
                return "rare";
            }

            const num = Math.random() * 100;
            if (num < drawRate.legend) return "legend";
            if (num < drawRate.legend + drawRate.epic) return "epic";
            if (num < drawRate.legend + drawRate.epic + drawRate.rare) return "rare";
            return "common";
        };

        const updatePityStateByRarity = (state, rarity) => {
            const next = normalizePityState(state);
            next.totalDraws++;

            if (rarity === "rare") {
                next.rareMiss = 0;
            } else if (rarity !== "epic" && rarity !== "legend") {
                next.rareMiss++;
            }

            if (rarity === "legend" || rarity === "epic") {
                next.highMiss = 0;
            } else {
                next.highMiss++;
            }

            return next;
        };

        const upgradeStar = name => {
            if (typeof name !== "string" || !name) {
                return { success: false, reason: "invalid_character" };
            }
            const currentStar = getStarCount(name);
            if (currentStar >= 6) {
                return {
                    success: false,
                    reason: "max_star",
                    star: 6,
                    fragments: getFragmentCount(name),
                    cost: 0,
                };
            }
            const cost = currentStar + 1;
            const fragments = getFragmentCount(name);
            if (fragments < cost) {
                return {
                    success: false,
                    reason: "insufficient_fragment",
                    star: currentStar,
                    fragments,
                    cost,
                };
            }
            const updated = patchRoleData(name, current => ({
                ...current,
                fragments: Math.max(0, current.fragments - cost),
                star: Math.min(6, current.star + 1),
            }));
            return {
                success: true,
                reason: null,
                cost,
                star: updated.star,
                fragments: updated.fragments,
            };
        };

        const makeDrawResult = (name, rolled) => ({
            name,
            rewardType: "character",
            rarity: getRarity(name),
            rolled,
            text: rarityLabelMap[getRarity(name)] || rarityLabelMap.common,
            color: rarityColorMap[getRarity(name)] || rarityColorMap.common,
        });

        const makeOrbDrawResult = (rolled, amount) => ({
            name: "",
            rewardType: "orb",
            rarity: rolled,
            rolled,
            orbAmount: amount,
            text: "史诗宝珠",
            color: "#f4c652",
            duplicate: false,
            isNew: false,
            fragmentGain: 0,
            fragmentsAfter: 0,
            starAfter: 0,
        });

        const tryRollOrbReplacement = rarity => {
            const key = rarity === "junk" ? "common" : rarity;
            const rate = Number(orbReplaceRate[key] || 0);
            const amount = Number(orbReplaceAmount[key] || 0);
            if (!rate || !amount) {
                return null;
            }
            if (Math.random() * 100 >= rate) {
                return null;
            }
            return amount;
        };

        const getVideoTierFromDraws = draws => {
            const list = Array.isArray(draws) ? draws : [];
            if (list.some(item => item && item.rarity === "legend")) {
                return "legend";
            }
            if (list.some(item => item && item.rarity === "epic")) {
                return "epic";
            }
            if (list.some(item => item && item.rarity === "rare")) {
                return "rare";
            }
            return "junk";
        };

        const playVideoFile = fileName => {
            const src = lib.assetURL + "extension/美元杀/video/" + fileName;
            return new Promise(resolve => {
                const ownsPause = typeof game.pause2 == "function" && !_status.paused2;
                const overlay = document.createElement("div");
                overlay.style.position = "fixed";
                overlay.style.inset = "0";
                overlay.style.zIndex = "2147483647";
                overlay.style.background = "#000";
                overlay.style.display = "flex";
                overlay.style.alignItems = "center";
                overlay.style.justifyContent = "center";
                overlay.style.pointerEvents = "auto";
                overlay.style.userSelect = "none";

                const video = document.createElement("video");
                video.src = src;
                video.autoplay = true;
                video.controls = false;
                video.preload = "auto";
                video.playsInline = true;
                video.style.width = "100vw";
                video.style.height = "100vh";
                video.style.objectFit = "cover";
                video.style.pointerEvents = "none";
                overlay.appendChild(video);

                const skipButton = document.createElement("button");
                skipButton.type = "button";
                skipButton.textContent = "跳过";
                skipButton.style.position = "fixed";
                skipButton.style.top = "20px";
                skipButton.style.right = "34px";
                skipButton.style.zIndex = "2147483647";
                skipButton.style.padding = "8px 14px";
                skipButton.style.border = "1px solid rgba(255,255,255,0.45)";
                skipButton.style.borderRadius = "10px";
                skipButton.style.background = "rgba(0,0,0,0.45)";
                skipButton.style.color = "#fff";
                skipButton.style.fontSize = "16px";
                skipButton.style.cursor = "pointer";
                overlay.appendChild(skipButton);

                const blockEvent = event => {
                    if (event.target === skipButton || skipButton.contains(event.target)) {
                        return;
                    }
                    event.preventDefault();
                    event.stopPropagation();
                };
                const cleanup = () => {
                    document.removeEventListener("keydown", blockEvent, true);
                    document.removeEventListener("keyup", blockEvent, true);
                    document.removeEventListener("keypress", blockEvent, true);
                    overlay.removeEventListener("click", blockEvent, true);
                    overlay.removeEventListener("mousedown", blockEvent, true);
                    overlay.removeEventListener("mouseup", blockEvent, true);
                    overlay.removeEventListener("contextmenu", blockEvent, true);
                    skipButton.removeEventListener("click", endOnce);
                    if (overlay.parentNode) {
                        overlay.parentNode.removeChild(overlay);
                    }
                    if (ownsPause && typeof game.resume2 == "function") {
                        game.resume2();
                    }
                    resolve();
                };

                document.addEventListener("keydown", blockEvent, true);
                document.addEventListener("keyup", blockEvent, true);
                document.addEventListener("keypress", blockEvent, true);
                overlay.addEventListener("click", blockEvent, true);
                overlay.addEventListener("mousedown", blockEvent, true);
                overlay.addEventListener("mouseup", blockEvent, true);
                overlay.addEventListener("contextmenu", blockEvent, true);

                if (ownsPause) {
                    game.pause2();
                }
                document.body.appendChild(overlay);

                let cleaned = false;
                const endOnce = () => {
                    if (cleaned) return;
                    cleaned = true;
                    cleanup();
                };

                skipButton.addEventListener("click", endOnce);

                video.addEventListener("ended", endOnce);
                video.addEventListener("error", endOnce);

                const playResult = video.play();
                if (playResult && typeof playResult.catch == "function") {
                    playResult.catch(endOnce);
                }
            });
        };

        const queueVideoFile = fileName => {
            drawVideoQueue = drawVideoQueue.then(() => playVideoFile(fileName), () => playVideoFile(fileName));
            return drawVideoQueue;
        };

        const queueTierVideo = tier => {
            const fileName = drawVideoFileMap[tier] || drawVideoFileMap.junk;
            return queueVideoFile(fileName);
        };

        const getDrawCharacterInfo = draw => {
            const info = get.character(draw.name);
            const group = info.group || get.character(draw.name, 1);
            const hpInfo = get.character(draw.name, 2);
            let hp = hpInfo === Infinity ? "∞" : String(hpInfo ?? "未知");
            try {
                const currentHp = get.infoHp(hpInfo);
                const maxHp = get.infoMaxHp(hpInfo);
                if (currentHp !== undefined && maxHp !== undefined) {
                    hp = currentHp === maxHp ? String(maxHp) : currentHp + "/" + maxHp;
                }
            } catch (error) {
                // Keep the raw HP value for nonstandard character definitions.
            }
            return {
                name: get.translation(draw.name) || draw.name,
                group: get.translation(group) || group || "未知",
                hp,
            };
        };

        const showDrawResults = draws => {
            const list = Array.isArray(draws) ? draws.filter(Boolean) : [];
            if (!list.length) {
                return Promise.resolve();
            }
            recordDrawHistory(list);
            return new Promise(resolve => {
                const ownsPause = typeof game.pause2 === "function" && !_status.paused2;
                if (ownsPause) {
                    game.pause2();
                }
                const overlay = document.createElement("div");
                overlay.className = "haitu-draw-result-overlay hdr";
                const panel = document.createElement("div");
                panel.className = "haitu-draw-result-panel";
                const rarityOrder = ["legend", "epic", "rare", "common", "junk"];
                const bestRarity = rarityOrder.find(key => list.some(item => item.rewardType !== "orb" && (item.rarity === key || (key === "common" && item.rarity === "junk")))) || "common";
                overlay.classList.add("hdr-best-" + (bestRarity === "junk" ? "common" : bestRarity));
                const fx = document.createElement("div");
                fx.className = "hdr-fx";
                const rays = document.createElement("div");
                rays.className = "hdr-rays";
                const emblem = document.createElement("img");
                emblem.className = "hdr-emblem";
                emblem.src = lib.assetURL + "extension/美元杀/catalogue/assets/gacha-emblem.svg";
                emblem.alt = "";
                const stars = document.createElement("div");
                stars.className = "hdr-stars";
                for (let i = 0; i < 26; i++) {
                    const star = document.createElement("i");
                    star.style.left = ((i * 37) % 100) + "%";
                    star.style.top = ((i * 61) % 100) + "%";
                    star.style.animationDelay = (-(i * 0.37) % 3) + "s";
                    stars.appendChild(star);
                }
                fx.append(rays, emblem, stars);
                panel.appendChild(fx);
                if (list.length > 1) {
                    overlay.classList.add("haitu-draw-result-overlay-ten");
                    panel.classList.add("haitu-draw-result-panel-ten");
                }
                overlay.appendChild(panel);

                const header = document.createElement("div");
                header.className = "haitu-draw-result-header";
                const title = document.createElement("div");
                title.className = "haitu-draw-result-title";
                title.textContent = list.length === 1 ? "抽取结果" : "十连结果";
                const summary = document.createElement("div");
                summary.className = "haitu-draw-result-summary";
                const characterCount = list.filter(item => item && item.rewardType !== "orb").length;
                const orbTotal = list.reduce((total, item) => {
                    return total + (item && item.rewardType === "orb" ? Number(item.orbAmount || 0) : 0);
                }, 0);
                if (orbTotal > 0 && characterCount > 0) {
                    summary.textContent = "本次获得 " + characterCount + " 名武将，" + orbTotal + " 个史诗宝珠";
                } else if (orbTotal > 0) {
                    summary.textContent = "本次获得 " + orbTotal + " 个史诗宝珠";
                } else {
                    summary.textContent = "本次获得 " + list.length + " 名武将";
                }
                const chips = document.createElement("div");
                chips.className = "hdr-chips";
                const chipLabel = { legend: "传说", epic: "史诗", rare: "精品", common: "普通", orb: "史诗宝珠" };
                for (const key of ["legend", "epic", "rare", "common", "orb"]) {
                    const count = list.filter(item => key === "orb" ? item.rewardType === "orb" : item.rewardType !== "orb" && (item.rarity === key || (key === "common" && item.rarity === "junk"))).length;
                    if (!count) continue;
                    const chip = document.createElement("span");
                    chip.className = "hdr-chip is-" + key;
                    chip.textContent = chipLabel[key] + " ×" + count;
                    chips.appendChild(chip);
                }
                const newCount = list.filter(item => item && item.isNew).length;
                if (newCount) {
                    const chip = document.createElement("span");
                    chip.className = "hdr-chip is-new";
                    chip.textContent = "新武将 ×" + newCount;
                    chips.appendChild(chip);
                }
                header.append(title, summary, chips);
                panel.appendChild(header);

                const grid = document.createElement("div");
                grid.className = "haitu-draw-result-grid";
                if (list.length === 1) {
                    grid.classList.add("haitu-draw-result-grid-single");
                }
                list.forEach((draw, drawIndex) => {
                    const visualRarity = draw.rewardType === "orb" ? "legend" : draw.rarity;
                    const card = document.createElement("div");
                    card.className = "haitu-draw-result-card haitu-draw-result-card-" + visualRarity + (draw.rewardType === "orb" ? " hdr-orb" : "");
                    card.style.setProperty("--i", String(drawIndex));
                    const portrait = ui.create.div(".haitu-draw-result-portrait", card);
                    const rarity = document.createElement("div");
                    const rarityKey = visualRarity === "common" ? "junk" : visualRarity;
                    rarity.className = "haitu-gallery-rarity haitu-gallery-rarity-" + rarityKey + " haitu-draw-result-rarity";
                    rarity.textContent = draw.text;
                    portrait.appendChild(rarity);
                    const name = document.createElement("div");
                    name.className = "haitu-draw-result-name";
                    const metadata = document.createElement("div");
                    metadata.className = "haitu-draw-result-metadata";
                    if (draw.rewardType === "orb") {
                        portrait.style.background = "radial-gradient(circle at 50% 35%, rgba(244,198,82,0.28), rgba(12,14,24,0.92))";
                        portrait.style.display = "flex";
                        portrait.style.flexDirection = "column";
                        portrait.style.alignItems = "center";
                        portrait.style.justifyContent = "center";
                        const orbIcon = document.createElement("img");
                        orbIcon.src = lib.assetURL + "extension/美元杀/image/shishibz.png";
                        orbIcon.alt = "史诗宝珠";
                        orbIcon.style.width = "72px";
                        orbIcon.style.height = "72px";
                        orbIcon.style.objectFit = "contain";
                        const orbCount = document.createElement("div");
                        orbCount.style.marginTop = "8px";
                        orbCount.style.fontSize = "20px";
                        orbCount.style.fontWeight = "700";
                        orbCount.style.color = "#f4c652";
                        orbCount.textContent = "×" + (draw.orbAmount || 0);
                        portrait.append(orbIcon, orbCount);
                        name.textContent = "史诗宝珠";
                        const replaceLabel = document.createElement("span");
                        replaceLabel.className = "haitu-draw-result-group";
                        replaceLabel.textContent = "稀世珍宝！";
                        const rolledLabel = document.createElement("span");
                        rolledLabel.className = "haitu-draw-result-hp";
                        metadata.append(replaceLabel, document.createTextNode(" · "), rolledLabel);
                    } else {
                        const character = getDrawCharacterInfo(draw);
                        portrait.setBackground(draw.name, "character");
                        if (draw.isNew) {
                            const newTag = document.createElement("div");
                            newTag.className = "haitu-gallery-new-tag haitu-draw-result-new-tag";
                            newTag.textContent = "NEW!";
                            portrait.appendChild(newTag);
                        }
                        if (draw.isUp) {
                            card.classList.add("haitu-draw-result-card-up");
                            const upTag = document.createElement("div");
                            upTag.className = "haitu-draw-result-up-tag";
                            upTag.textContent = "UP";
                            portrait.appendChild(upTag);
                        }
                        if (draw.duplicate) {
                            card.classList.add("haitu-draw-result-card-duplicate");
                            const duplicateMask = document.createElement("div");
                            duplicateMask.className = "haitu-draw-duplicate-mask haitu-draw-duplicate-mask-" + rarityKey;
                            const duplicateTitle = document.createElement("div");
                            duplicateTitle.className = "haitu-draw-duplicate-title";
                            setRichText(duplicateTitle, "获得" + character.name + "碎片*" + (draw.fragmentGain || 1));
                            const duplicateMeta = document.createElement("div");
                            duplicateMeta.className = "haitu-draw-duplicate-meta";
                            duplicateMeta.textContent = "当前碎片 " + (draw.fragmentsAfter || 0) + " · 星级 " + (draw.starAfter || 0) + "/6";
                            duplicateMask.append(duplicateTitle, duplicateMeta);
                            portrait.appendChild(duplicateMask);
                        }
                        setRichText(name, character.name);
                        const group = document.createElement("span");
                        group.className = "haitu-draw-result-group";
                        setRichText(group, character.group);
                        const hp = document.createElement("span");
                        hp.className = "haitu-draw-result-hp";
                        hp.textContent = character.hp + " 体力";
                        metadata.append(group, document.createTextNode(" · "), hp);
                    }
                    if (visualRarity === "legend" || visualRarity === "epic") {
                        const shine = document.createElement("div");
                        shine.className = "hdr-shine";
                        portrait.appendChild(shine);
                        const ring = document.createElement("div");
                        ring.className = "hdr-ring";
                        card.appendChild(ring);
                    }
                    card.append(name, metadata);
                    grid.appendChild(card);
                });
                panel.appendChild(grid);

                const confirm = document.createElement("button");
                confirm.type = "button";
                confirm.className = "haitu-draw-result-confirm";
                confirm.textContent = "收下";
                panel.appendChild(confirm);

                let closed = false;
                const close = () => {
                    if (closed) return;
                    closed = true;
                    document.removeEventListener("keydown", onKeydown, true);
                    overlay.classList.add("closing");
                    setTimeout(() => overlay.remove(), 180);
                    if (ownsPause && typeof game.resume2 === "function") {
                        game.resume2();
                    }
                    resolve();
                };
                const onKeydown = event => {
                    if (event.key === "Escape" || event.key === "Enter") {
                        event.preventDefault();
                        close();
                    }
                };
                confirm.addEventListener("click", close);
                document.addEventListener("keydown", onKeydown, true);
                document.body.appendChild(overlay);
            });
        };

        const pickPoolCharacter = (drawPool, rolled, candidates) => {
            const rolledKey = rolled === "junk" ? "common" : rolled;
            const sameRarity = name => {
                const rarity = getRarity(name);
                return (rarity === "junk" ? "common" : rarity) === rolledKey;
            };
            const upHere = drawPool && Array.isArray(drawPool.up) ? drawPool.up.filter(name => candidates.includes(name) && sameRarity(name)) : [];
            if (!upHere.length) {
                return { name: random(candidates), isUp: false };
            }
            const others = candidates.filter(name => !upHere.includes(name));
            const key = drawPool.id + ":" + rolledKey;
            const state = getPoolGuaranteeState();
            if (state[key] || !others.length || Math.random() < limitedUpRate) {
                if (state[key]) {
                    delete state[key];
                    savePoolGuaranteeState(state);
                }
                return { name: random(upHere), isUp: true };
            }
            state[key] = true;
            savePoolGuaranteeState(state);
            return { name: random(others), isUp: false };
        };

        const drawOne = poolId => {
            const drawPool = getDrawPool(poolId);
            const saved = getSaved();
            const savedSet = new Set(saved);
            const pityBefore = getPityState();
            const rolled = rollRarity(pityBefore);
            const orbReward = tryRollOrbReplacement(rolled);
            if (orbReward) {
                changeEpicOrbs(orbReward, "抽卡奖励", false);
                const pityAfter = savePityState(updatePityStateByRarity(pityBefore, rolled));
                return {
                    success: true,
                    reason: null,
                    draw: makeOrbDrawResult(rolled, orbReward),
                    saved,
                    remain: Math.max(0, getAllCharacters().length - saved.length),
                    pity: pityAfter,
                };
            }
            let pool = getAvailable(rolled);
            if (!pool.length) {
                pool = getAllCharacters();
            }
            if (!pool.length) {
                return {
                    success: false,
                    reason: "no_available",
                    draw: null,
                    saved,
                    pity: pityBefore,
                };
            }
            const picked = pickPoolCharacter(drawPool, rolled, pool);
            const name = picked.name;
            const duplicate = savedSet.has(name);
            if (!duplicate) {
                unlockCharacter(name);
            }
            const finalSaved = getSaved();
            const draw = makeDrawResult(name, rolled);
            draw.poolId = drawPool.id;
            draw.isUp = !!picked.isUp;
            draw.duplicate = duplicate;
            draw.isNew = !duplicate;
            draw.fragmentGain = duplicate ? 1 : 0;
            draw.fragmentsAfter = duplicate ? addFragment(name, 1) : getFragmentCount(name);
            draw.starAfter = getStarCount(name);
            const pityAfter = savePityState(updatePityStateByRarity(pityBefore, draw.rarity));
            return {
                success: true,
                reason: null,
                draw,
                saved: finalSaved,
                remain: Math.max(0, getAllCharacters().length - finalSaved.length),
                pity: pityAfter,
            };
        };

        const singleDraw = poolId => {
            const drawPoolId = typeof poolId === "string" ? poolId : getActiveDrawPoolId();
            if (economyData.money < drawCost.single) {
                return {
                    success: false,
                    reason: "insufficient_money",
                    cost: drawCost.single,
                    economy: getEconomyData(),
                };
            }
            const result = drawOne(drawPoolId);
            if (!result.success || !result.draw) {
                return result;
            }
            spendMoney(drawCost.single);
            const videoTier = getVideoTierFromDraws([result.draw]);
            const videoTask = queueTierVideo(videoTier);
            const resultTask = videoTask.then(() => showDrawResults([result.draw]));
            return {
                ...result,
                videoTier,
                videoTask,
                resultTask,
                cost: drawCost.single,
                economy: getEconomyData(),
            };
        };

        const tenDraw = poolId => {
            const drawPoolId = typeof poolId === "string" ? poolId : getActiveDrawPoolId();
            if (economyData.money < drawCost.ten) {
                return {
                    success: false,
                    reason: "insufficient_money",
                    cost: drawCost.ten,
                    economy: getEconomyData(),
                };
            }
            const resultList = [];
            for (let i = 0; i < 10; i++) {
                const one = drawOne(drawPoolId);
                if (!one.success || !one.draw) {
                    break;
                }
                resultList.push(one.draw);
            }
            if (resultList.length) {
                spendMoney(drawCost.ten);
            }
            const saved = getSaved();
            const pity = getPityState();
            const videoTier = getVideoTierFromDraws(resultList);
            const videoTask = resultList.length ? queueTierVideo(videoTier) : Promise.resolve();
            const resultTask = videoTask.then(() => showDrawResults(resultList));
            return {
                success: resultList.length > 0,
                reason: resultList.length ? null : "no_available",
                draws: resultList,
                saved,
                remain: Math.max(0, getAllCharacters().length - saved.length),
                pity,
                videoTier,
                videoTask,
                resultTask,
                cost: drawCost.ten,
                economy: getEconomyData(),
                summary: {
                    legend: resultList.filter(i => i.rarity === "legend").length,
                    epic: resultList.filter(i => i.rarity === "epic").length,
                    rare: resultList.filter(i => i.rarity === "rare").length,
                    common: resultList.filter(i => i.rarity === "common" || i.rarity === "junk").length,
                },
            };
        };

        const debugDrawMany = (count = 10, options = {}) => {
            const requested = Math.max(0, Math.floor(Number(count) || 0));
            const config = options && typeof options === "object" ? options : {};
            const spendMoneyEnabled = config.spendMoney === true;
            const continueOnError = config.continueOnError === true;
            const recordLimit = Math.max(0, Math.floor(Number(config.recordLimit) || 20));
            const economyBefore = getEconomyData();
            const pityBefore = getPityState();
            const records = [];
            const summary = {
                legend: 0,
                epic: 0,
                rare: 0,
                junk: 0,
                orb: 0,
                duplicate: 0,
                newlyUnlocked: 0,
                orbFromDraw: 0,
            };
            let executed = 0;
            let spent = 0;
            let failReason = null;

            if (!requested) {
                return {
                    success: true,
                    requested,
                    executed: 0,
                    spent,
                    failReason: null,
                    summary,
                    records,
                    economyBefore,
                    economyAfter: getEconomyData(),
                    pityBefore,
                    pityAfter: getPityState(),
                };
            }

            for (let index = 0; index < requested; index++) {
                if (spendMoneyEnabled && economyData.money < drawCost.single) {
                    failReason = "insufficient_money";
                    if (!continueOnError) {
                        break;
                    }
                    continue;
                }

                const one = drawOne(config.poolId);
                if (!one || !one.success || !one.draw) {
                    failReason = (one && one.reason) || "draw_failed";
                    if (!continueOnError) {
                        break;
                    }
                    continue;
                }

                if (spendMoneyEnabled && spendMoney(drawCost.single)) {
                    spent += drawCost.single;
                }

                executed++;
                const draw = one.draw;
                if (draw.rewardType === "orb") {
                    summary.orb++;
                    summary.orbFromDraw += toSafeInt(draw.orbAmount);
                } else {
                    if (draw.rarity === "legend") {
                        summary.legend++;
                    } else if (draw.rarity === "epic") {
                        summary.epic++;
                    } else if (draw.rarity === "rare") {
                        summary.rare++;
                    } else {
                        summary.junk++;
                    }
                    if (draw.duplicate) {
                        summary.duplicate++;
                    } else {
                        summary.newlyUnlocked++;
                    }
                }

                if (records.length < recordLimit) {
                    records.push({
                        index: executed,
                        rewardType: draw.rewardType,
                        name: draw.name || "",
                        rarity: draw.rarity,
                        duplicate: !!draw.duplicate,
                        orbAmount: toSafeInt(draw.orbAmount),
                    });
                }
            }

            return {
                success: executed > 0 || requested === 0,
                requested,
                executed,
                spent,
                failReason,
                summary,
                records,
                economyBefore,
                economyAfter: getEconomyData(),
                pityBefore,
                pityAfter: getPityState(),
            };
        };

        const showBoxOpenResult = result => {
            if (!result || !result.success || typeof result.character !== "string") {
                return Promise.resolve();
            }
            const draw = makeDrawResult(result.character, "box");
            draw.duplicate = !!result.duplicate;
            draw.isNew = !result.duplicate;
            draw.fragmentGain = result.duplicate ? 1 : 0;
            draw.fragmentsAfter = getFragmentCount(result.character);
            draw.starAfter = getStarCount(result.character);
            return showDrawResults([draw]);
        };

        const grantCharacterDrawReward = name => {
            const characterId = typeof name === "string" ? name.trim() : "";
            if (!characterId || get.character(characterId).isNull) {
                return { success: false, reason: "invalid_character" };
            }
            const duplicate = getSaved().includes(characterId);
            if (duplicate) {
                addFragment(characterId, 1);
            } else {
                unlockCharacter(characterId);
            }
            const draw = makeDrawResult(characterId, getRarity(characterId));
            draw.duplicate = duplicate;
            draw.isNew = !duplicate;
            draw.fragmentGain = duplicate ? 1 : 0;
            draw.fragmentsAfter = getFragmentCount(characterId);
            draw.starAfter = getStarCount(characterId);
            const resultTask = showDrawResults([draw]);
            return {
                success: true,
                character: characterId,
                duplicate,
                draw,
                resultTask,
            };
        };

        const showOrbGainResult = totalOrbGain => {
            const amount = toSafeInt(totalOrbGain);
            if (!amount) {
                return Promise.resolve();
            }
            const draw = makeOrbDrawResult("epic", amount);
            return showDrawResults([draw]);
        };

        const taskSystem = createTaskSystem({
            getData: () => economyData,
            getLevel: () => getLevelState().level,
            save: () => persistRoleDataFile(roleDataMap),
            getAffection100Count: () => {
                try {
                    const accounts = virtualAccManager && typeof virtualAccManager.getAccounts === "function" ? virtualAccManager.getAccounts() : [];
                    return Array.isArray(accounts) ? accounts.filter(account => Number(account && account.attitude) >= 100).length : 0;
                } catch (error) {
                    return 0;
                }
            },
        });

        const installTaskHeartJudgePatch = () => {
            if (lib.haituTaskJudgeHeartPatched) return;
            const playerProto = lib.element && lib.element.player;
            if (!playerProto || typeof playerProto.judge !== "function") return;
            lib.haituTaskJudgeHeartPatched = true;
            const originalJudge = playerProto.judge;
            playerProto.judge = function (...args) {
                const judgePlayer = this;
                const judgeEvent = originalJudge.apply(this, args);
                let checked = false;
                const checkResult = () => {
                    if (checked) return;
                    checked = true;
                    if (judgePlayer !== game.me || _status.video || _status.connectMode) return;
                    const card = judgeEvent.result && judgeEvent.result.card;
                    const suit = card && typeof get.suit === "function" ? get.suit(card) : judgeEvent.result && judgeEvent.result.suit;
                    if (suit === "heart" && taskSystem && typeof taskSystem.recordCounter === "function") {
                        taskSystem.recordCounter("heartJudges", 1, "daily");
                    }
                };
                try {
                    const originalForResult = judgeEvent.forResult;
                    judgeEvent.forResult = async function () {
                        const result = await originalForResult.apply(this, arguments);
                        checkResult();
                        return result;
                    };
                    const originalThen = judgeEvent.then;
                    judgeEvent.then = function (onFulfilled, onRejected) {
                        return originalThen.call(this, value => {
                            checkResult();
                            return typeof onFulfilled === "function" ? onFulfilled(value) : value;
                        }, onRejected);
                    };
                } catch (error) {
                    // 判定事件不支持包装时忽略统计
                }
                return judgeEvent;
            };
        };
        game.haituTaskSystem = taskSystem;
        lib.haituTaskSystem = taskSystem;
        game.haituGainExperience = gainExperience;
        lib.haituGainExperience = gainExperience;
        game.haituRecordTaskUnique = (counter, value, category = "daily") => {
            try {
                return taskSystem.recordUnique(counter, value, category);
            } catch (error) {
                return false;
            }
        };
        game.haituRecordTaskCounter = (counter, amount, category = "daily") => {
            try {
                return taskSystem.recordCounter(counter, amount, category);
            } catch (error) {
                return false;
            }
        };
        game.haituRecordTaskCounterEverywhere = (counter, amount) => {
            try {
                return taskSystem.recordCounterEverywhere(counter, amount);
            } catch (error) {
                return false;
            }
        };
        installTaskHeartJudgePatch();
        const getTaskBoxCandidates = () => {
            // The ordinary gacha includes other packs; this gift is restricted to 美元杀.
            return getAllCharacters().filter(name => name.startsWith("haitu_") && !get.character(name).isNull);
        };
        const openTaskBox = (id, selectedCharacter) => {
            const count = toSafeInt(economyData.items[id]);
            if (!TASK_BOX_IDS.includes(id) || count < 1) return { success: false, reason: "item_not_owned" };
            let name = selectedCharacter;
            if (id === "xinrui_gift") {
                if (!STARTER_CHARACTERS.includes(name)) return { success: false, reason: "choose_character", candidates: STARTER_CHARACTERS.slice() };
                if (get.character(name).isNull || isForbiddenPoolCharacter(name)) return { success: false, reason: "invalid_character" };
            } else {
                const rolled = rollTaskCharacter(getTaskBoxCandidates(), getRarity);
                if (!rolled.success) return rolled;
                name = rolled.character;
            }
            const duplicate = Object.prototype.hasOwnProperty.call(roleDataMap, name);
            const previous = normalizeRoleDataEntry(roleDataMap[name]);
            roleDataMap[name] = { ...previous, fragments: previous.fragments + (duplicate ? 1 : 0) };
            economyData.items[id] = count - 1;
            persistOwnedCharacterConfig(roleDataMap);
            const persisted = persistRoleDataFile(roleDataMap);
            const draw = makeDrawResult(name, getRarity(name));
            Object.assign(draw, { duplicate, isNew: !duplicate, fragmentGain: duplicate ? 1 : 0, fragmentsAfter: getFragmentCount(name), starAfter: getStarCount(name) });
            const resultTask = persisted.then(saved => {
                if (saved === false) { showToast("礼包结果保存失败，请检查存储空间", "", null, "cost"); return; }
                return showDrawResults([draw]);
            });
            return { success: true, character: name, duplicate, draw, persisted, resultTask };
        };

        loadItemCatalog();
        tryLoadRoleDataFile();

        return {
            rarityOrder,
            rarityLabelMap,
            rarityColorMap,
            inventoryItemMeta,
            showToast,
            getSaved,
            getAllCharacters,
            getRarity,
            getAvailable,
            isForbiddenPoolCharacter,
            rollRarity,
            getPityState,
            getFragmentCount,
            grantCharacterFragment,
            getStarCount,
            getExtraSkill,
            setExtraSkill,
            getRoleData,
            getEconomyData,
            getStats,
            getLevelState,
            gainExperience,
            haituLevelRequirement,
            recordMatchStats,
            getSelectBoxInventory,
            getItemInventory,
            getSelectBoxCandidates,
            changeMoney,
            getMoneyGainMultiplier,
            changeEpicOrbs,
            gainEpicOrbs,
            changeXinghesha,
            gainXinghesha,
            showXingheshaGainToast,
            changeHuanyanfen,
            gainHuanyanfen,
            changePrestige,
            getMercenaryCamp,
            buyMercenarySlot,
            getSkinCatalog,
            getSkinUnlockKeys,
            isSkinUnlocked,
            buyRandomSkinPack,
            buySelectedSkinPack,
            getExtraSkinCost,
            addExtraSkin,
            getExtraSkins,
            getOriginalSkinItem,
            getCharacterOriginalImage,
            applyExtraSkins,
            guardSkinSwitch,
            installSkinSwitchGuard,
            addNewItem,
            buyItem,
            useItem,
            useItemInGame,
            useItemBatch,
            useDashiqiu,
            consumeGiftResource,
            resolveItemIcon,
            buySelectBox,
            openSelectBox,
            grantSelectBoxReward,
            exchangeEpicOrbs,
            exchangeCharacterFragments,
            purgeForbiddenSavedCharacters,
            removeSavedCharacters,
            consumeDefensiveItem,
            fragmentExchangeRule,
            selectBoxMeta,
            selectBoxOrder,
            drawCost,
            loadItemCatalog,
            loadRoleDataFile: tryLoadRoleDataFile,
            clearRoleData,
            getDrawHistory,
            recordDrawHistory,
            clearDrawHistory,
            upgradeStar,
            singleDraw,
            tenDraw,
            getDrawPools,
            getActiveDrawPoolId,
            setActiveDrawPoolId,
            getPoolGuarantee,
            getPityState,
            pityLimit,
            drawRate,
            limitedUpRate,
            debugDrawMany,
            grantCharacterDrawReward,
            showBoxOpenResult,
            showOrbGainResult,
            taskSystem,
            openTaskBox,
            getTaskBoxCandidates,
        };
    };

    // Install hooks for the "美元杀" system into the given toolkit.
    const installTaskSkillGainPatch = () => {
        if (lib.haituTaskSkillGainPatched || !lib.hooks || !lib.hooks.addSkillCheck) return;
        lib.haituTaskSkillGainPatched = true;
        lib.hooks.addSkillCheck.add((skill, player) => {
            try {
                const match = _status.haituTaskMatch;
                if (!match || match.completed || player !== game.me || _status.video || _status.connectMode || typeof skill !== "string") return;
                const info = lib.skill[skill];
                if (!info || info.sub || info.charlotte || info.equipSkill || skill.startsWith("haitu_gallery_")) return;
                Promise.resolve().then(() => {
                    try {
                        if (player !== game.me || _status.video || _status.connectMode) return;
                        match.skillsGained = (match.skillsGained || 0) + 1;
                        const activeTaskSystem = game.haituTaskSystem || lib.haituTaskSystem;
                        if (activeTaskSystem && typeof activeTaskSystem.recordSkillGain === "function") activeTaskSystem.recordSkillGain(skill);
                    } catch (error) {
                        // 统计失败不能影响正常对局
                    }
                });
            } catch (error) {
                // 统计失败不能影响正常对局
            }
        });
    };

    const installTaskSinPatch = () => {
        if (lib.haituTaskSinPatched || !lib.element?.player) return;
        lib.haituTaskSinPatched = true;
        const originalSkip = lib.element.player.skip;
        if (typeof originalSkip === "function") {
            lib.element.player.skip = function (...args) {
                const result = originalSkip.apply(this, args);
                try {
                    const match = _status.haituTaskMatch;
                    if (this === game.me && match && !match.completed) {
                        match.sinActions = (match.sinActions || 0) + 1;
                        if (typeof game.haituRecordTaskCounter === "function") game.haituRecordTaskCounter("sinActions", 1, "daily");
                    }
                } catch (error) {
                    // ignore
                }
                return result;
            };
        }
        const originalLink = lib.element.player.link;
        if (typeof originalLink === "function") {
            lib.element.player.link = function (bool, ...rest) {
                const wasLinked = typeof this.isLinked === "function" ? this.isLinked() : false;
                const entering = typeof bool === "boolean" ? bool && !wasLinked : !wasLinked;
                const result = originalLink.apply(this, [bool, ...rest]);
                try {
                    const match = _status.haituTaskMatch;
                    if (entering && this === game.me && match && !match.completed) {
                        match.sinActions = (match.sinActions || 0) + 1;
                        if (typeof game.haituRecordTaskCounter === "function") game.haituRecordTaskCounter("sinActions", 1, "daily");
                    }
                } catch (error) {
                    // ignore
                }
                return result;
            };
        }
    };

    const installDollarSystemHooks = toolkit => {
        if (!toolkit || typeof toolkit.changeMoney !== "function" || lib.haituDollarSystemInstalled) {
            return;
        }
        lib.haituDollarSystemInstalled = true;
        if (virtualAccManager && typeof virtualAccManager.installMatchRuntime === "function") {
            virtualAccManager.installMatchRuntime();
        }
        if (virtualAccManager) lib.virtualAccManager = virtualAccManager;

        lib.skill.haitu_gallery_task_match = {
            trigger: { global: "phaseBefore" }, forced: true, silent: true, charlotte: true, ruleSkill: true,
            filter() {
                // 开局第一个 phaseBefore 就记录势力。不能要求触发者必须是 game.me：
                // 本地玩家不在先手位时，轮到 game.me 时 game.phaseNumber 已经大于 0，
                // 会导致这一局完全不记录（任务进度不涨）。
                return Boolean(game.me) && !_status.haituTaskMatch && !_status.video && !_status.connectMode;
            },
            async content() {
                installTaskSkillGainPatch();
                installTaskSinPatch();
                const me = game.me;
                if (!me) {
                    return;
                }
                const names = [...new Set([me.name1 || me.name, me.name2].filter(Boolean))];
                const groups = [
                    ...new Set(
                        names
                            .filter(name => typeof name === "string" && name.startsWith("haitu_"))
                            .map(name => get.character(name))
                            .filter(info => info && typeof info.group === "string")
                            .map(info => info.group)
                    ),
                ];
                _status.haituTaskMatch = {
                    id: Date.now() + "-" + Math.random().toString(36).slice(2),
                    groups,
                    characters: names,
                    mode: lib.config.mode,
                    submode: _status.mode,
                    identity: me.identity,
                    initialSkills: typeof me.getSkills === "function" ? me.getSkills().slice(0) : [],
                    completed: false,
                    healOthers: 0,
                    damageDealt: 0,
                    skillsGained: 0,
                    shanPlayed: 0,
                    sinActions: 0,
                    xpAwarded: false,
                };
            },
        };

        // 跨对局任务统计：对局中实时累计“对他人回复”和“造成伤害”
        lib.skill.haitu_gallery_task_stats = {
            trigger: { global: ["damageEnd", "recoverEnd", "useCard", "respond"] },
            forced: true,
            silent: true,
            popup: false,
            charlotte: true,
            ruleSkill: true,
            filter(event, player) {
                const match = _status.haituTaskMatch;
                if (!match || match.completed || player !== game.me) {
                    return false;
                }
                if (event.name === "damage" || event.name === "damageEnd") {
                    return event.source === player && event.player !== player && Number(event.num) > 0;
                }
                if (event.name === "useCard") {
                    if (event.player !== game.me || !event.card) return false;
                    if (event.card.name === "shan") return true;
                    return typeof get.type === "function" && get.type(event.card) === "trick";
                }
                if (event.name === "respond") {
                    return event.player === game.me && event.card && event.card.name === "shan";
                }
                if (event.name === "recover" || event.name === "recoverEnd") {
                    if (event.player === player || !(Number(event.num) > 0)) {
                        return false;
                    }
                    // 多数回复事件不带 source，通过父事件链判断是不是由本地玩家造成的
                    if (event.source === player) {
                        return true;
                    }
                    let current = event.parent;
                    for (let depth = 0; current && depth < 3; depth++) {
                        if (current.player === player) {
                            return true;
                        }
                        current = current.parent;
                    }
                }
                return false;
            },
            content(event, trigger, player) {
                const match = _status.haituTaskMatch;
                if (!match) {
                    return;
                }
                const num = Math.max(0, Number(trigger.num) || 0);
                if (trigger.name === "damage" || trigger.name === "damageEnd") {
                    match.damageDealt = (match.damageDealt || 0) + num;
                    if (typeof game.haituRecordTaskCounterEverywhere === "function") game.haituRecordTaskCounterEverywhere("damageDealt", num);
                } else if (trigger.name === "recover" || trigger.name === "recoverEnd") {
                    match.healOthers = (match.healOthers || 0) + num;
                    if (typeof game.haituRecordTaskCounterEverywhere === "function") game.haituRecordTaskCounterEverywhere("healOthers", num);
                } else if (trigger.name === "useCard") {
                    if (trigger.card && trigger.card.name === "shan") {
                        match.shanPlayed = (match.shanPlayed || 0) + 1;
                        if (typeof game.haituRecordTaskCounter === "function") game.haituRecordTaskCounter("shanPlayed", 1, "daily");
                    }
                    if (trigger.card && typeof get.type === "function" && get.type(trigger.card) === "trick" && typeof game.haituRecordTaskUnique === "function") {
                        game.haituRecordTaskUnique("trickNames", trigger.card.name, "daily");
                    }
                } else if (trigger.name === "respond") {
                    match.shanPlayed = (match.shanPlayed || 0) + 1;
                    if (typeof game.haituRecordTaskCounter === "function") game.haituRecordTaskCounter("shanPlayed", 1, "daily");
                }
            },
        };

        // 击败敌人奖励美元
        lib.skill.haitu_gallery_dollar_kill_reward = {
            trigger: { source: "dieAfter" },
            forced: true,
            popup: false,
            charlotte: true,
            ruleSkill: true,
            filter(event) {
                if (_status.video || _status.connectMode || _status.auto || !event.source || !event.player) {
                    return false;
                }
                return event.source !== event.player;
            },
            async content(event, trigger) {
                const drawToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                if (!drawToolkit) {
                    return;
                }
                const source = trigger.source;
                const victim = trigger.player;
                const controlled = source === game.me || typeof source.isUnderControl === "function" && source.isUnderControl();
                const isEnemy = typeof source.isEnemyOf === "function" && source.isEnemyOf(victim);
                if (controlled && isEnemy) {
                    if (drawToolkit && typeof drawToolkit.changeMoney === "function") {
                        drawToolkit.changeMoney(20, "击败敌人");
                    }
                    if (drawToolkit && typeof drawToolkit.gainExperience === "function") {
                        drawToolkit.gainExperience(5, "击败敌人");
                    }
                    const rate = Math.random();
                    if (rate < 0.01) {
                        drawToolkit.addNewItem("more_shishibz");
                    }
                }
                if (controlled) {
                    const inventory = drawToolkit.getItemInventory();
                    const num = Math.max(0, Number(inventory.dashiqiu || 0));
                    if (num > 0 && get.mode() == "identity") {
                        const result = await source.chooseControl("使用大师球", "不使用").set("prompt", "你拥有大师球（" + num + "个），是否使用大师球捕获" + get.translation(victim) + "？").set("ai", () => {
                            return "不使用";
                        }).forResult();
                        if (result.control === "使用大师球") {
                            try {
                                const characterId = victim.name || victim.name1 || victim.name2;
                                const captureResult = drawToolkit.useDashiqiu(characterId);
                                if (captureResult && captureResult.success) {
                                    await captureResult.videoTask;
                                    const translated = get.translation(captureResult.character) || captureResult.character;
                                    if (captureResult.mode === "character") {
                                        drawToolkit.showToast("大师球生效：获得武将 " + translated, "", null, "gain");
                                    } else {
                                        drawToolkit.showToast("大师球生效：获得 " + translated + " 碎片 x1", "", null, "gain");
                                    }
                                }
                            } catch (e) {
                                game.log("大师球使用异常", e);
                            }
                        }
                    }
                }
            },
        };
        // 抢钱
        lib.skill.haitu_gallery_dollar_rob_reward = {
            trigger: { player: "dieBefore" },
            forced: true,
            popup: false,
            charlotte: true,
            priority: -999,
            ruleSkill: true,
            filter(event) {
                if (!event.source || !event.player) {
                    return false;
                }
                return event.source !== event.player;
            },
            async content(event, trigger, player) {
                const drawToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                const markName = "haitu_virtual_acc_runtime_mark";
                const virtualAccManager = lib.virtualAccManager;
                const source = trigger.source;
                const victim = player;
                // 如果是玩家自己，则不需要获取虚拟账号信息
                const victimRuntime = victim == game.me ? {} : virtualAccManager.getRuntimeVirtualAccountByPlayer(victim);
                const sourceRuntime = source == game.me ? {} : virtualAccManager.getRuntimeVirtualAccountByPlayer(source);
                const victimMark = victim.storage[markName] || [{}];
                const sourceMark = source.storage[markName] || [{}];
                const id = String((victimRuntime && victimRuntime.accountId) || victimMark.id || "").trim();
                const sourceId = String((sourceRuntime && sourceRuntime.accountId) || sourceMark.id || "").trim();
                const sourceNickName = String((sourceRuntime && sourceRuntime.nickName) || sourceMark.nickName || "无名玩家");
                const nickName = String((victimRuntime && victimRuntime.nickName) || victimMark.nickName || "无名玩家");
                const attitude = id ? Number(virtualAccManager.getVirtualInfo(id, "attitude")) || 0 : 0;
                const sourceAttitude = sourceId ? Number(virtualAccManager.getVirtualInfo(sourceId, "attitude")) || 0 : 0;
                let money = victimRuntime
                    ? Math.max(0, Number(victimRuntime.money) || 0)
                    : (id ? Math.max(0, Number(virtualAccManager.getVirtualInfo(id, "money")) || 0) : 0);
                let income = Math.max(1, Math.floor(money / 2));
                if (source === game.me) {
                    if (!id) {
                        return;
                    }
                    virtualAccManager.adjustAttitude(id, -1);
                    if (drawToolkit && typeof drawToolkit.showToast === "function") {
                        drawToolkit.showToast(nickName + "因被你击败而不爽，好感-1", "", null, "cost");
                    }
                    if (money < 1) {
                        // 他已经是穷光蛋了，抢不了
                        drawToolkit.showToast(nickName + "已经是穷光蛋了，抢不了", "", null, "info");
                        return;
                    }
                    const result = await game.me.chooseControl("抢钱", "放过他").set("prompt", "是否抢夺<span style='color: blue'><b>" + nickName + "</b></span>的美元？若如此做，你将获得" + income + "美元并与其结仇").set("ai", () => {
                        if (attitude > 20) {
                            return "放过他";
                        }
                        return Math.random() < 0.5 ? "抢钱" : "放过他";
                    }).forResult();
                    if (result.control === "抢钱") {
                        virtualAccManager.adjustAttitude(id, -50);
                        drawToolkit.changeMoney(income, "抢夺" + nickName + "的美元");
                        virtualAccManager.deductAccountMoneyById(id, income, {
                            showToast: true,
                            toastText: "你抢夺了" + nickName + "的美元" + nickName + "好感-50",
                            toolkit: drawToolkit,
                        });
                        var words = ["你抢了我的钱！", "你这个小偷！", "我会记住你的！", "下次我不会放过你！", "你这个无耻之徒！", "你抢了我的钱，我要报警！", "你这个骗子！", "你这个混蛋！", "你这个坏蛋！", "你这个恶棍！"].randomGet();
                        victim.say(words);
                    } else {
                        var words = ["今日已报曹公恩义，下次休怪关某无情"].randomGet();
                        source.say(words);
                        virtualAccManager.adjustAttitude(id, 2);
                        drawToolkit.showToast(nickName + "因你放过他而开心，好感+2", "", null, "gain");
                        return;
                    }
                } else if (victim === game.me) {
                    // <50
                    //Ai抢玩家
                    if (!sourceId) {
                        return;
                    }
                    const useBaiqiangResult = drawToolkit.useItemInGame(
                        "baiqiang",
                        100,
                        true,
                    );
                    if (useBaiqiangResult && useBaiqiangResult.success) {
                        drawToolkit.showToast("白旗生效：抵消了敌人的抢劫", "", null, "info");
                        player.say("别打脸我投降还不行吗?");
                        return;
                    }
                    const tryBlockByWhiteFlag = blockReason => {
                        if (!drawToolkit || typeof drawToolkit.consumeDefensiveItem !== "function") {
                            return false;
                        }
                        const result = drawToolkit.consumeDefensiveItem("baiqiang", blockReason || "白旗生效：已抵消本次损失");
                        return !!(result && result.success);
                    };
                    const playerMoney = drawToolkit && typeof drawToolkit.getEconomyData === "function"
                        ? Math.max(0, Number(drawToolkit.getEconomyData().money) || 0)
                        : 0;
                    income = Math.max(1, Math.floor(playerMoney / 2));
                    if (playerMoney < 1) {
                        // 他已经是穷光蛋了，抢不了
                        return;
                    }
                    var randNum = Math.random();
                    if (sourceAttitude < 50 && randNum < 0.5) {
                        if (tryBlockByWhiteFlag("白旗生效：抵消了被抢夺美金")) {
                            return;
                        }
                        drawToolkit.changeMoney(-income, "被" + sourceNickName + "抢夺美元");
                        virtualAccManager.addAccountMoneyById(sourceId, income, {
                            showToast: true,
                            toastText: sourceNickName + "抢夺了你的美元",
                            toolkit: drawToolkit,
                        });
                        var words = ["哈哈你的钱归我了",
                            "赚翻了",
                            "你的积蓄，现在归我了。",
                            "辛苦攒的钱，终究留不住。",
                            "你的钱包，真是份不错的礼物。",
                            "防护太差，财富只能归强者。",
                            "别懊恼，这就是弱者的下场。",
                            "努力白费，钱已经到我手上。",
                            "你的小算盘，在我这不堪一击。",
                            "财富换主人，挣扎没有用处。",
                            "多谢你的慷慨资助。",
                            "守不住钱财，就该被夺走。"].randomGet();
                        source.say(words);
                    } else if (sourceAttitude < -40) {
                        if (tryBlockByWhiteFlag("白旗生效：抵消了被抢夺美金")) {
                            return;
                        }
                        drawToolkit.changeMoney(-income, "被" + sourceNickName + "抢夺美元");
                        virtualAccManager.addAccountMoneyById(sourceId, income, {
                            showToast: true,
                            toastText: sourceNickName + "抢夺了你的美元",
                            toolkit: drawToolkit,
                        });
                        income = Math.max(1, Math.floor(Math.max(1, Number(drawToolkit.getEconomyData().money) || 0) / 2));
                        if (tryBlockByWhiteFlag("白旗生效：抵消了额外销毁美金")) {
                            return;
                        }
                        drawToolkit.changeMoney(-income, "被" + sourceNickName + "额外再销毁一半美元");
                        var words = ["早知今日，何必当初", "我说过了我会报仇的", "你这个小人，终究会被我记住", "你这个无耻之徒，我会让你付出代价", "你这个骗子，别想逃脱我的惩罚", "你这个混蛋，我会让你后悔", "你这个坏蛋，我会让你尝到苦果", "你这个恶棍，我会让你付出代价"].randomGet();
                        source.say(words);
                    } else {
                        var words = ["今以旧情相释，吾等一并两清！", "今释君权报厚遇，此一别复无旧恩！", "放公归去已全义，再擒尽忠不容情！ "].randomGet();
                        source.say(words);
                        return;
                    }

                } else {
                    // AI抢AI钱
                    if (!id || !sourceId) {
                        return;
                    }
                    money = victimRuntime
                        ? Math.max(0, Number(victimRuntime.money) || 0)
                        : Math.max(0, Number(virtualAccManager.getVirtualInfo(id, "money")) || 0);
                    income = Math.max(1, Math.floor(money / 2));
                    if (money < 1) {
                        // 他已经是穷光蛋了，抢不了
                        return;
                    }
                    var randNum = Math.random();
                    if (randNum < 0.7) {
                        virtualAccManager.addAccountMoneyById(sourceId, income, {
                            showToast: true,
                            toastText: sourceNickName + "抢夺了" + nickName + "的美元",
                            toolkit: drawToolkit,
                        });
                        virtualAccManager.deductAccountMoneyById(id, income, {
                            showToast: true,
                            toastText: nickName + "被" + sourceNickName + "抢夺了美元",
                            toolkit: drawToolkit,
                        });
                        var words = ["你抢了我的钱！", "你这个小偷！", "我会记住你的！", "下次我不会放过你！", "你这个无耻之徒！", "你抢了我的钱，我要报警！", "你这个骗子！", "你这个混蛋！", "你这个坏蛋！", "你这个恶棍！"].randomGet();
                        victim.say(words);
                    }
                }
            },
        };
        //玩家受到伤害爆金币
        lib.skill.haitu_gallery_dollar_damage_reward = {
            trigger: {
                player: "damageEnd",
            },
            forced: true,
            popup: false,
            charlotte: true,
            priority: 999,
            ruleSkill: true,
            filter(event, player) {
                return event.source && event.source !== player && player == game.me;
            },
            async content(event, trigger, player) {
                const drawToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                const virtualAccManager = lib.virtualAccManager;
                if (!drawToolkit || !virtualAccManager || !trigger || !trigger.source || trigger.source === player) {
                    return;
                }

                const markName = "haitu_virtual_acc_runtime_mark";
                const source = trigger.source;
                const sourceRuntime = source == game.me ? {} : virtualAccManager.getRuntimeVirtualAccountByPlayer(source);
                const sourceMark = source.storage[markName] || {};
                const sourceId = String((sourceRuntime && sourceRuntime.accountId) || sourceMark.id || "").trim();
                const sourceNickName = String((sourceRuntime && sourceRuntime.nickName) || sourceMark.nickName || "无名玩家");
                if (!sourceId) {
                    return;
                }

                const sourceAttitude = Number(virtualAccManager.getVirtualInfo(sourceId, "attitude")) || 0;
                if (sourceAttitude >= 0) {
                    return;
                }

                let robRate = 0;
                let moneyRatio = 0;
                let orbChance = 0;
                if (sourceAttitude < -99) {
                    robRate = 1;
                    moneyRatio = 0.1;
                    orbChance = 0.05;
                } else if (sourceAttitude < -20) {
                    robRate = 0.2;
                    moneyRatio = 0.05;
                } else {
                    robRate = 0.05;
                    moneyRatio = 0.05;
                }

                if (Math.random() < robRate) {
                    const economy = typeof drawToolkit.getEconomyData === "function"
                        ? drawToolkit.getEconomyData()
                        : { money: 0 };
                    const playerMoney = Math.max(0, Math.floor(Number(economy.money) || 0));
                    const stealMoney = Math.max(0, Math.floor(playerMoney * moneyRatio));
                    if (stealMoney > 0) {
                        drawToolkit.changeMoney(-stealMoney, "被" + sourceNickName + "趁伤抢夺美金");
                        virtualAccManager.addAccountMoneyById(sourceId, stealMoney, {
                            showToast: true,
                            toastText: sourceNickName + "抢走了你 " + stealMoney + " 美元",
                            toolkit: drawToolkit,
                        });
                        var words = ["自作孽不可活!", "树敌三千这就是下场!"];
                        trigger.source.say(words.randomGet());
                    }
                }

                if (orbChance > 0 && Math.random() < orbChance) {
                    const economy = typeof drawToolkit.getEconomyData === "function"
                        ? drawToolkit.getEconomyData()
                        : { shishibz: 0 };
                    const playerOrbs = Math.max(0, Math.floor(Number(economy.shishibz) || 0));
                    if (playerOrbs > 0) {
                        drawToolkit.changeEpicOrbs(-1, "被" + sourceNickName + "抢走史诗宝珠", true);
                        virtualAccManager.addAccountMoneyById(sourceId, 1000, {
                            showToast: true,
                            toastText: sourceNickName + "抢走你1个史诗宝珠并折现1000美元",
                            toolkit: drawToolkit,
                        });
                        var words = ["活该!", "这就是惹我的下场!"];
                        trigger.source.say(words.randomGet());
                    }
                }
            },
        };
        //游戏开始时检测场上虚拟账号对玩家的态度,如果该虚拟账号对玩家的好感度过低且是玩家的队友,进入混乱状态
        lib.skill.haitu_gallery_dollar_social_chaos = {
            trigger: {
                global: "phaseBefore",
                player: "enterGame",
            },
            filter: function (event, player) {
                if (game.me === player) return false;
                return (event.name != "phase" || game.phaseNumber == 0);
            },
            forced: true,
            popup: false,
            charlotte: true,
            priority: 999,
            ruleSkill: true,
            content: function (event, trigger, player) {
                const drawToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                const virtualAccManager = lib.virtualAccManager;
                if (!virtualAccManager || !player || player === game.me) {
                    return;
                }

                const checkedKey = "haitu_gallery_dollar_social_chaos_checked";
                if (player.storage[checkedKey]) {
                    return;
                }
                player.storage[checkedKey] = true;

                const me = game.me;
                const isTeammate = typeof player.isFriendOf === "function"
                    ? player.isFriendOf(me)
                    : (typeof me?.isFriendOf === "function"
                        ? me.isFriendOf(player)
                        : !!(me && player.side && me.side && player.side === me.side));
                if (!isTeammate) {
                    return;
                }

                const markName = "haitu_virtual_acc_runtime_mark";
                const runtime = virtualAccManager.getRuntimeVirtualAccountByPlayer(player);
                const mark = player.storage[markName] || {};
                const accountId = String((runtime && runtime.accountId) || mark.id || "").trim();
                const nickName = String((runtime && runtime.nickName) || mark.nickName || get.translation(player) || "无名玩家");
                if (!accountId) {
                    return;
                }

                const attitude = Number(virtualAccManager.getVirtualInfo(accountId, "attitude")) || 0;
                let chaosRate = 0;
                if (attitude <= -99) {
                    chaosRate = 1;
                } else if (attitude < -40) {
                    chaosRate = 0.2;
                } else if (attitude < -20) {
                    chaosRate = 0.1;
                } else if (attitude < 0) {
                    chaosRate = 0.05;
                }

                if (!chaosRate || Math.random() >= chaosRate) {
                    return;
                }

                if (typeof player.goMad === "function") {
                    player.goMad();
                } else {
                    player.addSkill("mad");
                }
                if (drawToolkit && typeof drawToolkit.showToast === "function") {
                    drawToolkit.showToast(nickName + " 因对你好感过低而陷入混乱", "", null, "cost");
                }
                if (typeof player.say === "function") {
                    player.say(["别靠近我!", "我受够你了!", "今天就跟你翻脸!", "你给我等着吧我今天就反了!"].randomGet());
                }
            },
        };
        // 添加全局技能
        if (typeof game.addGlobalSkill === "function") {
            game.addGlobalSkill("haitu_gallery_dollar_kill_reward");
            game.addGlobalSkill("haitu_gallery_dollar_rob_reward");
            game.addGlobalSkill("haitu_gallery_dollar_damage_reward");
            game.addGlobalSkill("haitu_gallery_dollar_social_chaos");
            game.addGlobalSkill("haitu_gallery_task_match");
            game.addGlobalSkill("haitu_gallery_task_stats");
        }

        installTaskSkillGainPatch();

        const originalGameOver = game.over;
        game.over = function (result, ...args) {
            const taskMatch = _status.haituTaskMatch;
            if (!_status.video && !_status.connectMode && taskMatch && !taskMatch.completed) {
                taskMatch.completed = true;
                const taskCharacters = Array.isArray(taskMatch.characters) ? taskMatch.characters : [];
                const usedLegend = taskCharacters.some(name => typeof toolkit.getRarity === "function" && toolkit.getRarity(name) === "legend");
                try {
                    toolkit.taskSystem.recordMatch({
                        ...taskMatch,
                        stats: {
                            wins: result === true ? 1 : 0,
                            legendLoss: result === false && usedLegend ? 1 : 0,
                            peacefulGames: Math.max(0, Number(taskMatch.damageDealt) || 0) > 0 ? 0 : 1,
                        },
                    });
                } catch (error) {
                    console.error("美元杀：任务对局进度保存失败", error);
                }
            }
            if (!_status.video && !_status.connectMode && taskMatch && !taskMatch.xpAwarded) {
                taskMatch.xpAwarded = true;
                try { toolkit.gainExperience(10, "完成对局"); } catch (error) { }
            }
            if (!_status.video && !_status.connectMode && taskMatch && !taskMatch.statsRecorded) {
                taskMatch.statsRecorded = true;
                Promise.resolve(toolkit.loadRoleDataFile()).then(() => {
                    toolkit.recordMatchStats({
                        mode: taskMatch.mode ?? lib.config.mode,
                        submode: taskMatch.submode ?? _status.mode,
                        identity: taskMatch.identity ?? game.me?.identity,
                        result,
                        characters: Array.isArray(taskMatch.characters) ? taskMatch.characters : [],
                    });
                }).catch(error => console.error("美元杀：对局统计保存失败", error));
            }
            if (!_status.video && !_status.connectMode && !_status.haituDollarSettlementAwarded) {
                _status.haituDollarSettlementAwarded = true;
                toolkit.changeMoney(100, "完成对局");
                if (result === true) {
                    toolkit.changeMoney(60, "胜利奖励");
                }
            }
            if (!_status.video && !_status.connectMode && !_status.haituYuanqiSettlementAwarded && result === true && _status.haituYuanqiActive && game.me) {
                _status.haituYuanqiSettlementAwarded = true;
                const yuanqiList = Array.isArray(lib.config.haituYuanqiList) ? lib.config.haituYuanqiList : [];
                const yuanqiSkills = yuanqiList.filter(id => game.me.hasSkill(id));
                if (yuanqiSkills.length > 0) {
                    toolkit.changeMoney(yuanqiSkills.length * 20, "本源星河天赋奖励");
                }
            }
            if (!_status.video && !_status.connectMode && !_status.haituXingheshaSettlementAwarded && _status.haituYuanqiActive && game.me) {
                _status.haituXingheshaSettlementAwarded = true;
                const xingheYuanqiList = Array.isArray(lib.config.haituYuanqiList) ? lib.config.haituYuanqiList : [];
                const xingheTalentCount = xingheYuanqiList.filter(id => game.me.hasSkill(id)).length;
                if (xingheTalentCount > 0 && typeof toolkit.changeXinghesha === "function") {
                    toolkit.changeXinghesha(xingheTalentCount * 20, "本源星河天赋奖励");
                }
            }
            virtualAccManager.settleMatchRuntime(result, toolkit);
            if (!_status.video && !_status.connectMode && !_status.haituSocialSettlementAwarded) {
                _status.haituSocialSettlementAwarded = true;
                Promise.resolve(virtualAccManager.loadData()).then(() => {
                    if (typeof virtualAccManager.getBondedSettlementRewards !== "function") {
                        return;
                    }
                    const rewards = virtualAccManager.getBondedSettlementRewards();
                    if (!Array.isArray(rewards) || !rewards.length) {
                        return;
                    }
                    const boxLabelMap = {
                        junk: "普通箱",
                        rare: "稀有箱",
                        epic: "史诗箱",
                        legend: "传说箱",
                    };
                    const summary = {
                        money: 0,
                        orbs: 0,
                        boxes: { junk: 0, rare: 0, epic: 0, legend: 0 },
                        fragments: {},
                        items: {},
                    };
                    rewards.forEach(entry => {
                        const reward = entry && entry.reward && typeof entry.reward === "object" ? entry.reward : null;
                        if (!reward) {
                            return;
                        }
                        const nickName = entry.nickName || entry.accountId || "结识账号";
                        const amount = Math.max(1, Math.floor(Number(reward.amount) || 1));

                        if (reward.type === "money") {
                            toolkit.changeMoney(amount, "结识产出(" + nickName + ")", false);
                            summary.money += amount;
                            return;
                        }

                        if (reward.type === "resource" && reward.id === "shishibz") {
                            toolkit.changeEpicOrbs(amount, "结识产出(" + nickName + ")", false);
                            summary.orbs += amount;
                            return;
                        }

                        if (reward.type === "selectBox") {
                            if (typeof toolkit.grantSelectBoxReward === "function") {
                                const boxKey = reward.box || "junk";
                                const grantResult = toolkit.grantSelectBoxReward(boxKey, amount, "");
                                if (grantResult && grantResult.success) {
                                    summary.boxes[boxKey] = (summary.boxes[boxKey] || 0) + amount;
                                }
                            }
                            return;
                        }

                        if (reward.type === "general") {
                            const target = String(reward.target || "").trim();
                            if (target && typeof toolkit.grantCharacterFragment === "function") {
                                const fragmentResult = toolkit.grantCharacterFragment(target, amount);
                                if (fragmentResult && fragmentResult.success) {
                                    summary.fragments[target] = (summary.fragments[target] || 0) + amount;
                                }
                            }
                            return;
                        }

                        if (typeof reward.id === "string" && reward.id) {
                            const tryItem = toolkit.addNewItem(reward.id, amount, { showRewardToast: false });
                            if (!tryItem || !tryItem.success) {
                                return;
                            }
                            summary.items[reward.id] = (summary.items[reward.id] || 0) + amount;
                        }
                    });

                    const parts = [];
                    if (summary.money > 0) {
                        parts.push("美金x" + summary.money);
                    }
                    if (summary.orbs > 0) {
                        parts.push("宝珠x" + summary.orbs);
                    }
                    ["junk", "rare", "epic", "legend"].forEach(key => {
                        const count = Math.max(0, Math.floor(Number(summary.boxes[key]) || 0));
                        if (!count) {
                            return;
                        }
                        parts.push((boxLabelMap[key] || "宝箱") + "x" + count);
                    });
                    Object.keys(summary.fragments).forEach(characterId => {
                        const count = Math.max(0, Math.floor(Number(summary.fragments[characterId]) || 0));
                        if (!count) {
                            return;
                        }
                        parts.push((get.translation(characterId) || characterId) + "碎片x" + count);
                    });
                    Object.keys(summary.items).forEach(itemId => {
                        const count = Math.max(0, Math.floor(Number(summary.items[itemId]) || 0));
                        if (!count) {
                            return;
                        }
                        const label = toolkit.inventoryItemMeta && toolkit.inventoryItemMeta[itemId]
                            ? (toolkit.inventoryItemMeta[itemId].label || itemId)
                            : itemId;
                        parts.push(label + "x" + count);
                    });

                    if (parts.length && typeof toolkit.showToast === "function") {
                        toolkit.showToast("本局结识产出：" + parts.join("、"), "", null, "gain");
                    }
                }).catch(error => {
                    console.error("美元杀：结识产出结算失败", error);
                });
            }
            const rate = Math.random();
            if (rate < 1) {
                var items = ["dongwuyuanmenpiao", "wanjufeidao", "xiangmudangaogun", "quantao", "beiji", "qiangxierunhuayou", "chuanpudezhaopian", "xingyunzidan", "hefan", "dazhan", "hongtao6", "gongfumiji", "ak47", "erguotou", "shengxunyu", "doufu", "changpu", "yugang", "shaizi", "pingguo", "wanglunxiezhenji", "wanjugudingdao", "paojiuwushisan", "erqiaotu", "lazhu", "tuoluo", "wuhaosanmingzhi", "zhougongjiemeng", "shuangji", "caozeixiezhenji", "fuduji", "xiniujiao", "mp3"].randomGet();
                toolkit.addNewItem(items);
            }
            if (!_status.video && !_status.connectMode && !_status.haituStockAutoSellDone && game.stockMarket && game.me) {
                _status.haituStockAutoSellDone = true;
                const autoSellResult = game.stockMarket.sellAllForPlayer(game.me);
                if (autoSellResult.shares > 0 && typeof toolkit.showToast === "function") {
                    toolkit.showToast("自动清仓：卖出 " + autoSellResult.shares + " 股，套现 $" + autoSellResult.revenue, "", null, "gain");
                }
            }
            if (!_status.video && !_status.connectMode && result === true && game.scene === "剧院" && game.me && !_status.haituTheaterWinAwarded &&
                game.me.storage && game.me.storage.haitu_theater_is_unreal === true) {
                _status.haituTheaterWinAwarded = true;
                try { toolkit.changeHuanyanfen(30, "剧院·获得胜利", true); } catch (error) { }
            }
            const settleResult = originalGameOver.call(this, result, ...args);
            if (game.haituStockMonitor) {
                clearInterval(game.haituStockMonitor);
                game.haituStockMonitor = null;
            }
            game.changjing = false;
            game.scene = "";
            game.stockMarket = null;
            if (game.haituStockFloatButton && typeof game.haituStockFloatButton.remove === "function") game.haituStockFloatButton.remove();
            game.haituStockFloatButton = null;
            _status.haituYuanqiActive = false;
            return settleResult;
        };

        const originalCreateControl = ui.create.control;
        ui.create.control = function (...args) {
            if (args[0] === "更换") {
                const callbackIndex = args.findLastIndex(item => typeof item === "function");
                if (callbackIndex >= 0) {
                    const originalCallback = args[callbackIndex];
                    args[callbackIndex] = function (...callbackArgs) {
                        const freeChooseOpen = ui.cheat2 && ui.cheat2.dialog === _status.event.dialog;
                        if (!freeChooseOpen) {
                            toolkit.changeMoney(-5, "使用换将卡");
                        }
                        return originalCallback.apply(this, callbackArgs);
                    };
                }
            }
            return originalCreateControl.apply(this, args);
        };

        const originalChangeCoin = game.changeCoin;
        game.changeCoin = function (amount, ...args) {
            const result = typeof originalChangeCoin === "function"
                ? originalChangeCoin.call(this, amount, ...args)
                : undefined;
            if (amount === -3 && _status.event && _status.event.name === "gameDraw") {
                toolkit.changeMoney(-1, "使用手气卡");
            }
            return result;
        };

        for (const handlerName of ["swap", "dieswap2"]) {
            const originalHandler = ui.click && ui.click[handlerName];
            if (typeof originalHandler !== "function") {
                continue;
            }
            ui.click[handlerName] = function (...args) {
                toolkit.changeMoney(-50, "换人/更换操作者");
                return originalHandler.apply(this, args);
            };
        }

        const cheatEventName = lib.config.touchscreen ? "touchend" : "click";
        document.addEventListener(cheatEventName, event => {
            const button = event.target && event.target.closest
                ? event.target.closest(".menubutton.round.highlight")
                : null;
            if (!button || button.textContent.trim() !== "作" || !button.classList.contains("glowing")) {
                return;
            }
            const page = button.parentNode && button.parentNode.querySelector
                ? button.parentNode.querySelector(".menu-sym")
                : null;
            const selectedAction = page && page.querySelector(".menu-cheat .selectedx");
            const isSwapOperator = selectedAction && selectedAction.textContent.trim() === "换人";
            toolkit.changeMoney(isSwapOperator ? -50 : -100, isSwapOperator ? "换人/更换操作者" : "作弊");
        }, true);
    };

    const createDiv = (className, parent, text, richText = false) => {
        // ui.create.div only recognizes a few parent tags; buttons are not included.
        const node = ui.create.div(className);
        if (parent) parent.appendChild(node);
        if (text !== undefined) {
            if (richText) {
                setRichText(node, text);
            } else {
                node.textContent = text;
            }
        }
        return node;
    };

    const decodeRichText = value => {
        if (value === undefined || value === null) return "";
        let text = String(value);
        if (text.includes("&lt;") || text.includes("&gt;") || text.includes("&amp;")) {
            const textarea = document.createElement("textarea");
            textarea.innerHTML = text;
            text = textarea.value;
        }
        return text.replace(/\r?\n/g, "<br>");
    };

    const setRichText = (node, value) => {
        node.innerHTML = decodeRichText(value);
    };

    const getSavedCharacterNames = () => {
        const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
        const saved = toolkit && typeof toolkit.getSaved === "function" ? toolkit.getSaved() : [];
        const names = saved.filter(name => {
            if (typeof name !== "string") return false;
            if (typeof toolkit.isForbiddenPoolCharacter === "function" && toolkit.isForbiddenPoolCharacter(name)) {
                return false;
            }
            return !get.character(name).isNull;
        });
        return Array.from(new Set(names));
    };

    const normalizeCharacterNameList = list => {
        if (!Array.isArray(list)) {
            return [];
        }
        const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
        const names = [];
        for (const name of list) {
            if (typeof name !== "string" || names.includes(name)) {
                continue;
            }
            try {
                if (typeof toolkit.isForbiddenPoolCharacter === "function" && toolkit.isForbiddenPoolCharacter(name)) {
                    continue;
                }
                if (!get.character(name).isNull) {
                    names.push(name);
                }
            } catch (error) {
                // Ignore invalid character keys.
            }
        }
        return names;
    };

    const getNewCharacterNames = () => {
        const saved = game.getExtensionConfig("美元杀", "haitu_drawNewCharacters");
        if (saved instanceof Map) {
            return normalizeCharacterNameList(Array.from(saved.keys()));
        }
        if (Array.isArray(saved)) {
            return normalizeCharacterNameList(saved);
        }
        return [];
    };

    const saveNewCharacterNames = names => {
        const normalized = normalizeCharacterNameList(names);
        game.saveExtensionConfig("美元杀", "haitu_drawNewCharacters", normalized);
        return normalized;
    };

    const getPackName = pack => {
        const translated = lib.translate[pack + "_character_config"] || lib.translate[pack];
        if (translated) return translated;
        return pack.replace(/^mode_extension_/, "").replace(/^mode_/, "") || "其他武将";
    };

    const getCharacterPack = name => {
        const packs = lib.characterPack || {};
        for (const pack of Object.keys(packs)) {
            const packInfo = packs[pack];
            if (!packInfo) continue;
            const characters = packInfo.character && !packInfo[name] ? packInfo.character : packInfo;
            if (Object.prototype.hasOwnProperty.call(characters, name)) {
                return { id: pack, name: getPackName(pack) };
            }
        }
        return { id: "haitu_gallery_unknown", name: "其他武将" };
    };

    const getTranslatedValue = (value, fallback) => {
        if (Array.isArray(value)) {
            return value.map(item => getTranslatedValue(item, item)).join("/");
        }
        if (!value) return fallback;
        const translated = get.translation(value);
        return translated && translated !== value ? translated : fallback || value;
    };

    const formatHp = name => {
        const hpInfo = get.character(name, 2);
        if (hpInfo === undefined || hpInfo === null) return "未知";
        const formatValue = value => value === Infinity ? "∞" : String(value);
        try {
            const hp = get.infoHp(hpInfo);
            const maxHp = get.infoMaxHp(hpInfo);
            if (hp === undefined || maxHp === undefined) return formatValue(hpInfo);
            return hp === maxHp ? formatValue(maxHp) : formatValue(hp) + "/" + formatValue(maxHp);
        } catch (error) {
            return formatValue(hpInfo);
        }
    };

    const getSkillDescription = skill => {
        try {
            return get.skillInfoTranslation(skill, null, false) || lib.translate[skill + "_info"] || "暂无技能描述";
        } catch (error) {
            return lib.translate[skill + "_info"] || "暂无技能描述";
        }
    };

    const rarityMetaMap = {
        legend: { key: "legend", label: "传说" },
        epic: { key: "epic", label: "史诗" },
        rare: { key: "rare", label: "精品" },
        junk: { key: "junk", label: "普通" },
    };

    const getCharacterRarity = name => {
        const rank = lib.rank || {};
        const rarity = rank.rarity;
        if (!rarity || typeof rarity !== "object") {
            return rarityMetaMap.junk;
        }
        for (const key of ["legend", "epic", "rare", "junk"]) {
            const list = rarity[key];
            if (Array.isArray(list) && list.includes(name)) {
                return rarityMetaMap[key];
            }
        }
        return rarityMetaMap.junk;
    };

    const getCharacterRecord = name => {
        const info = get.character(name);
        const sex = info.sex || get.character(name, 0);
        const group = info.group || get.character(name, 1);
        const skills = info.skills || get.character(name, 3) || [];
        const rarity = getCharacterRarity(name);
        return {
            id: name,
            name: get.translation(name) || name,
            sex: getTranslatedValue(sex, sex === "female" ? "女" : sex === "male" ? "男" : "未知"),
            group: getTranslatedValue(group, group || "未知"),
            hp: formatHp(name),
            pack: getCharacterPack(name),
            rarity,
            skills: Array.from(new Set(skills)).filter(skill => lib.translate[skill]),
        };
    };

    function installHaituCharacterTooltip() {
        if (typeof document === "undefined" || window.__haituCharacterTooltipInstalled) return;
        window.__haituCharacterTooltipInstalled = true;
        const selector = ".haitu-mercenary-card[data-character-id], .haitu-select-character-card[data-character-id], .haitu-gallery-ban-card[data-character-id], .haitu-stats-character[data-character-id], .button.character[data-character-id]";
        const plain = value => {
            if (typeof value !== "string") return "";
            try {
                const text = typeof get.plainText === "function" ? get.plainText(value) : value.replace(/<[^>]+>/g, "");
                return String(text || "").replace(/\s+/g, " ").trim();
            } catch (error) {
                return value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
            }
        };
        const tooltip = document.createElement("div");
        tooltip.className = "haitu-char-tooltip";
        tooltip.setAttribute("role", "tooltip");
        tooltip.style.display = "none";
        document.body.appendChild(tooltip);
        let activeCard = null;
        let hideTimer = 0;
        let touchTimer = 0;
        let touchStartX = 0;
        let touchStartY = 0;
        let touchCard = null;
        let suppressClickUntil = 0;

        const getCard = target => target && target.closest ? target.closest(selector) : null;
        const extraBaseSkills = {
            haitu_firefly: ["jd_jianwo"],
            haitu_Elis: ["jd_jianwo"],
        };
        const getCharacterInfo = id => {
            const raw = lib.character && lib.character[id];
            if (raw) return raw;
            try { return get.character(id); } catch (error) { return null; }
        };
        const render = id => {
            const info = getCharacterInfo(id);
            if (!info) return false;
            const name = plain(get.translation(id)) || id;
            const sexValue = info[0] || info.sex || "";
            const sexMap = { male: "男", female: "女", double: "双" };
            const sex = plain(lib.translate && lib.translate[sexValue]) || sexMap[sexValue] || sexValue || "未知";
            const groupValue = info[1] || info.group || "";
            const group = plain(get.translation(groupValue)) || plain(lib.translate && lib.translate[groupValue]) || groupValue || "未知";
            const hpValue = info[2] !== undefined ? info[2] : info.hp;
            const hp = hpValue !== undefined && hpValue !== null ? String(hpValue) : "?";
            const skills = Array.isArray(info[3]) ? info[3] : (Array.isArray(info.skills) ? info.skills : []);
            tooltip.textContent = "";
            const head = document.createElement("div");
            head.className = "haitu-char-tooltip-head";
            const nameNode = document.createElement("div");
            nameNode.className = "haitu-char-tooltip-name";
            nameNode.textContent = name;
            head.appendChild(nameNode);
            const meta = document.createElement("div");
            meta.className = "haitu-char-tooltip-meta";
            for (const text of ["体力 " + hp, "性别 " + sex, "势力 " + group]) {
                const badge = document.createElement("span");
                badge.className = "haitu-char-tooltip-badge";
                badge.textContent = text;
                meta.appendChild(badge);
            }
            head.appendChild(meta);
            tooltip.appendChild(head);
            const list = document.createElement("div");
            list.className = "haitu-char-tooltip-skills";
            const baseSkillIds = Array.from(new Set([
                ...skills.filter(skill => typeof skill === "string" && skill),
                ...(extraBaseSkills[id] || []),
            ]));
            const baseSkillSet = new Set(baseSkillIds);
            const baseSkillNames = new Set(baseSkillIds.map(skill => plain(get.translation(skill)) || skill));
            const seenSkills = new Set();
            const appendSkill = (skillId, parentId, derived) => {
                if (!skillId || typeof skillId !== "string" || seenSkills.has(skillId)) return;
                if (derived && baseSkillSet.has(skillId)) return;
                const label = plain(get.translation(skillId)) || skillId;
                if (derived && baseSkillNames.has(label)) return;
                seenSkills.add(skillId);
                const row = document.createElement("div");
                row.className = "haitu-char-tooltip-skill" + (derived ? " haitu-char-tooltip-skill-derived" : "");
                const skillName = document.createElement("div");
                skillName.className = "haitu-char-tooltip-skill-name";
                if (derived) {
                    const tag = document.createElement("span");
                    tag.className = "haitu-char-tooltip-skill-tag";
                    tag.textContent = "衍生";
                    skillName.appendChild(tag);
                }
                skillName.appendChild(document.createTextNode("【" + label + "】"));
                row.appendChild(skillName);
                const description = document.createElement("div");
                description.className = "haitu-char-tooltip-skill-desc";
                let desc = plain((lib.translate && lib.translate[skillId + "_info"]) || "");
                if (!desc) desc = parentId ? "随【" + (plain(get.translation(parentId)) || parentId) + "】触发。" : "暂无技能描述";
                description.textContent = desc;
                row.appendChild(description);
                list.appendChild(row);
            };
            if (!baseSkillIds.length) {
                const empty = document.createElement("div");
                empty.className = "haitu-char-tooltip-empty";
                empty.textContent = "无技能";
                list.appendChild(empty);
            } else {
                for (const skill of baseSkillIds) {
                    appendSkill(skill, "", false);
                    const skillInfo = (lib.skill && lib.skill[skill]) || {};
                    const derivedIds = [];
                    if (skillInfo.subSkill && typeof skillInfo.subSkill === "object") {
                        for (const subKey of Object.keys(skillInfo.subSkill)) {
                            const subId = skill + "_" + subKey;
                            if (lib.skill && lib.skill[subId]) derivedIds.push(subId);
                        }
                    }
                    const groups = Array.isArray(skillInfo.group) ? skillInfo.group : (skillInfo.group ? [skillInfo.group] : []);
                    for (const groupId of groups) {
                        if (typeof groupId !== "string" || !groupId || !lib.skill || !lib.skill[groupId]) continue;
                        const label = plain(get.translation(groupId));
                        if (!label || label === groupId) continue;
                        derivedIds.push(groupId);
                    }
                    for (const derivedId of derivedIds) appendSkill(derivedId, skill, true);
                }
            }
            tooltip.appendChild(list);
            return true;
        };
        const position = card => {
            const rect = card.getBoundingClientRect();
            const vw = window.innerWidth || 1280;
            const vh = window.innerHeight || 720;
            tooltip.classList.toggle("touch", vw <= 720);
            tooltip.style.display = "block";
            tooltip.style.visibility = "hidden";
            const tw = tooltip.offsetWidth;
            const th = tooltip.offsetHeight;
            const gap = 12;
            let left;
            let top;
            if (vw <= 720) {
                left = Math.max(8, Math.min(vw - tw - 8, rect.left + rect.width / 2 - tw / 2));
                top = rect.top - th - gap;
                if (top < 8) top = Math.min(vh - th - 8, rect.bottom + gap);
            } else {
                left = rect.right + gap;
                if (left + tw > vw - 8) left = rect.left - tw - gap;
                left = Math.max(8, Math.min(vw - tw - 8, left));
                top = Math.max(8, Math.min(vh - th - 8, rect.top + rect.height / 2 - th / 2));
            }
            tooltip.style.left = left + "px";
            tooltip.style.top = top + "px";
            tooltip.style.visibility = "visible";
        };
        const show = (card, touch) => {
            const id = card.getAttribute("data-character-id") || card.link;
            if (!id || !render(id)) return;
            clearTimeout(hideTimer);
            activeCard = card;
            position(card);
            if (touch) tooltip.classList.add("touch");
        };
        const hide = () => {
            clearTimeout(hideTimer);
            tooltip.style.display = "none";
            tooltip.classList.remove("touch");
            activeCard = null;
        };
        document.addEventListener("mouseover", event => {
            const card = getCard(event.target);
            if (!card || card === activeCard || Date.now() < suppressClickUntil) return;
            show(card, false);
        }, true);
        document.addEventListener("mouseout", event => {
            const card = getCard(event.target);
            if (!card || card !== activeCard) return;
            if (event.relatedTarget && card.contains(event.relatedTarget)) return;
            hide();
        }, true);
        document.addEventListener("scroll", event => {
            if (event.target === tooltip || tooltip.contains(event.target)) return;
            hide();
        }, true);
        document.addEventListener("wheel", event => {
            if (!activeCard || tooltip.style.display === "none") return;
            const list = tooltip.querySelector(".haitu-char-tooltip-skills");
            if (!list || list.scrollHeight <= list.clientHeight) return;
            const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
            list.scrollTop += delta;
            event.preventDefault();
        }, { passive: false, capture: true });
        document.addEventListener("pointerdown", event => {
            const card = getCard(event.target);
            if (!card && !tooltip.contains(event.target)) {
                tooltip.style.display = "none";
                activeCard = null;
            }
        }, true);
        document.addEventListener("touchstart", event => {
            if (tooltip.contains(event.target)) return;
            const card = getCard(event.target);
            if (!card) {
                tooltip.style.display = "none";
                activeCard = null;
                return;
            }
            clearTimeout(touchTimer);
            touchCard = card;
            const touch = event.touches && event.touches[0];
            touchStartX = touch ? touch.clientX : 0;
            touchStartY = touch ? touch.clientY : 0;
            touchTimer = setTimeout(() => {
                if (!touchCard) return;
                show(touchCard, true);
                suppressClickUntil = Date.now() + 900;
            }, 420);
        }, { passive: true });
        document.addEventListener("touchmove", event => {
            const touch = event.touches && event.touches[0];
            if (!touch) return;
            if (Math.abs(touch.clientX - touchStartX) + Math.abs(touch.clientY - touchStartY) > 12) {
                clearTimeout(touchTimer);
                touchCard = null;
            }
        }, { passive: true });
        const endTouch = () => {
            clearTimeout(touchTimer);
            if (Date.now() < suppressClickUntil) {
                const block = event => {
                    event.preventDefault();
                    event.stopPropagation();
                    document.removeEventListener("click", block, true);
                };
                document.addEventListener("click", block, true);
                setTimeout(() => document.removeEventListener("click", block, true), 60);
            }
            touchCard = null;
        };
        document.addEventListener("touchend", endTouch, true);
        document.addEventListener("touchcancel", () => { clearTimeout(touchTimer); touchCard = null; }, true);
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                tooltip.style.display = "none";
                activeCard = null;
            }
        });
    }

    function installHaituWangyanClones() {
        const pairs = [
            ["sanku", "haitu_sp_sanku"],
            ["yangkuang", "haitu_sp_yangkuang"],
            ["cihuang", "haitu_sp_cihuang"],
        ];
        for (const [source, target] of pairs) {
            if (!lib.skill || !lib.skill[source]) continue;
            if (!lib.skill[target]) lib.skill[target] = Object.assign({}, lib.skill[source]);
            for (const key of Object.keys(lib.translate || {})) {
                if (key === source || key.startsWith(source + "_")) {
                    lib.translate[target + key.slice(source.length)] = lib.translate[key];
                }
            }
            if (!lib.translate) lib.translate = {};
            lib.translate[target] = lib.translate[source] || target;
            if (lib.dynamicTranslate && !lib.dynamicTranslate[target]) {
                const dynamicSource = lib.dynamicTranslate[source];
                lib.dynamicTranslate[target] = player => {
                    try {
                        if (typeof dynamicSource === "function") return dynamicSource(player);
                    } catch (error) { }
                    return (lib.translate && (lib.translate[source + "_info"] || lib.translate[source])) || "";
                };
            }
        }
    }

    const HAITU_BOOK_CATALOG = [
        { id: "shanhai", title: "山海降临之魔法觉醒", short: "山海降临", author: "同人小说", era: "", category: "原创", file: "extension/美元杀/book/山海降临之魔法觉醒.txt", price: 10, chapters: 19, chars: 125093, color: "#6a3dff", style: "modern", description: "一觉睡了五十年，醒来时山海已经降临，魔法也随之觉醒。" },
        { id: "sanguo", title: "三国演义", short: "三国演义", author: "罗贯中", era: "明", category: "名著", file: "extension/美元杀/book/sanguo.txt", price: 20, chapters: 120, chars: 590968, color: "#8c2a1e", description: "东汉末年群雄并起，桃园结义、赤壁鏖兵，直到三分归晋。" },
        { id: "xiyou", title: "西游记", short: "西游记", author: "吴承恩", era: "明", category: "名著", file: "extension/美元杀/book/xiyou.txt", price: 20, chapters: 100, chars: 714564, color: "#b86a1c", description: "石猴出世、大闹天宫，师徒四人历经八十一难西天取经。" },
        { id: "shuihu", title: "水浒传", short: "水浒传", author: "施耐庵", era: "明", category: "名著", file: "extension/美元杀/book/shuihu.txt", price: 20, chapters: 71, chars: 521251, color: "#2f4a6e", description: "洪太尉误走妖魔，一百单八将陆续聚义梁山泊（七十回本）。" },
        { id: "honglou", title: "红楼梦", short: "红楼梦", author: "曹雪芹", era: "清", category: "名著", file: "extension/美元杀/book/honglou.txt", price: 20, chapters: 120, chars: 853572, color: "#a3324e", description: "贾府由盛而衰，宝玉、黛玉、宝钗之间的悲欢离合。" },
        { id: "liaozhai", title: "聊斋志异", short: "聊斋志异", author: "蒲松龄", era: "清", category: "志怪", file: "extension/美元杀/book/liaozhai.txt", price: 15, chapters: 12, chars: 478821, color: "#3c5a3a", description: "狐鬼花妖、奇人异事，一篇篇短小的志怪故事。" },
        { id: "shanhaijing", title: "山海经", short: "山海经", author: "佚名", era: "先秦", category: "志怪", file: "extension/美元杀/book/shanhaijing.txt", price: 8, chapters: 18, chars: 40226, color: "#2e6a6a", description: "山川道里、异兽神祇与远方异国，上古的奇幻地理志。" },
        { id: "sunzi", title: "孙子兵法", short: "孙子兵法", author: "孙武", era: "春秋", category: "经典", file: "extension/美元杀/book/sunzi.txt", price: 5, chapters: 13, chars: 7357, color: "#4a3a2a", description: "“兵者，国之大事。”十三篇，讲计、势、虚实与用间。" },
        { id: "lunyu", title: "论语", short: "论语", author: "孔子弟子及再传弟子", era: "春秋", category: "经典", file: "extension/美元杀/book/lunyu.txt", price: 5, chapters: 20, chars: 22828, color: "#5a4a20", description: "孔子与弟子的言行录，二十篇。" },
        { id: "daodejing", title: "道德经", short: "道德经", author: "老子", era: "春秋", category: "经典", file: "extension/美元杀/book/daodejing.txt", price: 5, chapters: 81, chars: 6524, color: "#1f3c4a", description: "“道可道，非常道。”五千言，八十一章。" },
        { id: "shijing", title: "诗经", short: "诗经", author: "佚名", era: "先秦", category: "诗词", file: "extension/美元杀/book/shijing.txt", price: 8, chapters: 304, chars: 38895, color: "#4f6a2a", description: "风、雅、颂，最早的诗歌总集，一首一页。" },
        { id: "tangshi", title: "唐诗三百首", short: "唐诗三百首", author: "蘅塘退士 编", era: "清", category: "诗词", file: "extension/美元杀/book/tangshi.txt", price: 8, chapters: 320, chars: 23484, color: "#7a4a8a", description: "张九龄、李白、杜甫……唐诗名篇选本，一首一页。" },
    ];

    function installHaituTaskNotifier() {
        if (window.__haituTaskNotifierInstalled) return;
        window.__haituTaskNotifierInstalled = true;
        const seen = new Set();
        let initialized = false;
        let lastRefreshAt = 0;
        let active = false;
        const queue = [];
        let current = null;
        let hideTimer = 0;
        const taskSystem = () => game.haituTaskSystem || lib.haituTaskSystem;
        const ensure = () => {
            let panel = document.getElementById("haitu-task-complete");
            if (!panel) {
                panel = document.createElement("div");
                panel.id = "haitu-task-complete";
                panel.className = "haitu-task-complete";
                panel.innerHTML = '<div class="haitu-task-complete-glow"></div><div class="haitu-task-complete-icon">✓</div><div class="haitu-task-complete-content"><div class="haitu-task-complete-kicker">任务完成</div><div class="haitu-task-complete-name"></div><div class="haitu-task-complete-reward"></div></div><div class="haitu-task-complete-actions"><button type="button" class="haitu-task-complete-go">去领取</button><button type="button" class="haitu-task-complete-close">×</button></div>';
                document.body.appendChild(panel);
                panel.querySelector(".haitu-task-complete-go").addEventListener("click", () => {
                    hide();
                    if (typeof game.haituOpenGallery !== "function") return;
                    game.haituOpenGallery("tasks");
                    setTimeout(() => {
                        const buttons = Array.from(document.querySelectorAll(".haitu-gallery-package-button"));
                        const target = buttons.find(button => String(button.textContent || "").trim() === "任务");
                        if (target) target.click();
                    }, 80);
                });
                panel.querySelector(".haitu-task-complete-close").addEventListener("click", hide);
                panel.addEventListener("click", event => {
                    if (event.target === panel) hide();
                });
            }
            return panel;
        };
        const hide = () => {
            if (!current) return;
            const panel = current.panel;
            clearTimeout(hideTimer);
            panel.classList.remove("show");
            setTimeout(() => {
                if (!panel.classList.contains("show")) panel.remove();
            }, 260);
            current = null;
            active = false;
            setTimeout(showNext, 300);
        };
        const showNext = () => {
            if (active || !queue.length) return;
            active = true;
            const task = queue.shift();
            const panel = ensure();
            panel.querySelector(".haitu-task-complete-name").textContent = task.name;
            panel.querySelector(".haitu-task-complete-reward").textContent = "奖励：" + (task.rewardName || "任务奖励");
            panel.classList.add("show");
            current = { panel, task };
            clearTimeout(hideTimer);
            hideTimer = setTimeout(hide, 6500);
        };
        const scan = () => {
            const system = taskSystem();
            if (!system || typeof system.getSnapshot !== "function") return;
            let snapshot;
            try { snapshot = system.getSnapshot(); } catch (error) { return; }
            if (!snapshot || !Array.isArray(snapshot.tasks)) return;
            if (!initialized) {
                lastRefreshAt = snapshot.refreshAt;
                for (const task of snapshot.tasks) {
                    if (task.complete || task.claimed) seen.add(task.category + ":" + task.id);
                }
                initialized = true;
                return;
            }
            if (lastRefreshAt && snapshot.refreshAt !== lastRefreshAt) {
                for (const key of [...seen]) {
                    if (key.startsWith("daily:") || key.startsWith("privilege:")) seen.delete(key);
                }
            }
            lastRefreshAt = snapshot.refreshAt;
            for (const task of snapshot.tasks) {
                const key = task.category + ":" + task.id;
                if (!task.complete) {
                    seen.delete(key);
                    continue;
                }
                if (task.claimed) {
                    seen.add(key);
                    continue;
                }
                if (!seen.has(key)) {
                    seen.add(key);
                    queue.push(task);
                    if (task.category !== "privilege" && typeof game.haituGainExperience === "function") {
                        try { game.haituGainExperience(task.category === "activity" ? 1000 : 100, task.name); } catch (error) { }
                    }
                }
            }
            if (queue.length) showNext();
        };
        setInterval(() => { if (!document.hidden) scan(); }, 1200);
        scan();
    }

    function installHaituGameLogRecorder() {
        if (window.__haituGameLogInstalled) return;
        if (typeof game.log !== "function") return;
        window.__haituGameLogInstalled = true;
        const buffer = [];
        window.__haituGameLog = buffer;
        const plain = value => {
            try {
                const text = typeof get.plainText === "function" ? get.plainText(value) : String(value || "").replace(/<[^>]+>/g, "");
                return String(text || "").replace(/\s+/g, " ").trim();
            } catch (error) { return ""; }
        };
        const pushLine = line => {
            const text = plain(line);
            if (!text) return;
            const recent = buffer.slice(-30);
            if (!recent.includes(text)) buffer.push(text);
            if (buffer.length > 60) buffer.splice(0, buffer.length - 60);
        };
        const RECENT_LINES = 30;
        const readNodeLines = (node, newestFirst) => {
            if (!node) return [];
            try {
                const kids = node.children || [];
                const count = kids.length;
                if (count) {
                    const from = newestFirst ? 0 : Math.max(0, count - RECENT_LINES);
                    const to = newestFirst ? Math.min(count, RECENT_LINES) : count;
                    const lines = [];
                    for (let i = from; i < to; i++) {
                        const text = String(kids[i].textContent || "").replace(/\s+/g, " ").trim();
                        if (text) lines.push(text);
                    }
                    return lines;
                }
                const all = String(node.textContent || "").split("\n").map(line => line.trim()).filter(Boolean);
                return newestFirst ? all.slice(0, RECENT_LINES) : all.slice(-RECENT_LINES);
            } catch (error) { return []; }
        };
        const syncDomLog = () => {
            for (const node of [ui.sidebar, ui.arenalog]) {
                const lines = readNodeLines(node, node === ui.sidebar);
                if (!lines.length) continue;
                if (node === ui.sidebar) lines.reverse();
                for (const line of lines) pushLine(line);
            }
        };
        let syncTimer = 0;
        const scheduleSyncDomLog = () => {
            if (syncTimer) return;
            syncTimer = setTimeout(() => {
                syncTimer = 0;
                syncDomLog();
            }, 300);
        };
        const original = game.log;
        if (typeof original !== "function") return;
        game.log = function (...args) {
            try {
                const parts = [];
                for (const arg of args) {
                    if (arg === null || arg === undefined) continue;
                    if (typeof arg === "string") {
                        if (arg.startsWith("#") && arg.length > 2) parts.push(get.translation(arg.slice(2)) || arg.slice(2));
                        else parts.push(get.translation(arg) || arg);
                    } else if (typeof arg === "object") {
                        parts.push(get.translation(arg) || "");
                    } else {
                        parts.push(String(arg));
                    }
                }
                pushLine(parts.join(" "));
            } catch (error) { }
            return original.apply(this, args);
        };
        try {
            const observer = new MutationObserver(scheduleSyncDomLog);
            if (ui.sidebar) observer.observe(ui.sidebar, { childList: true, subtree: true, characterData: true });
            if (ui.arenalog) observer.observe(ui.arenalog, { childList: true, subtree: true, characterData: true });
        } catch (error) { }
        syncDomLog();
    }

    function installHaituBookReader() {
        if (window.__haituBookReaderInstalled) return;
        window.__haituBookReaderInstalled = true;
        const bookKey = "extension_美元杀_activityBookOwned";
        const buttonKey = "extension_美元杀_activityBookButton";
        const fontKey = "extension_美元杀_activityBookFontSize";
        const viewKey = "extension_美元杀_activityBookView";
        const bookmarkKey = "extension_美元杀_activityBookmarks";
        let fontSize = Number(lib.config && lib.config[fontKey]) || 18;
        let windowed = !!(lib.config && lib.config[viewKey] === "window");
        let cachedText = "";
        const toolkit = () => game.haituGalleryDraw || lib.haituGalleryDraw;
        const getMoney = () => {
            try {
                const economy = toolkit()?.getEconomyData?.();
                return Math.max(0, Number(economy && economy.money) || 0);
            } catch (error) { return 0; }
        };
        const changeMoney = amount => {
            try { toolkit()?.changeMoney?.(amount, "图书馆", false, false); } catch (error) { }
        };
        const owned = () => {
            if (lib.config && lib.config[bookKey] === true) return true;
            if (lib.config && lib.config["extension_美元杀_worldBookOwned"] === true) {
                lib.config[bookKey] = true;
                try { game.saveConfig?.(bookKey, true); } catch (error) { }
                return true;
            }
            return false;
        };
        const libraryKey = "extension_美元杀_libraryBooks";
        const libraryMap = () => {
            const raw = lib.config && lib.config[libraryKey];
            return raw && typeof raw === "object" ? raw : {};
        };
        const findBook = id => HAITU_BOOK_CATALOG.find(item => item.id === id);
        const ownedBook = id => id === "shanhai" ? owned() : libraryMap()[id] === true;
        const ownedAny = () => HAITU_BOOK_CATALOG.some(item => ownedBook(item.id));
        const textCache = new Map();
        const toast = message => {
            let node = document.getElementById("haitu-book-toast");
            if (!node) {
                node = document.createElement("div");
                node.id = "haitu-book-toast";
                node.className = "haitu-world-toast";
                document.body.appendChild(node);
            }
            node.textContent = message;
            node.classList.add("show");
            clearTimeout(node._timer);
            node._timer = setTimeout(() => node.classList.remove("show"), 1800);
        };
        const readText = async () => {
            if (cachedText) return cachedText;
            const path = "extension/美元杀/book/山海降临之魔法觉醒.txt";
            try {
                if (game.promises && typeof game.promises.readFileAsText === "function") {
                    const text = await game.promises.readFileAsText(path);
                    if (text) { cachedText = String(text); return cachedText; }
                }
            } catch (error) { }
            try {
                const response = await fetch(lib.assetURL + path);
                if (response.ok) { cachedText = await response.text(); return cachedText; }
            } catch (error) { }
            return "";
        };
        let readingStarted = 0;
        let readingTimer = 0;
        let readingRemainder = 0;
        const readingTaskSystem = () => game.haituTaskSystem || lib.haituTaskSystem;
        const flushReading = () => {
            if (!readingStarted) return;
            const now = Date.now();
            if (document.visibilityState === "visible") readingRemainder += now - readingStarted;
            readingStarted = now;
            while (readingRemainder >= 60000) {
                readingRemainder -= 60000;
                try { readingTaskSystem()?.recordCounter?.("readingMinutes", 1); } catch (error) { }
            }
        };
        const startReading = () => {
            if (readingTimer) return;
            readingStarted = Date.now();
            readingTimer = setInterval(flushReading, 10000);
        };
        const stopReading = () => {
            flushReading();
            if (readingTimer) clearInterval(readingTimer);
            readingTimer = 0;
            readingStarted = 0;
        };

        const openReader = async () => {
            if (!owned()) { toast("尚未购买《山海降临之魔法觉醒》。"); return; }
            if (document.getElementById("haitu-book-reader")) return;
            const text = await readText();
            const overlay = document.createElement("div");
            overlay.id = "haitu-book-reader";
            overlay.className = "haitu-book-reader";
            const panel = document.createElement("div");
            panel.className = "haitu-book-reader-panel";
            const top = document.createElement("div");
            top.className = "haitu-book-reader-top";
            const title = document.createElement("div");
            title.className = "haitu-book-reader-title";
            title.textContent = "山海降临之魔法觉醒";
            const select = document.createElement("select");
            select.className = "haitu-book-reader-select";
            const close = document.createElement("button");
            close.type = "button";
            close.className = "haitu-book-reader-close";
            close.textContent = "×";
            const tocButton = document.createElement("button");
            tocButton.type = "button";
            tocButton.className = "haitu-book-reader-tool";
            tocButton.textContent = "目录";
            const bookmarkButton = document.createElement("button");
            bookmarkButton.type = "button";
            bookmarkButton.className = "haitu-book-reader-tool";
            bookmarkButton.textContent = "书签";
            const fontDown = document.createElement("button");
            fontDown.type = "button";
            fontDown.className = "haitu-book-reader-tool";
            fontDown.textContent = "A-";
            const fontUp = document.createElement("button");
            fontUp.type = "button";
            fontUp.className = "haitu-book-reader-tool";
            fontUp.textContent = "A+";
            const viewToggle = document.createElement("button");
            viewToggle.type = "button";
            viewToggle.className = "haitu-book-reader-tool";
            top.append(title, select, tocButton, bookmarkButton, fontDown, fontUp, viewToggle, close);
            const content = document.createElement("div");
            content.className = "haitu-book-reader-content";
            const chapters = [];
            if (!text) {
                const empty = document.createElement("p");
                empty.textContent = "书籍内容读取失败，请检查 book/山海降临之魔法觉醒.txt。";
                content.appendChild(empty);
            } else {
                let chapterIndex = 0;
                for (const raw of String(text).replace(/\r/g, "").split("\n")) {
                    const line = raw.trim();
                    if (!line) continue;
                    if (/^第\s*(?:[0-9]+|[零一二三四五六七八九十百千〇两]+)\s*[章节回卷]\s*(?:[：:]|$)/.test(line)) {
                        const h = document.createElement("h2");
                        h.textContent = line;
                        h.id = "haitu-book-chapter-" + chapterIndex;
                        const option = document.createElement("option");
                        option.value = h.id;
                        option.textContent = line;
                        select.appendChild(option);
                        chapterIndex++;
                        chapters.push({ id: h.id, name: line });
                        content.appendChild(h);
                    } else {
                        const p = document.createElement("p");
                        p.textContent = line;
                        content.appendChild(p);
                    }
                }
                if (!chapterIndex) {
                    const option = document.createElement("option");
                    option.textContent = "正文";
                    select.appendChild(option);
                }
                select.addEventListener("change", () => {
                    const target = document.getElementById(select.value);
                    if (target) target.scrollIntoView({ block: "start", behavior: "smooth" });
                });
            }
            const tocPanel = document.createElement("div");
            tocPanel.className = "haitu-book-toc";
            const tocHead = document.createElement("div");
            tocHead.className = "haitu-book-toc-head";
            tocHead.textContent = "目录";
            const tocList = document.createElement("div");
            tocList.className = "haitu-book-toc-list";
            if (chapters.length) {
                for (const chapter of chapters) {
                    const item = document.createElement("button");
                    item.type = "button";
                    item.className = "haitu-book-toc-item";
                    item.textContent = chapter.name;
                    item.addEventListener("click", () => {
                        document.getElementById(chapter.id)?.scrollIntoView({ block: "start", behavior: "smooth" });
                        tocPanel.classList.remove("open");
                    });
                    tocList.appendChild(item);
                }
            } else {
                const item = document.createElement("div");
                item.className = "haitu-book-toc-empty";
                item.textContent = "正文";
                tocList.appendChild(item);
            }
            tocPanel.append(tocHead, tocList);
            tocButton.addEventListener("click", () => tocPanel.classList.toggle("open"));
            panel.append(top, content, tocPanel);
            overlay.appendChild(panel);
            document.body.appendChild(overlay);
            const applyReaderView = () => {
                overlay.classList.toggle("windowed", windowed);
                panel.classList.toggle("windowed", windowed);
                viewToggle.textContent = windowed ? "全屏" : "窗口";
            };
            const applyReaderFont = () => {
                content.style.fontSize = fontSize + "px";
            };
            fontDown.addEventListener("click", () => {
                fontSize = Math.max(13, fontSize - 1);
                if (lib.config) lib.config[fontKey] = fontSize;
                try { game.saveConfig?.(fontKey, fontSize); } catch (error) { }
                applyReaderFont();
            });
            fontUp.addEventListener("click", () => {
                fontSize = Math.min(26, fontSize + 1);
                if (lib.config) lib.config[fontKey] = fontSize;
                try { game.saveConfig?.(fontKey, fontSize); } catch (error) { }
                applyReaderFont();
            });
            viewToggle.addEventListener("click", () => {
                windowed = !windowed;
                if (lib.config) lib.config[viewKey] = windowed ? "window" : "full";
                try { game.saveConfig?.(viewKey, windowed ? "window" : "full"); } catch (error) { }
                applyReaderView();
            });
            applyReaderView();
            applyReaderFont();
            startReading();
            const closeReader = () => {
                stopReading();
                overlay.remove();
            };
            close.addEventListener("click", closeReader);
            overlay.addEventListener("click", event => { if (event.target === overlay) closeReader(); });
        };
        const readBookFile = async book => {
            if (book.id === "shanhai") return readText();
            if (textCache.has(book.id)) return textCache.get(book.id);
            const text = await readBookFileRaw(book);
            if (text) textCache.set(book.id, text);
            return text;
        };
        const readBookFileRaw = async book => {
            try {
                if (game.promises && typeof game.promises.readFileAsText === "function") {
                    return String(await game.promises.readFileAsText(book.file) || "");
                }
            } catch (error) { }
            try {
                const response = await fetch(lib.assetURL + book.file);
                if (response.ok) return await response.text();
            } catch (error) { }
            return "";
        };

        const openBookPicker = () => {
            if (document.getElementById("haitu-book-picker")) return;
            const overlay = document.createElement("div");
            overlay.id = "haitu-book-picker";
            overlay.className = "haitu-book-picker";
            const panel = document.createElement("div");
            panel.className = "haitu-book-picker-panel";
            const title = document.createElement("div");
            title.className = "haitu-book-picker-title";
            title.textContent = "选择书籍";
            const list = document.createElement("div");
            list.className = "haitu-book-picker-list";
            for (const book of HAITU_BOOK_CATALOG) {
                const item = document.createElement("button");
                item.type = "button";
                item.className = "haitu-book-picker-item";
                const cover = document.createElement("div");
                cover.className = "haitu-book-picker-cover";
                cover.textContent = book.short;
                const info = document.createElement("div");
                info.className = "haitu-book-picker-info";
                const name = document.createElement("div");
                name.className = "haitu-book-picker-name";
                name.textContent = book.title;
                const desc = document.createElement("div");
                desc.className = "haitu-book-picker-desc";
                desc.textContent = book.description + (ownedBook(book.id) ? " · 已购买" : " · 未购买");
                info.append(name, desc);
                item.append(cover, info);
                item.addEventListener("click", () => {
                    if (!ownedBook(book.id)) { toast("请先在图书馆购买这本书。"); return; }
                    overlay.remove();
                    openPaginatedReader(book.id);
                });
                list.appendChild(item);
            }
            const close = document.createElement("button");
            close.type = "button";
            close.className = "haitu-book-picker-close";
            close.textContent = "关闭";
            close.addEventListener("click", () => overlay.remove());
            panel.append(title, list, close);
            overlay.appendChild(panel);
            document.body.appendChild(overlay);
            overlay.addEventListener("click", event => { if (event.target === overlay) overlay.remove(); });
        };

        const openPaginatedReader = async (bookId, readerOptions = {}) => {
            installHaituGameLogRecorder();
            const preview = !!readerOptions.preview;
            if (!preview && !ownedBook(bookId)) { toast("尚未购买这本书。"); return; }
            if (document.getElementById("haitu-book-reader")) return;
            const book = findBook(bookId) || HAITU_BOOK_CATALOG[0];
            const text = await readBookFile(book);
            const overlay = document.createElement("div");
            overlay.id = "haitu-book-reader";
            overlay.className = "haitu-book-reader";
            const panel = document.createElement("div");
            panel.className = "haitu-book-reader-panel";
            const top = document.createElement("div");
            top.className = "haitu-book-reader-top";
            const title = document.createElement("div");
            title.className = "haitu-book-reader-title";
            title.textContent = preview ? book.title + " · 试读" : book.title;
            const select = document.createElement("select");
            select.className = "haitu-book-reader-select";
            const tocButton = document.createElement("button");
            tocButton.type = "button";
            tocButton.className = "haitu-book-reader-tool";
            tocButton.textContent = "目录";
            const bookmarkButton = document.createElement("button");
            bookmarkButton.type = "button";
            bookmarkButton.className = "haitu-book-reader-tool";
            bookmarkButton.textContent = "书签";
            const fontDown = document.createElement("button");
            fontDown.type = "button";
            fontDown.className = "haitu-book-reader-tool";
            fontDown.textContent = "A-";
            const fontUp = document.createElement("button");
            fontUp.type = "button";
            fontUp.className = "haitu-book-reader-tool";
            fontUp.textContent = "A+";
            const viewToggle = document.createElement("button");
            viewToggle.type = "button";
            viewToggle.className = "haitu-book-reader-tool";
            const close = document.createElement("button");
            close.type = "button";
            close.className = "haitu-book-reader-close";
            close.textContent = "×";
            top.append(title, select, tocButton, bookmarkButton, fontDown, fontUp, viewToggle, close);
            const content = document.createElement("div");
            content.className = "haitu-book-reader-content haitu-book-pages";
            const pager = document.createElement("div");
            pager.className = "haitu-book-pager";
            const prev = document.createElement("button");
            prev.type = "button";
            prev.className = "haitu-book-page-button";
            prev.textContent = "上一页";
            const pageLabel = document.createElement("span");
            pageLabel.className = "haitu-book-page-label";
            const next = document.createElement("button");
            next.type = "button";
            next.className = "haitu-book-page-button";
            next.textContent = "下一页";
            pager.append(prev, pageLabel, next);
            const logPanel = document.createElement("div");
            logPanel.className = "haitu-book-reader-log";
            const logHead = document.createElement("div");
            logHead.className = "haitu-book-reader-log-head";
            logHead.textContent = "战况";
            const logBody = document.createElement("div");
            logBody.className = "haitu-book-reader-log-body";
            logPanel.append(logHead, logBody);
            const alert = document.createElement("div");
            alert.className = "haitu-book-reader-alert";
            alert.textContent = "该你了！";
            const tocPanel = document.createElement("div");
            tocPanel.className = "haitu-book-toc";
            const tocHead = document.createElement("div");
            tocHead.className = "haitu-book-toc-head";
            tocHead.textContent = "目录";
            const tocList = document.createElement("div");
            tocList.className = "haitu-book-toc-list";
            tocPanel.append(tocHead, tocList);
            panel.append(top, content, pager, logPanel, alert, tocPanel);
            overlay.appendChild(panel);
            document.body.appendChild(overlay);
            const items = [];
            let chapterIndex = -1;
            let chapterName = "正文";
            if (!text) {
                items.push({ type: "paragraph", text: "书籍内容读取失败，请检查 " + book.file + "。", chapter: 0 });
                items.push({ type: "chapter", text: "正文", chapter: 0 });
            } else {
                for (const raw of String(text).replace(/\r/g, "").split("\n")) {
                    const line = raw.trim();
                    if (!line) continue;
                    const marked = line.startsWith("## ");
                    if (marked || /^第\s*(?:[0-9]+|[零一二三四五六七八九十百千〇两]+)\s*[章节回卷]\s*(?:[：:]|$)/.test(line)) {
                        if (preview && items.some(item => item.type === "chapter")) break;
                        chapterIndex++;
                        chapterName = marked ? line.slice(3).trim() : line;
                        items.push({ type: "chapter", text: chapterName, chapter: chapterIndex });
                    } else {
                        if (chapterIndex < 0) chapterIndex = 0;
                        items.push({ type: "paragraph", text: line, chapter: chapterIndex });
                    }
                }
            }
            if (preview && text) items.push({ type: "paragraph", text: "—— 试读到此结束，购买后可以阅读全书 ——", chapter: Math.max(0, chapterIndex) });
            const chapters = [];
            for (const item of items) {
                if (item.type === "chapter" && !chapters.some(chapter => chapter.index === item.chapter)) {
                    chapters.push({ index: item.chapter, name: item.text });
                }
            }
            if (!chapters.length) chapters.push({ index: 0, name: "正文" });
            for (const chapter of chapters) {
                const option = document.createElement("option");
                option.value = String(chapter.index);
                option.textContent = chapter.name;
                select.appendChild(option);
            }
            for (const chapter of chapters) {
                const item = document.createElement("button");
                item.type = "button";
                item.className = "haitu-book-toc-item";
                item.textContent = chapter.name;
                item.addEventListener("click", () => {
                    showPage(chapterPages.get(chapter.index) || 0);
                    tocPanel.classList.remove("open");
                });
                tocList.appendChild(item);
            }
            tocButton.addEventListener("click", () => tocPanel.classList.toggle("open"));
            let pages = [];
            let pageChapters = [];
            let chapterPages = new Map();
            let currentPage = 0;
            const makePage = () => {
                const page = document.createElement("div");
                page.className = "haitu-book-page";
                page.style.display = "block";
                content.appendChild(page);
                pages.push(page);
                pageChapters.push(0);
                return page;
            };
            const fits = (page, node) => {
                page.appendChild(node);
                const ok = page.scrollHeight <= page.clientHeight - 8;
                if (!ok) page.removeChild(node);
                return ok;
            };
            const mark = (pageIndex, chapter) => {
                if (!pageChapters[pageIndex]) pageChapters[pageIndex] = chapter;
            };
            const renderPages = () => {
                const keepChapter = Number(select.value) || 0;
                const usableWidth = Math.max(280, content.clientWidth - 112);
                const usableHeight = Math.max(220, content.clientHeight - 42);
                const charsPerLine = Math.max(10, Math.floor(usableWidth / (fontSize * 1.18)));
                const maxLines = Math.max(6, Math.floor(usableHeight / (fontSize * 2.08)));
                content.innerHTML = "";
                pages = [];
                pageChapters = [];
                chapterPages = new Map();
                let page = makePage();
                let usedLines = 0;
                let currentChapter = 0;
                const nextPage = () => {
                    page = makePage();
                    usedLines = 0;
                };
                const addParagraph = paragraph => {
                    const text = paragraph.text;
                    const isBreak = /^[—\-*＊·]{2,}$/.test(text.trim());
                    const lines = isBreak ? 1.4 : Math.ceil(text.length / charsPerLine) + 0.55;
                    if (usedLines > 0 && usedLines + lines > maxLines) nextPage();
                    const p = document.createElement("p");
                    p.textContent = text;
                    p.dataset.chapter = String(paragraph.chapter);
                    if (isBreak) p.className = "scene-break";
                    page.appendChild(p);
                    usedLines += lines;
                    mark(pages.length - 1, paragraph.chapter);
                };
                for (const item of items) {
                    if (item.type === "chapter") {
                        currentChapter = item.chapter;
                        if (page.childNodes.length) nextPage();
                        const h = document.createElement("h2");
                        h.textContent = item.text;
                        h.dataset.chapter = String(currentChapter);
                        page.appendChild(h);
                        usedLines += Math.ceil(item.text.length / charsPerLine) + 1.2;
                        mark(pages.length - 1, currentChapter);
                        if (!chapterPages.has(currentChapter)) chapterPages.set(currentChapter, pages.length - 1);
                    } else {
                        currentChapter = item.chapter;
                        addParagraph(item);
                    }
                }
                pageChapters = [];
                chapterPages = new Map();
                pages.forEach((pageNode, index) => {
                    const heading = pageNode.querySelector("h2");
                    const firstParagraph = pageNode.querySelector("p");
                    const chapter = heading ? Number(heading.dataset.chapter) || 0 : Number(firstParagraph && firstParagraph.dataset.chapter) || 0;
                    pageChapters[index] = chapter;
                    if (heading && !chapterPages.has(chapter)) chapterPages.set(chapter, index);
                });
                pages.forEach((pageNode, index) => { pageNode.style.display = index === 0 ? "block" : "none"; });
                currentPage = 0;
                const target = chapterPages.get(keepChapter);
                showPage(target || 0, false);
            };
            const showPage = (index, sync = true) => {
                if (!pages.length) return;
                currentPage = Math.max(0, Math.min(pages.length - 1, Number(index) || 0));
                pages.forEach((page, i) => { page.style.display = i === currentPage ? "block" : "none"; });
                pageLabel.textContent = "第 " + (currentPage + 1) + " / " + pages.length + " 页";
                prev.disabled = currentPage <= 0;
                next.disabled = currentPage >= pages.length - 1;
                const chapter = pageChapters[currentPage] || 0;
                if (sync) select.value = String(chapter);
            };
            prev.addEventListener("click", () => showPage(currentPage - 1));
            next.addEventListener("click", () => showPage(currentPage + 1));
            select.addEventListener("change", () => showPage(chapterPages.get(Number(select.value)) || 0, false));
            const bookmarkMap = () => {
                const raw = lib.config && lib.config[bookmarkKey];
                return raw && typeof raw === "object" ? raw : {};
            };
            bookmarkButton.addEventListener("click", () => {
                const map = bookmarkMap();
                map[book.id] = { page: currentPage, total: pages.length, at: Date.now() };
                if (lib.config) lib.config[bookmarkKey] = map;
                try { game.saveConfig?.(bookmarkKey, map); } catch (error) { }
                toast("已设置书签：第 " + (currentPage + 1) + " 页");
            });
            const applyReaderView = () => {
                overlay.classList.toggle("windowed", windowed);
                panel.classList.toggle("windowed", windowed);
                viewToggle.textContent = windowed ? "全屏" : "窗口";
            };
            const applyReaderFont = () => {
                content.style.fontSize = fontSize + "px";
            };
            fontDown.addEventListener("click", () => {
                fontSize = Math.max(13, fontSize - 1);
                if (lib.config) lib.config[fontKey] = fontSize;
                try { game.saveConfig?.(fontKey, fontSize); } catch (error) { }
                applyReaderFont();
                requestAnimationFrame(renderPages);
            });
            fontUp.addEventListener("click", () => {
                fontSize = Math.min(26, fontSize + 1);
                if (lib.config) lib.config[fontKey] = fontSize;
                try { game.saveConfig?.(fontKey, fontSize); } catch (error) { }
                applyReaderFont();
                requestAnimationFrame(renderPages);
            });
            viewToggle.addEventListener("click", () => {
                windowed = !windowed;
                if (lib.config) lib.config[viewKey] = windowed ? "window" : "full";
                try { game.saveConfig?.(viewKey, windowed ? "window" : "full"); } catch (error) { }
                applyReaderView();
                requestAnimationFrame(renderPages);
            });
            const onKey = event => {
                if (event.key === "ArrowLeft") { event.preventDefault(); showPage(currentPage - 1); }
                if (event.key === "ArrowRight") { event.preventDefault(); showPage(currentPage + 1); }
            };
            window.addEventListener("keydown", onKey);
            let logTimer = 0;
            const refreshLog = () => {
                const readLogLines = node => {
                    try {
                        if (!node || !node.isConnected) return [];
                        const children = Array.from(node.children || []).map(child => String(child.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean);
                        if (children.length) return children;
                        return String(node.textContent || "").split("\n").map(line => line.trim()).filter(Boolean);
                    } catch (error) { return []; }
                };
                const captured = Array.isArray(window.__haituGameLog) ? window.__haituGameLog.slice(-14) : [];
                const chattLines = readLogLines(ui.window && ui.window.chatt ? ui.window.chatt.logBox : null);
                const arenaLines = readLogLines(ui.arenalog);
                const sidebarLines = readLogLines(ui.sidebar);
                let lines = [];
                if (chattLines.length) lines = chattLines.slice(-14);
                else if (arenaLines.length) lines = arenaLines.reverse().slice(-14);
                else if (sidebarLines.length) lines = sidebarLines.reverse().slice(-14);
                else lines = captured.slice(-14);
                logBody.textContent = lines.length ? lines.join("\n") : "当前没有可读取的对局记录";
                let waiting = false;
                try {
                    const evt = _status.event;
                    waiting = !!(game.me && evt && evt.player === game.me && !evt.finished && !evt.forceAuto && !evt.nopointer && (typeof evt.isMine !== "function" || evt.isMine()));
                } catch (error) { }
                alert.style.display = waiting ? "block" : "none";
            };
            logTimer = setInterval(refreshLog, 500);
            refreshLog();
            applyReaderView();
            applyReaderFont();
            renderPages();
            const savedBookmark = preview ? null : bookmarkMap()[book.id];
            const startChapter = Number(readerOptions.chapter);
            if (Number.isInteger(startChapter) && startChapter >= 0 && chapterPages.has(startChapter)) {
                showPage(chapterPages.get(startChapter));
            } else if (savedBookmark && Number.isFinite(Number(savedBookmark.page))) {
                showPage(Number(savedBookmark.page));
            }
            if (preview) bookmarkButton.style.display = "none";
            startReading();
            const closeReader = () => {
                stopReading();
                if (logTimer) clearInterval(logTimer);
                window.removeEventListener("keydown", onKey);
                overlay.remove();
                if (typeof readerOptions.onClose === "function") {
                    try { readerOptions.onClose(); } catch (error) { }
                }
            };
            close.addEventListener("click", closeReader);
            overlay.addEventListener("click", event => { if (event.target === overlay) closeReader(); });
        };

        const openLibrary = () => openLibraryHall({
            books: HAITU_BOOK_CATALOG,
            ownedBook,
            buyBook,
            getMoney,
            readBook: readBookFile,
            openReader: (id, readerOptions) => openPaginatedReader(id, readerOptions),
            bookmark: id => {
                const raw = lib.config && lib.config[bookmarkKey];
                return raw && typeof raw === "object" && raw[id] ? raw[id] : null;
            },
            moneyIcon: lib.assetURL + "extension/美元杀/image/sb.png",
            toast,
        });
        game.haituOpenLibrary = openLibrary;
        lib.haituOpenLibrary = openLibrary;

        const installButton = () => {
            if (!ownedAny() || (window.__haituBookButton && window.__haituBookButton.isConnected)) return;
            const button = document.createElement("button");
            button.type = "button";
            button.className = "haitu-world-book-button";
            button.textContent = "📖";
            button.title = "图书馆藏书";
            const saved = lib.config && lib.config[buttonKey] && typeof lib.config[buttonKey] === "object" ? lib.config[buttonKey] : {};
            const size = 48;
            let x = Number(saved.x), y = Number(saved.y);
            if (!Number.isFinite(x)) x = window.innerWidth - size - 18;
            if (!Number.isFinite(y)) y = window.innerHeight - size - 190;
            x = Math.max(8, Math.min(window.innerWidth - size - 8, x));
            y = Math.max(8, Math.min(window.innerHeight - size - 8, y));
            button.style.left = x + "px";
            button.style.top = y + "px";
            const inMatch = () => !!(game.players && game.players.length) || !!_status.gameStarted;
            const configEnabled = () => {
                try {
                    const value = game.getExtensionConfig ? game.getExtensionConfig("美元杀", "haitu_showBookButton") : undefined;
                    if (value !== undefined) return value !== false;
                } catch (error) { }
                return !lib.config || lib.config["extension_美元杀_haitu_showBookButton"] !== false;
            };
            const updateButtonVisibility = () => {
                if (!button.isConnected) return;
                const display = inMatch() && configEnabled() ? "" : "none";
                if (button.style.display !== display) button.style.display = display;
            };
            document.body.appendChild(button);
            window.__haituBookButton = button;
            updateButtonVisibility();
            window.__haituBookButtonRefresh = updateButtonVisibility;
            setInterval(updateButtonVisibility, 1500);
            let drag = null;
            button.addEventListener("pointerdown", event => {
                event.preventDefault();
                drag = { id: event.pointerId, sx: event.clientX, sy: event.clientY, x, y, moved: 0 };
                button.setPointerCapture?.(event.pointerId);
            });
            window.addEventListener("pointermove", event => {
                if (!drag || event.pointerId !== drag.id) return;
                const dx = event.clientX - drag.sx;
                const dy = event.clientY - drag.sy;
                drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
                x = Math.max(8, Math.min(window.innerWidth - size - 8, drag.x + dx));
                y = Math.max(8, Math.min(window.innerHeight - size - 8, drag.y + dy));
                button.style.left = x + "px";
                button.style.top = y + "px";
            });
            window.addEventListener("pointerup", event => {
                if (!drag || event.pointerId !== drag.id) return;
                const open = drag.moved < 6;
                drag = null;
                const pos = { x: Math.round(x), y: Math.round(y) };
                if (lib.config) lib.config[buttonKey] = pos;
                try { game.saveConfig?.(buttonKey, pos); } catch (error) { }
                if (open) openBookPicker();
            });
            window.addEventListener("resize", () => {
                x = Math.max(8, Math.min(window.innerWidth - size - 8, x));
                y = Math.max(8, Math.min(window.innerHeight - size - 8, y));
                button.style.left = x + "px";
                button.style.top = y + "px";
            });
        };
        const buyBook = (bookId = "shanhai") => {
            const book = findBook(bookId);
            if (!book) return false;
            if (ownedBook(book.id)) return true;
            const price = Number(book.price) || 0;
            if (getMoney() < price) { toast("美元不足，购买《" + book.title + "》需要 " + price + " 美元。"); return false; }
            changeMoney(-price);
            if (book.id === "shanhai") {
                if (lib.config) lib.config[bookKey] = true;
                try { game.saveConfig?.(bookKey, true); } catch (error) { }
            } else {
                const map = { ...libraryMap(), [book.id]: true };
                if (lib.config) lib.config[libraryKey] = map;
                try { game.saveConfig?.(libraryKey, map); } catch (error) { }
            }
            installButton();
            toast("已购买《" + book.title + "》，可在任意模式阅读。");
            return true;
        };
        game.haituBuyBook = buyBook;
        game.haituOpenBook = openPaginatedReader;
        game.haituOpenBookPicker = openBookPicker;
        lib.haituBuyBook = buyBook;
        lib.haituOpenBook = openPaginatedReader;
        lib.haituOpenBookPicker = openBookPicker;
        game.haituLibraryBooks = HAITU_BOOK_CATALOG;
        game.haituOwnedBook = ownedBook;
        if (ownedAny()) installButton();
    }

    function installHaituDrawOrb() {
        if (typeof document === "undefined" || !document.body) return;
        if (window.__haituDrawOrb && window.__haituDrawOrb.isConnected) return;
        const size = 58;
        const key = "extension_美元杀_haituDrawOrbPosition";
        const saved = lib.config && lib.config[key] && typeof lib.config[key] === "object" ? lib.config[key] : {};
        const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
        const defaultX = Math.max(8, window.innerWidth - size - 18);
        const defaultY = Math.max(8, window.innerHeight - size - 128);
        let x = Number.isFinite(Number(saved.x)) ? Number(saved.x) : defaultX;
        let y = Number.isFinite(Number(saved.y)) ? Number(saved.y) : defaultY;
        x = clamp(x, 8, Math.max(8, window.innerWidth - size - 8));
        y = clamp(y, 8, Math.max(8, window.innerHeight - size - 8));
        const orb = document.createElement("div");
        orb.id = "haitu-draw-orb";
        orb.className = "haitu-draw-orb";
        orb.setAttribute("role", "button");
        orb.setAttribute("tabindex", "0");
        orb.setAttribute("aria-label", "美元杀大厅");
        orb.title = "拖动调整位置，点击进入美元杀大厅";
        orb.textContent = "$";
        orb.style.left = x + "px";
        orb.style.top = y + "px";
        document.body.appendChild(orb);
        window.__haituDrawOrb = orb;
        const configEnabled = key => {
            try {
                const value = game.getExtensionConfig ? game.getExtensionConfig("美元杀", key) : undefined;
                if (value !== undefined) return value !== false;
            } catch (error) { }
            return !lib.config || lib.config["extension_美元杀_" + key] !== false;
        };
        const updateButtonVisibility = () => {
            if (!orb.isConnected) return;
            const display = configEnabled("haitu_showGalleryButton") ? "" : "none";
            if (orb.style.display !== display) orb.style.display = display;
        };
        updateButtonVisibility();
        setInterval(updateButtonVisibility, 1500);
        window.__haituDrawOrbRefresh = updateButtonVisibility;
        const savePosition = () => {
            const pos = { x: Math.round(x), y: Math.round(y) };
            if (game && typeof game.saveConfig === "function") game.saveConfig(key, pos);
            if (lib.config) lib.config[key] = pos;
        };
        const open = async () => {
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (toolkit && typeof toolkit.loadRoleDataFile === "function") {
                try { await toolkit.loadRoleDataFile(true); } catch (error) { console.warn("美元杀：图鉴数据加载失败", error); }
            }
            if (typeof game.haituOpenLobby === "function") {
                await game.haituOpenLobby();
                return;
            }
            openGallery("draw");
        };
        let drag = null;
        orb.addEventListener("pointerdown", event => {
            if (event.button !== undefined && event.button !== 0) return;
            event.preventDefault();
            event.stopPropagation();
            drag = { id: event.pointerId, sx: event.clientX, sy: event.clientY, x, y, moved: 0 };
            orb.classList.add("dragging");
            if (orb.setPointerCapture) orb.setPointerCapture(event.pointerId);
        });
        window.addEventListener("pointermove", event => {
            if (!drag || event.pointerId !== drag.id) return;
            const dx = event.clientX - drag.sx;
            const dy = event.clientY - drag.sy;
            drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
            x = clamp(drag.x + dx, 8, Math.max(8, window.innerWidth - size - 8));
            y = clamp(drag.y + dy, 8, Math.max(8, window.innerHeight - size - 8));
            orb.style.left = x + "px";
            orb.style.top = y + "px";
        });
        window.addEventListener("pointerup", event => {
            if (!drag || event.pointerId !== drag.id) return;
            const shouldOpen = drag.moved < 7;
            drag = null;
            orb.classList.remove("dragging");
            if (orb.releasePointerCapture) {
                try { orb.releasePointerCapture(event.pointerId); } catch (error) { }
            }
            savePosition();
            if (shouldOpen) open();
        });
        window.addEventListener("pointercancel", () => {
            drag = null;
            orb.classList.remove("dragging");
            savePosition();
        });
        orb.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                open();
            }
        });
        window.addEventListener("resize", () => {
            x = clamp(x, 8, Math.max(8, window.innerWidth - size - 8));
            y = clamp(y, 8, Math.max(8, window.innerHeight - size - 8));
            orb.style.left = x + "px";
            orb.style.top = y + "px";
            savePosition();
        });
    }

    function installHaituSkinOrb() {
        if (typeof document === "undefined" || !document.body) return;
        if (window.__haituSkinOrb && window.__haituSkinOrb.isConnected) return;
        const size = 52;
        const key = "extension_美元杀_haituSkinOrbPosition";
        const saved = lib.config && lib.config[key] && typeof lib.config[key] === "object" ? lib.config[key] : {};
        const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
        const defaultX = Math.max(8, window.innerWidth - size - 18);
        const defaultY = Math.max(8, window.innerHeight - size - 250);
        let x = Number.isFinite(Number(saved.x)) ? Number(saved.x) : defaultX;
        let y = Number.isFinite(Number(saved.y)) ? Number(saved.y) : defaultY;
        x = clamp(x, 8, Math.max(8, window.innerWidth - size - 8));
        y = clamp(y, 8, Math.max(8, window.innerHeight - size - 8));
        const orb = document.createElement("button");
        orb.type = "button";
        orb.id = "haitu-skin-orb";
        orb.className = "haitu-skin-orb";
        orb.setAttribute("aria-label", "更换皮肤");
        orb.title = "拖动调整位置，点击更换当前角色皮肤";
        orb.textContent = "👗";
        orb.style.left = x + "px";
        orb.style.top = y + "px";
        document.body.appendChild(orb);
        window.__haituSkinOrb = orb;

        const configEnabled = () => {
            try {
                const value = game.getExtensionConfig ? game.getExtensionConfig("美元杀", "haitu_showSkinButton") : undefined;
                if (value !== undefined) return value !== false;
            } catch (error) { }
            return !lib.config || lib.config["extension_美元杀_haitu_showSkinButton"] !== false;
        };
        const getLocalPlayer = () => {
            if (game.me) return game.me;
            const players = Array.isArray(game.players) ? game.players : [];
            return players.find(player => player && typeof player.isMe === "function" && player.isMe()) || null;
        };
        const getCharacterBases = player => {
            if (!player) return [];
            return Array.from(new Set([player.name1, player.name, player.name2].filter(name => typeof name === "string" && name)));
        };
        const getSkins = player => {
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (!toolkit || typeof toolkit.getSkinCatalog !== "function" || !player) return [];
            const bases = getCharacterBases(player);
            if (!bases.length) return [];
            return toolkit.getSkinCatalog().filter(item => item && bases.includes(item.character));
        };
        const getCurrentSkin = player => {
            if (!player) return "";
            const runtime = player.skin && player.skin.name;
            if (Array.isArray(runtime) && runtime[0]) return String(runtime[0]);
            if (typeof runtime === "string") return runtime;
            const bases = getCharacterBases(player);
            for (const base of bases) {
                const runtimeValue = player.skin && player.skin[base];
                if (Array.isArray(runtimeValue) && runtimeValue[0]) return String(runtimeValue[0]);
                if (typeof runtimeValue === "string") return runtimeValue;
                const value = lib.config && lib.config.skin ? lib.config.skin[base] : null;
                if (Array.isArray(value) && value[0]) return String(value[0]);
                if (typeof value === "string") return value;
            }
            return "";
        };
        const toast = message => {
            try {
                const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                if (toolkit && typeof toolkit.showToast === "function") {
                    toolkit.showToast(message, "", null, "gain");
                    return;
                }
            } catch (error) { }
            try { game.say1(message); } catch (error) { }
        };
        const closeDialog = () => {
            const dialog = document.getElementById("haitu-skin-switch-overlay");
            if (dialog) dialog.remove();
        };
        const openDialog = () => {
            const player = getLocalPlayer();
            if (!player || !player.name || player.name === "unknown") {
                toast("请先选择武将后再更换皮肤");
                return;
            }
            const skins = getSkins(player);
            if (!player) { toast("请先进入对局"); return; }
            closeDialog();
            const overlay = document.createElement("div");
            overlay.id = "haitu-skin-switch-overlay";
            overlay.className = "haitu-skin-switch-overlay";
            const panel = document.createElement("div");
            panel.className = "haitu-skin-switch-panel";
            const head = document.createElement("div");
            head.className = "haitu-skin-switch-head";
            const title = document.createElement("div");
            title.className = "haitu-skin-switch-title";
            title.textContent = "更换皮肤";
            const character = document.createElement("div");
            character.className = "haitu-skin-switch-character";
            character.textContent = (skins[0] && skins[0].characterName) || (typeof get.translation === "function" ? get.translation(player.name1 || player.name) : "") || player.name || "";
            const close = document.createElement("button");
            close.type = "button";
            close.className = "haitu-skin-switch-close";
            close.textContent = "关闭";
            head.append(title, character, close);
            const grid = document.createElement("div");
            grid.className = "haitu-skin-switch-grid";
            const currentSkin = getCurrentSkin(player);
            const base = getCharacterBases(player)[0] || player.name;
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            const originalEntry = ((lib.characterSubstitute && lib.characterSubstitute[base]) || []).find(entry =>
                Array.isArray(entry) && ["原画", "原皮", "经典形象"].includes(entry[0])
            );
            const originalSkinKey = originalEntry ? originalEntry[0] : "原画";
            const baseExtras = toolkit && typeof toolkit.getExtraSkins === "function" ? toolkit.getExtraSkins(base) : [];
            if (originalEntry && Array.isArray(originalEntry[1]) && originalEntry[1][0]) {
                const raw = String(originalEntry[1][0]);
                if (!/^(img:|ext:|db:|character:|image:)/.test(raw)) originalEntry[1][0] = "img:" + raw;
            }
            let originalRawImage = originalEntry
                ? (Array.isArray(originalEntry[1]) ? originalEntry[1][0] : originalEntry[1])
                : (lib.character && lib.character[base] && lib.character[base].img);
            if (!originalRawImage) {
                const storedOriginal = baseExtras.find(item => item && item.mainOriginalImage)?.mainOriginalImage;
                if (storedOriginal) originalRawImage = storedOriginal;
            }
            if (!originalRawImage && toolkit && typeof toolkit.getCharacterOriginalImage === "function") {
                originalRawImage = toolkit.getCharacterOriginalImage(base);
            }
            if (originalRawImage && !originalEntry) {
                if (!lib.characterSubstitute || typeof lib.characterSubstitute !== "object") lib.characterSubstitute = {};
                if (!Array.isArray(lib.characterSubstitute[base])) lib.characterSubstitute[base] = [];
                if (!lib.characterSubstitute[base].some(entry => Array.isArray(entry) && ["原画", "原皮", "经典形象"].includes(entry[0]))) {
                    lib.characterSubstitute[base].push([originalSkinKey, [(/^(img:|ext:|db:|character:|image:)/.test(originalRawImage) ? originalRawImage : "img:" + originalRawImage)]]);
                }
            }
            const originalUrl = (() => {
                if (typeof originalRawImage !== "string" || !originalRawImage) return "";
                if (/^(https?:|data:|blob:)/i.test(originalRawImage)) return originalRawImage;
                const path = originalRawImage.replace(/^img:/, "").replace(/^ext:/, "extension/");
                if (path.startsWith("db:")) return "";
                return lib.assetURL + path;
            })();
            const cards = [{ skinName: "原画", skinKey: originalSkinKey, character: base, characterName: character.textContent, imageUrl: originalUrl, level: "原画", rarity: "common", original: true }].concat(skins);
            for (const item of cards) {
                const card = document.createElement("button");
                card.type = "button";
                card.className = "haitu-skin-switch-card";
                const isOriginal = !!item.original;
                const unlocked = isOriginal || (toolkit && toolkit.isSkinUnlocked(item.key));
                const isCurrent = isOriginal ? (!currentSkin || ["原画", "原皮", "经典形象"].includes(currentSkin)) : (currentSkin === item.skinName);
                if (isCurrent) card.classList.add("active");
                if (!unlocked) card.classList.add("locked");
                const imageWrap = document.createElement("div");
                imageWrap.className = "haitu-skin-switch-image-wrap";
                if (item.imageUrl) {
                    const image = document.createElement("img");
                    image.className = "haitu-skin-switch-image";
                    image.src = item.imageUrl;
                    image.alt = item.skinName;
                    image.loading = "lazy";
                    imageWrap.appendChild(image);
                } else {
                    const original = document.createElement("div");
                    original.className = "haitu-skin-switch-original";
                    original.textContent = "原画";
                    imageWrap.appendChild(original);
                }
                if (!unlocked) {
                    const locked = document.createElement("div");
                    locked.className = "haitu-skin-switch-locked";
                    locked.textContent = "未解锁";
                    imageWrap.appendChild(locked);
                }
                const name = document.createElement("div");
                name.className = "haitu-skin-switch-name";
                name.textContent = item.skinName;
                const rarity = document.createElement("div");
                rarity.className = "haitu-skin-switch-rarity haitu-skin-switch-rarity-" + (item.rarity || "common");
                rarity.textContent = isOriginal ? "初始形象" : (item.level || "普通");
                card.append(imageWrap, name, rarity);
                card.addEventListener("click", () => {
                    if (!unlocked) {
                        toast("该皮肤尚未解锁");
                        return;
                    }
                    if (isCurrent) { closeDialog(); return; }
                    try {
                        const result = player.changeSkin({ characterName: base }, item.skinKey || item.skinName);
                        if (result === false) { toast("当前模式无法更换该皮肤"); return; }
                        // 局内换肤也要写回本体配置，否则下一局/重新选将又回到旧皮肤。
                        try {
                            if (!lib.config.skin || typeof lib.config.skin !== "object") lib.config.skin = {};
                            if (isOriginal) delete lib.config.skin[base];
                            else {
                                let staticSrc = item.src || item.imagePath;
                                if (/\/(?:kafka|firefly)-dynamic\//.test(String(staticSrc || ""))) {
                                    const original = typeof toolkit.getCharacterOriginalImage === "function" ? toolkit.getCharacterOriginalImage(base) : "";
                                    if (original) staticSrc = original;
                                }
                                lib.config.skin[base] = [item.rawSkinName || item.skinName, staticSrc];
                            }
                            try { game.saveConfig("skin", lib.config.skin); } catch (error) {}
                            if (lib.config.qhly_config && typeof lib.config.qhly_config === "object") {
                                if (isOriginal) delete lib.config.qhly_config[base];
                                else lib.config.qhly_config[base] = (lib.config.skin[base] || []).slice();
                                try { game.saveConfig("qhly_config", lib.config.qhly_config); } catch (error) {}
                            }
                        } catch (error) {}
                        toast("已更换皮肤：" + item.skinName);
                        closeDialog();
                        updateButtonVisibility();
                        try { game.haituKafkaSkin?.refresh?.(); game.haituFireflySkin?.refresh?.(); } catch (error) { }
                    } catch (error) {
                        toast("更换皮肤失败");
                    }
                });
                grid.appendChild(card);
            }
            if (!skins.length) {
                createDiv(".haitu-skin-switch-empty", grid, "当前角色暂无皮肤配置，可在活动 → 变身屋配置额外皮肤。");
            }
            panel.append(head, grid);
            overlay.appendChild(panel);
            document.body.appendChild(overlay);
            close.addEventListener("click", closeDialog);
            overlay.addEventListener("click", event => { if (event.target === overlay) closeDialog(); });
            overlay.tabIndex = -1;
            overlay.focus?.();
        };
        const updateButtonVisibility = () => {
            if (!orb.isConnected) return;
            const player = getLocalPlayer();
            const hasCharacter = !!(player && player.name && player.name !== "unknown");
            const display = configEnabled() && hasCharacter ? "" : "none";
            if (orb.style.display !== display) orb.style.display = display;
        };
        updateButtonVisibility();
        setInterval(updateButtonVisibility, 1500);
        window.__haituSkinOrbRefresh = updateButtonVisibility;
        let drag = null;
        orb.addEventListener("pointerdown", event => {
            if (event.button !== undefined && event.button !== 0) return;
            event.preventDefault();
            event.stopPropagation();
            drag = { id: event.pointerId, sx: event.clientX, sy: event.clientY, x, y, moved: 0 };
            orb.classList.add("dragging");
            if (orb.setPointerCapture) orb.setPointerCapture(event.pointerId);
        });
        window.addEventListener("pointermove", event => {
            if (!drag || event.pointerId !== drag.id) return;
            const dx = event.clientX - drag.sx;
            const dy = event.clientY - drag.sy;
            drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
            x = clamp(drag.x + dx, 8, Math.max(8, window.innerWidth - size - 8));
            y = clamp(drag.y + dy, 8, Math.max(8, window.innerHeight - size - 8));
            orb.style.left = x + "px";
            orb.style.top = y + "px";
        });
        window.addEventListener("pointerup", event => {
            if (!drag || event.pointerId !== drag.id) return;
            const shouldOpen = drag.moved < 7;
            drag = null;
            orb.classList.remove("dragging");
            if (orb.releasePointerCapture) {
                try { orb.releasePointerCapture(event.pointerId); } catch (error) { }
            }
            const pos = { x: Math.round(x), y: Math.round(y) };
            if (lib.config) lib.config[key] = pos;
            try { game.saveConfig?.(key, pos); } catch (error) { }
            if (shouldOpen) openDialog();
        });
        window.addEventListener("pointercancel", () => {
            drag = null;
            orb.classList.remove("dragging");
        });
        window.addEventListener("resize", () => {
            x = clamp(x, 8, Math.max(8, window.innerWidth - size - 8));
            y = clamp(y, 8, Math.max(8, window.innerHeight - size - 8));
            orb.style.left = x + "px";
            orb.style.top = y + "px";
        });
    }

    const openGallery = (initialFilter = "all") => {
        if (galleryWindow && galleryWindow.isConnected) {
            galleryWindow.classList.remove("haitu-gallery-window-flash");
            void galleryWindow.offsetWidth;
            galleryWindow.classList.add("haitu-gallery-window-flash");
            return;
        }
        const drawToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
        const getFragmentCount = name => {
            if (!drawToolkit || typeof drawToolkit.getFragmentCount !== "function") return 0;
            return drawToolkit.getFragmentCount(name) || 0;
        };
        const getStarCount = name => {
            if (!drawToolkit || typeof drawToolkit.getStarCount !== "function") return 0;
            return drawToolkit.getStarCount(name) || 0;
        };
        const getExtraSkill = name => {
            if (!drawToolkit || typeof drawToolkit.getExtraSkill !== "function") return "";
            return drawToolkit.getExtraSkill(name) || "";
        };
        const upgradeStar = name => {
            if (!drawToolkit || typeof drawToolkit.upgradeStar !== "function") {
                return { success: false, reason: "toolkit_unavailable" };
            }
            return drawToolkit.upgradeStar(name);
        };
        const exchangeCharacterFragments = names => {
            if (!drawToolkit || typeof drawToolkit.exchangeCharacterFragments !== "function") {
                return { success: false, reason: "toolkit_unavailable" };
            }
            return drawToolkit.exchangeCharacterFragments(names);
        };
        const getSelectBoxInventory = () => {
            if (!drawToolkit || typeof drawToolkit.getSelectBoxInventory !== "function") {
                return { junk: 0, rare: 0, epic: 0, legend: 0 };
            }
            return drawToolkit.getSelectBoxInventory();
        };
        const getItemInventory = () => {
            if (!drawToolkit || typeof drawToolkit.getItemInventory !== "function") {
                return {};
            }
            return drawToolkit.getItemInventory();
        };
        const useItem = id => {
            if (!drawToolkit || typeof drawToolkit.useItem !== "function") {
                return { success: false, reason: "toolkit_unavailable" };
            }
            return drawToolkit.useItem(id);
        };
        const useItemBatch = (id, amount, options = {}) => {
            if (!drawToolkit) {
                return { success: false, reason: "toolkit_unavailable" };
            }
            if (typeof drawToolkit.useItemBatch === "function") {
                return drawToolkit.useItemBatch(id, amount, options);
            }
            return drawToolkit.useItem(id, options);
        };
        const consumeGiftResource = payload => {
            if (!drawToolkit || typeof drawToolkit.consumeGiftResource !== "function") {
                return { success: false, reason: "toolkit_unavailable" };
            }
            return drawToolkit.consumeGiftResource(payload);
        };
        const showOrbGainResult = totalOrbGain => {
            if (!drawToolkit || typeof drawToolkit.showOrbGainResult !== "function") {
                return Promise.resolve();
            }
            return drawToolkit.showOrbGainResult(totalOrbGain);
        };
        const getItemMetaMap = () => {
            if (!drawToolkit || !drawToolkit.inventoryItemMeta || typeof drawToolkit.inventoryItemMeta !== "object") {
                return {};
            }
            return drawToolkit.inventoryItemMeta;
        };
        const resolveItemIcon = itemMeta => {
            if (!drawToolkit || typeof drawToolkit.resolveItemIcon !== "function") {
                return "";
            }
            return drawToolkit.resolveItemIcon(itemMeta);
        };
        const buyItem = (id, amount = 1) => {
            if (!drawToolkit || typeof drawToolkit.buyItem !== "function") {
                return { success: false, reason: "toolkit_unavailable" };
            }
            return drawToolkit.buyItem(id, amount);
        };
        const buySelectBox = (rarityKey, amount = 1) => {
            if (!drawToolkit || typeof drawToolkit.buySelectBox !== "function") {
                return { success: false, reason: "toolkit_unavailable" };
            }
            return drawToolkit.buySelectBox(rarityKey, amount);
        };
        const openSelectBox = (rarityKey, name) => {
            if (!drawToolkit || typeof drawToolkit.openSelectBox !== "function") {
                return { success: false, reason: "toolkit_unavailable" };
            }
            return drawToolkit.openSelectBox(rarityKey, name);
        };
        const showBoxOpenResult = result => {
            if (!drawToolkit || typeof drawToolkit.showBoxOpenResult !== "function") {
                return Promise.resolve();
            }
            return drawToolkit.showBoxOpenResult(result);
        };
        const getSelectBoxCandidates = rarityKey => {
            if (!drawToolkit || typeof drawToolkit.getSelectBoxCandidates !== "function") {
                return [];
            }
            return drawToolkit.getSelectBoxCandidates(rarityKey);
        };
        const selectBoxOrder = drawToolkit && Array.isArray(drawToolkit.selectBoxOrder)
            ? drawToolkit.selectBoxOrder.slice()
            : ["junk", "rare", "epic", "legend"];
        const fallbackSelectBoxMeta = {
            junk: { key: "junk", label: "普通武将自选宝箱", icon: "common_select.png", cost: 5 },
            rare: { key: "rare", label: "稀有武将自选宝箱", icon: "rare_select.png", cost: 30 },
            epic: { key: "epic", label: "史诗武将自选宝箱", icon: "epic_select.png", cost: 100 },
            legend: { key: "legend", label: "传说武将自选宝箱", icon: "legend_select.png", cost: 500 },
        };
        const selectBoxMeta = drawToolkit && drawToolkit.selectBoxMeta ? drawToolkit.selectBoxMeta : fallbackSelectBoxMeta;

        const rarityOrder = ["legend", "epic", "rare", "junk"];
        let characters = [];
        let packages = [];
        let rarityFilters = [];
        let filters = [];
        let activeFilterId = "all";
        let shopNotice = "";
        let shopTab = "camp";
        let shopCatalogReloading = false;
        const shopFilter = { id: "shop", type: "shop", name: "商城" };
        const drawFilter = { id: "draw", type: "draw", name: "抽卡" };
        const inventoryFilter = { id: "inventory", type: "inventory", name: "背包" };
        const skinFilter = { id: "skins", type: "skins", name: "皮肤" };
        const taskFilter = { id: "tasks", type: "tasks", name: "任务" };
        const statsFilter = { id: "stats", type: "stats", name: "统计" };
        const banFilter = { id: "ban", type: "ban", name: "禁将" };
        const xiulianFilter = { id: "xiulian", type: "xiulian", name: "修炼" };
        const socialFilter = { id: "social", type: "social", name: "社交" };
        const helpFilter = { id: "help", type: "help", name: "帮助" };
        const trainingFilter = { id: "training", type: "training", name: "武将特效" };
        const newCharacterSet = new Set(getNewCharacterNames());
        let socialTicker = null;
        let disposeTaskPanel = null;
        let activeSocialAccountId = "";
        let selectedSocialOptionId = "";
        let socialChatOverlay = null;
        const socialIncomingLines = [
            "在吗？我这边有点新情况。",
            "看到你上线了，聊两句？",
            "刚刷到一个有意思的消息。",
            "你今天抽卡手气如何？",
            "我这里有个想法，晚点说。",
        ];

        ensureVirtualAccStyleLoaded();
        game.pause2();
        const overlay = createDiv(".haitu-gallery-overlay.haitu-gallery-solo");
        document.body.appendChild(overlay);
        galleryWindow = overlay;

        const panel = createDiv(".haitu-gallery-panel", overlay);
        const closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.className = "haitu-gallery-close";
        closeButton.setAttribute("aria-label", "关闭抽卡图鉴");
        closeButton.textContent = "×";
        panel.appendChild(closeButton);

        const sidebar = createDiv(".haitu-gallery-sidebar", panel);
        const brand = createDiv(".haitu-gallery-brand", sidebar);
        const brandTitle = createDiv(".haitu-gallery-brand-title", brand, "抽卡图鉴");
        brandTitle.style.display = "none";
        const brandProfile = createDiv(".haitu-gallery-brand-profile", brand);
        const brandAvatarColumn = createDiv(".haitu-gallery-brand-avatar-column", brandProfile);
        const brandAvatar = createDiv(".haitu-gallery-brand-avatar", brandAvatarColumn);
        const avatarCandidates = [
            lib.config && lib.config.connect_avatar,
            game.me && game.me.name1,
            game.me && game.me.name,
            "caocao",
        ].filter(id => typeof id === "string" && id);
        const avatarId = avatarCandidates.find(id => lib.character && lib.character[id]) || "caocao";
        try { brandAvatar.setBackground(avatarId, "character"); } catch (error) { try { brandAvatar.setBackground("caocao", "character"); } catch (inner) { } }
        const nickname = typeof get.connectNickname === "function" ? get.connectNickname() : "";
        const brandId = createDiv(".haitu-gallery-brand-id", brandAvatarColumn, nickname || "无名玩家");
        const brandMain = createDiv(".haitu-gallery-brand-main", brandProfile);
        const brandLevelRow = createDiv(".haitu-gallery-brand-level-row", brandMain);
        const brandLevel = createDiv(".haitu-gallery-brand-level", brandLevelRow);
        const brandExp = createDiv(".haitu-gallery-brand-exp", brandLevelRow);
        const brandExpTrack = createDiv(".haitu-gallery-brand-exp-track", brandExp);
        const brandExpFill = createDiv(".haitu-gallery-brand-exp-fill", brandExpTrack);
        const brandExpText = createDiv(".haitu-gallery-brand-exp-text", brandExp);
        brandProfile.style.cssText = "display:grid;grid-template-columns:62px minmax(0,1fr);gap:10px;align-items:start;width:100%;min-width:0";
        brandAvatarColumn.style.cssText = "display:flex;flex-direction:column;align-items:center;width:62px;min-width:0";
        brandAvatar.style.cssText += ";display:block;width:54px;height:54px;border:1px solid #d1b06b;border-radius:50%;background-color:#1a2225;background-size:cover;background-position:center;box-sizing:border-box";
        brandId.style.cssText = "display:block;width:62px;margin-top:5px;overflow:hidden;color:#b9c1ba;font:8px/1.35 'Trebuchet MS','Microsoft YaHei',sans-serif;text-align:center;text-overflow:ellipsis;white-space:nowrap";
        brandMain.style.cssText = "display:flex;flex-direction:column;justify-content:center;gap:8px;min-width:0;min-height:54px;padding-top:5px";
        brandLevelRow.style.cssText = "display:flex;align-items:center;gap:7px;min-width:0;width:100%";
        brandLevel.style.cssText = "display:flex;align-items:baseline;gap:3px;flex:0 0 auto;color:#f0d9a3;font-family:Georgia,'Times New Roman',serif;line-height:1";
        brandExp.style.cssText = "display:flex;flex:1 1 auto;flex-direction:column;gap:3px;min-width:0";
        brandExpTrack.style.cssText = "position:relative;width:100%;height:6px;overflow:hidden;border:1px solid rgba(200,163,91,.32);background:rgba(0,0,0,.38);box-sizing:border-box";
        brandExpFill.style.cssText = "display:block;width:0;height:100%;background:linear-gradient(90deg,#7d5428,#c89b4f 66%,#f1d99c)";
        brandExpText.style.cssText = "display:none;overflow:hidden;color:#8f9b97;font:8px/1.2 'Trebuchet MS','Microsoft YaHei',sans-serif;text-align:right;text-overflow:ellipsis;white-space:nowrap";
        const brandTotal = createDiv(".haitu-gallery-brand-total", brand, "已收集 0 名武将");
        brandTotal.style.display = "none";
        const refreshBrandProfile = () => {
            if (!brand.isConnected) return;
            const state = drawToolkit && typeof drawToolkit.getLevelState === "function"
                ? drawToolkit.getLevelState()
                : { level: 1, exp: 0, need: 50, percent: 0, maxLevel: 30 };
            brandLevel.innerHTML = '<span>LV</span><b>' + (state.level >= state.maxLevel ? "MAX" : state.level) + '</b>';
            brandExpText.textContent = state.level >= state.maxLevel ? "等级已满" : state.exp + " / " + state.need;
            brandExpFill.style.width = Math.max(0, Math.min(100, state.percent || 0)) + "%";
            game.haituRefreshGalleryProfile = refreshBrandProfile;
        };
        refreshBrandProfile();
        const packageTitle = createDiv(".haitu-gallery-package-title", sidebar, "美元杀");
        packageTitle.setAttribute("aria-hidden", "true");
        const packageList = createDiv(".haitu-gallery-package-list", sidebar);

        const main = createDiv(".haitu-gallery-main", panel);
        const header = createDiv(".haitu-gallery-header", main);
        const headerText = createDiv(".haitu-gallery-header-text", header);
        const currentTitle = createDiv(".haitu-gallery-current-title", headerText);
        const currentSummary = createDiv(".haitu-gallery-current-summary", headerText);
        const headerSearch = createDiv(".haitu-gallery-search", header);
        const searchInput = document.createElement("input");
        searchInput.type = "text";
        searchInput.className = "haitu-gallery-search-input";
        searchInput.placeholder = "输入武将ID或武将名搜索";
        searchInput.setAttribute("aria-label", "搜索武将");
        const searchButton = document.createElement("button");
        searchButton.type = "button";
        searchButton.className = "haitu-gallery-search-button";
        searchButton.textContent = "搜索";
        headerSearch.append(searchInput, searchButton);
        const currencyPanel = createDiv(".haitu-gallery-currency", header);
        // 右上角货币：每个页面只显示和它有关的货币
        const currencyMeta = {
            money: { icon: "sb.png", label: "美元", tint: "#ffd23f" },
            shishibz: { icon: "shishibz.png", label: "史诗宝珠", tint: "#7dff9c" },
            xinghesha: { icon: "currency/xinghesha.png", label: "星河纱", tint: "#36e2ff" },
            prestige: { icon: "gold_rose.png", label: "威望", tint: "#ffb347" },
            huanyanfen: { icon: "currency/huanyanfen.png", label: "幻岩粉", tint: "#d68bff" },
        };
        const pageCurrencies = {
            draw: ["money", "shishibz"],
            shop: ["money", "shishibz", "xinghesha", "prestige"],
            inventory: ["money", "shishibz", "xinghesha", "prestige", "huanyanfen"],
            skins: ["xinghesha"],
            tasks: ["money", "shishibz", "prestige"],
            social: ["shishibz"],
        };
        const currencyValues = {};
        const createCurrencyRow = key => {
            const meta = currencyMeta[key];
            const row = createDiv(".haitu-gallery-currency-row", currencyPanel);
            row.dataset.currency = key;
            row.title = meta.label;
            row.style.setProperty("--tint", meta.tint);
            const icon = document.createElement("img");
            icon.className = "haitu-gallery-currency-icon";
            icon.src = lib.assetURL + "extension/美元杀/image/" + meta.icon;
            icon.alt = meta.label;
            row.appendChild(icon);
            createDiv(".haitu-gallery-currency-name", row, meta.label);
            currencyValues[key] = createDiv(".haitu-gallery-currency-value", row, "0");
        };
        Object.keys(currencyMeta).forEach(createCurrencyRow);
        const showPageCurrencies = kinds => {
            for (const row of currencyPanel.children) {
                row.hidden = !kinds.includes(row.dataset.currency);
                row.style.order = String(kinds.indexOf(row.dataset.currency));
            }
        };
        const content = createDiv(".haitu-gallery-content", main);
        const collectionBar = createDiv(".haitu-collection-bar", content);
        const grid = createDiv(".haitu-gallery-grid", content);
        const filterButtons = new Map();
        const sidebarOpenState = { character: false, help: false, activity: false };
        let clearNewTimer = null;
        let xiulianTicker = null;
        let searchKeyword = "";

        const refreshCurrency = () => {
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            const economy = toolkit && typeof toolkit.getEconomyData === "function"
                ? toolkit.getEconomyData()
                : { money: 0, shishibz: 0, xinghesha: 0 };
            for (const key of Object.keys(currencyValues)) {
                currencyValues[key].textContent = String(Math.max(0, Math.floor(Number(economy[key]) || 0)));
            }
            return economy;
        };

        const showExchangeDialog = cost => {
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (!toolkit || typeof toolkit.exchangeEpicOrbs !== "function") {
                return;
            }
            const economy = refreshCurrency();
            const shortage = Math.max(0, Number(cost) - economy.money);
            const recommended = Math.max(1, Math.ceil(shortage / 1000));
            const maxCount = economy.shishibz;
            const dialogOverlay = createDiv(".haitu-exchange-overlay", overlay);
            const dialog = createDiv(".haitu-exchange-dialog", dialogOverlay);
            createDiv(".haitu-exchange-title", dialog, "美元不够");
            createDiv(".haitu-exchange-description", dialog, "可使用史诗宝珠兑换美元，1 史诗宝珠 = 1 美元（你要不要吧！）");
            const balance = createDiv(".haitu-exchange-balance", dialog);
            const balanceIcon = document.createElement("img");
            balanceIcon.src = lib.assetURL + "extension/美元杀/image/shishibz.png";
            balanceIcon.alt = "史诗宝珠";
            balance.append(balanceIcon, document.createTextNode("当前拥有 " + maxCount));

            const selector = createDiv(".haitu-exchange-selector", dialog);
            const minusButton = document.createElement("button");
            minusButton.type = "button";
            minusButton.textContent = "−";
            minusButton.setAttribute("aria-label", "减少兑换数量");
            const input = document.createElement("input");
            input.type = "number";
            input.min = "1";
            input.max = String(Math.max(1, maxCount));
            input.step = "1";
            input.value = String(Math.min(recommended, Math.max(1, maxCount)));
            input.setAttribute("aria-label", "兑换史诗宝珠数量");
            const plusButton = document.createElement("button");
            plusButton.type = "button";
            plusButton.textContent = "+";
            plusButton.setAttribute("aria-label", "增加兑换数量");
            selector.append(minusButton, input, plusButton);
            const preview = createDiv(".haitu-exchange-preview", dialog);

            const actions = createDiv(".haitu-exchange-actions", dialog);
            const cancelButton = document.createElement("button");
            cancelButton.type = "button";
            cancelButton.textContent = "取消";
            const confirmButton = document.createElement("button");
            confirmButton.type = "button";
            confirmButton.className = "haitu-exchange-confirm";
            actions.append(cancelButton, confirmButton);

            const normalizeInput = () => {
                const value = Math.floor(Number(input.value) || 1);
                const count = Math.max(1, Math.min(Math.max(1, maxCount), value));
                input.value = String(count);
                preview.textContent = "可获得 " + (count * 1) + " 美元";
                confirmButton.textContent = "兑换 " + count + " 个";
                confirmButton.disabled = maxCount < 1;
                return count;
            };
            const closeDialog = () => {
                document.removeEventListener("keydown", onDialogKeydown, true);
                dialogOverlay.remove();

            };
            const onDialogKeydown = event => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    closeDialog();
                }
            };
            minusButton.addEventListener("click", () => {
                input.value = String(Number(input.value) - 1);
                normalizeInput();
            });
            plusButton.addEventListener("click", () => {
                input.value = String(Number(input.value) + 1);
                normalizeInput();
            });
            input.addEventListener("input", normalizeInput);
            input.addEventListener("change", normalizeInput);
            cancelButton.addEventListener("click", closeDialog);
            dialogOverlay.addEventListener("click", event => {
                if (event.target === dialogOverlay) closeDialog();
            });
            confirmButton.addEventListener("click", () => {
                const result = toolkit.exchangeEpicOrbs(normalizeInput());
                if (!result || !result.success) {
                    return;
                }
                refreshCurrency();
                closeDialog();
            });
            if (!maxCount) {
                preview.textContent = "当前没有可兑换的史诗宝珠";
            } else {
                normalizeInput();
            }
            document.addEventListener("keydown", onDialogKeydown, true);
            input.focus();
            input.select();
        };

        const showItemUseDialog = (itemId, itemLabel, itemIconSrc, maxCount) => {
            const available = Math.max(0, Math.floor(Number(maxCount) || 0));
            if (!available) {
                return;
            }
            const dialogOverlay = createDiv(".haitu-exchange-overlay", overlay);
            const dialog = createDiv(".haitu-exchange-dialog", dialogOverlay);
            createDiv(".haitu-exchange-title", dialog, "批量使用物品");
            createDiv(".haitu-exchange-description", dialog, "可一次性使用多个，输入数量或点击 +1 / +10 调整。\n将展示本次总共获得的史诗宝珠。".replace("\\n", " "));
            const balance = createDiv(".haitu-exchange-balance", dialog);
            const balanceIcon = document.createElement("img");
            balanceIcon.src = itemIconSrc;
            balanceIcon.alt = itemLabel;
            balance.append(balanceIcon, document.createTextNode(itemLabel + " 当前拥有 " + available));

            const selector = createDiv(".haitu-exchange-selector", dialog);
            selector.style.gridTemplateColumns = "62px 62px minmax(0,1fr)";
            const plusOneButton = document.createElement("button");
            plusOneButton.type = "button";
            plusOneButton.textContent = "+1";
            plusOneButton.setAttribute("aria-label", "增加1个");
            const plusTenButton = document.createElement("button");
            plusTenButton.type = "button";
            plusTenButton.textContent = "+10";
            plusTenButton.setAttribute("aria-label", "增加10个");
            const input = document.createElement("input");
            input.type = "number";
            input.min = "1";
            input.max = String(available);
            input.step = "1";
            input.value = "1";
            input.setAttribute("aria-label", "使用数量");
            selector.append(plusOneButton, plusTenButton, input);

            const preview = createDiv(".haitu-exchange-preview", dialog);
            const actions = createDiv(".haitu-exchange-actions", dialog);
            const cancelButton = document.createElement("button");
            cancelButton.type = "button";
            cancelButton.textContent = "取消";
            const confirmButton = document.createElement("button");
            confirmButton.type = "button";
            confirmButton.className = "haitu-exchange-confirm";
            actions.append(cancelButton, confirmButton);

            const normalizeInput = () => {
                const value = Math.floor(Number(input.value) || 1);
                const count = Math.max(1, Math.min(available, value));
                input.value = String(count);
                preview.textContent = "将使用 " + count + " 个 " + itemLabel;
                confirmButton.textContent = "确认使用 " + count + " 个";
                confirmButton.disabled = available < 1;
                return count;
            };

            const closeDialog = () => {
                document.removeEventListener("keydown", onDialogKeydown, true);
                dialogOverlay.remove();

            };
            const onDialogKeydown = event => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    closeDialog();
                }
            };

            plusOneButton.addEventListener("click", () => {
                input.value = String(Number(input.value || 0) + 1);
                normalizeInput();
            });
            plusTenButton.addEventListener("click", () => {
                input.value = String(Number(input.value || 0) + 10);
                normalizeInput();
            });
            input.addEventListener("input", normalizeInput);
            input.addEventListener("change", normalizeInput);
            cancelButton.addEventListener("click", closeDialog);
            dialogOverlay.addEventListener("click", event => {
                if (event.target === dialogOverlay) closeDialog();
            });
            confirmButton.addEventListener("click", () => {
                const preservedScrollTop = content.scrollTop;
                const result = useItemBatch(itemId, normalizeInput(), { showRewardToast: false });
                if (!result || !result.success) {
                    return;
                }
                refreshCurrency();
                rebuildData();
                renderSidebarFilters(render);
                closeDialog();
                Promise.resolve(showOrbGainResult(result.totalOrbGain)).finally(() => {
                    render(inventoryFilter.id, {
                        preserveScroll: true,
                        scrollTop: preservedScrollTop,
                    });
                });
            });

            normalizeInput();
            document.addEventListener("keydown", onDialogKeydown, true);
            input.focus();
            input.select();
        };

        const getFilterCharacters = filter => {
            if (!filter || ["shop", "draw", "inventory", "tasks", "stats", "ban", "xiulian", "social"].includes(filter.type)) {
                return [];
            }
            if (filter.type === "all") {
                return characters;
            }
            if (filter.type === "pack") {
                return characters.filter(character => character.pack.id === filter.id);
            }
            if (filter.type === "rarity") {
                return characters.filter(character => character.rarity.key === filter.rarityKey);
            }
            return [];
        };

        const hasNewInFilter = filter => {
            return getFilterCharacters(filter).some(character => newCharacterSet.has(character.id));
        };

        const upsertFilterNewBadge = (button, show) => {
            if (!button) return;
            let badge = button.querySelector(".haitu-gallery-new-tag.haitu-gallery-new-tag-filter");
            if (!show) {
                if (badge) badge.remove();
                return;
            }
            if (!badge) {
                badge = document.createElement("span");
                badge.className = "haitu-gallery-new-tag haitu-gallery-new-tag-filter";
                badge.textContent = "NEW!";
                button.appendChild(badge);
            }
        };

        const rebuildData = () => {
            characters = getSavedCharacterNames().map(getCharacterRecord);
            const packageMap = new Map();
            for (const character of characters) {
                if (!packageMap.has(character.pack.id)) {
                    packageMap.set(character.pack.id, {
                        id: character.pack.id,
                        name: character.pack.name,
                        count: 0,
                    });
                }
                packageMap.get(character.pack.id).count++;
            }
            packages = Array.from(packageMap.values()).sort((left, right) => {
                return left.name.localeCompare(right.name, "zh-Hans-CN");
            });
            rarityFilters = rarityOrder.map(key => {
                const meta = rarityMetaMap[key];
                return {
                    id: "rarity_" + key,
                    type: "rarity",
                    rarityKey: key,
                    name: meta.label,
                    count: characters.filter(character => character.rarity.key === key).length,
                };
            });
            filters = [
                { id: "all", type: "all", name: "全部已抽", count: characters.length },
                ...packages.map(pack => ({ ...pack, type: "pack" })),
            ];
            brandTotal.textContent = "已收集 " + characters.length + " 名武将";
        };

        const getFilterById = id => {
            if (id === shopFilter.id) {
                return shopFilter;
            }
            if (id === drawFilter.id) {
                return drawFilter;
            }
            if (id === inventoryFilter.id) {
                return inventoryFilter;
            }
            if (id === skinFilter.id) {
                return skinFilter;
            }
            if (id === taskFilter.id) return taskFilter;
            if (id === statsFilter.id) return statsFilter;
            if (id === banFilter.id) {
                return banFilter;
            }
            if (id === xiulianFilter.id) {
                return xiulianFilter;
            }
            if (id === socialFilter.id) {
                return socialFilter;
            }
            if (id === helpFilter.id) {
                return helpFilter;
            }
            if (id === trainingFilter.id) {
                return trainingFilter;
            }
            return filters.concat(rarityFilters).find(filter => filter.id === id) || null;
        };

        const renderSidebarFilters = renderHandler => {
            const previousSidebarScrollTop = packageList.scrollTop;
            packageList.innerHTML = "";
            filterButtons.clear();

            const createFilterButton = (filter, parent = packageList) => {
                if (!parent || typeof parent.appendChild !== "function") parent = packageList;
                if (!filter) return;
                const button = document.createElement("button");
                button.type = "button";
                button.className = "haitu-gallery-package-button";
                if (filter.type === "rarity") {
                    button.classList.add("haitu-gallery-package-button-rarity");
                }
                button.setAttribute("role", "tab");
                const name = document.createElement("span");
                name.className = "haitu-gallery-package-name";
                setRichText(name, filter.name);
                button.appendChild(name);
                if (typeof filter.count === "number") {
                    const count = document.createElement("span");
                    count.className = "haitu-gallery-package-count";
                    count.textContent = String(filter.count);
                    button.appendChild(count);
                }
                button.addEventListener("click", () => renderHandler(filter.id));
                parent.appendChild(button);
                filterButtons.set(filter.id, button);
                upsertFilterNewBadge(button, hasNewInFilter(filter));
            };

            const shopButton = document.createElement("button");
            shopButton.type = "button";
            shopButton.className = "haitu-gallery-package-button haitu-gallery-shop-nav-button";
            shopButton.setAttribute("role", "tab");
            const shopName = document.createElement("span");
            shopName.className = "haitu-gallery-package-name";
            shopName.textContent = "商城";
            shopButton.appendChild(shopName);
            shopButton.addEventListener("click", () => renderHandler(shopFilter.id));
            packageList.appendChild(shopButton);
            filterButtons.set(shopFilter.id, shopButton);

            const drawButton = document.createElement("button");
            drawButton.type = "button";
            drawButton.className = "haitu-gallery-package-button haitu-gallery-draw-nav-button";
            drawButton.setAttribute("role", "tab");
            const drawName = document.createElement("span");
            drawName.className = "haitu-gallery-package-name";
            drawName.textContent = "抽卡";
            drawButton.appendChild(drawName);
            drawButton.addEventListener("click", () => renderHandler(drawFilter.id));
            packageList.appendChild(drawButton);
            filterButtons.set(drawFilter.id, drawButton);

            const inventoryButton = document.createElement("button");
            inventoryButton.type = "button";
            inventoryButton.className = "haitu-gallery-package-button haitu-gallery-inventory-nav-button";
            inventoryButton.setAttribute("role", "tab");
            const inventoryName = document.createElement("span");
            inventoryName.className = "haitu-gallery-package-name";
            inventoryName.textContent = "背包";
            inventoryButton.appendChild(inventoryName);
            inventoryButton.addEventListener("click", () => renderHandler(inventoryFilter.id));
            packageList.appendChild(inventoryButton);
            filterButtons.set(inventoryFilter.id, inventoryButton);

            const skinButton = document.createElement("button");
            skinButton.type = "button";
            skinButton.className = "haitu-gallery-package-button haitu-gallery-inventory-nav-button";
            skinButton.setAttribute("role", "tab");
            const skinName = document.createElement("span");
            skinName.className = "haitu-gallery-package-name";
            skinName.textContent = "皮肤";
            skinButton.appendChild(skinName);
            skinButton.addEventListener("click", () => renderHandler(skinFilter.id));
            packageList.appendChild(skinButton);
            filterButtons.set(skinFilter.id, skinButton);

            const helpButton = document.createElement("button");
            helpButton.type = "button";
            helpButton.className = "haitu-gallery-package-button haitu-gallery-help-nav-button haitu-nav-toggle";
            const helpName = document.createElement("span");
            helpName.className = "haitu-gallery-package-name";
            helpName.textContent = "帮助";
            const helpArrow = document.createElement("span");
            helpArrow.className = "haitu-activity-arrow";
            helpArrow.textContent = "▸";
            helpButton.append(helpName, helpArrow);
            const helpSub = document.createElement("div");
            helpSub.className = "haitu-activity-sub haitu-nav-sub";
            const helpEntries = [
                ["玩法总览", ""],
                ["场景选择", "haitu-help-section-00"],
                ["赏金猎人", "haitu-help-section-01"],
                ["本源星河", "haitu-help-section-02"],
                ["华尔街风云", "haitu-help-section-03"],
                ["剧院", "haitu-help-section-04"],
                ["技能类型与特效", "haitu-help-section-05"],
            ];
            const openHelp = target => {
                renderHandler(helpFilter.id);
                if (target) setTimeout(() => {
                    const node = document.getElementById(target);
                    if (node) node.scrollIntoView({ block: "start", behavior: "smooth" });
                }, 80);
            };
            for (const [label, target] of helpEntries) {
                const item = document.createElement("button");
                item.type = "button";
                item.className = "haitu-gallery-package-button haitu-activity-item";
                const itemName = document.createElement("span");
                itemName.className = "haitu-gallery-package-name";
                itemName.textContent = label;
                item.appendChild(itemName);
                item.addEventListener("click", () => openHelp(target));
                helpSub.appendChild(item);
            }
            helpButton.addEventListener("click", () => {
                const open = helpSub.classList.toggle("open");
                sidebarOpenState.help = open;
                helpButton.classList.toggle("open", open);
                helpArrow.textContent = open ? "▾" : "▸";
            });
            if (sidebarOpenState.help) {
                helpSub.classList.add("open");
                helpButton.classList.add("open");
                helpArrow.textContent = "▾";
            }
            packageList.append(helpButton, helpSub);
            filterButtons.set(helpFilter.id, helpButton);

            const trainingButton = document.createElement("button");
            trainingButton.type = "button";
            trainingButton.className = "haitu-gallery-package-button haitu-gallery-help-nav-button";
            trainingButton.setAttribute("role", "tab");
            const trainingName = document.createElement("span");
            trainingName.className = "haitu-gallery-package-name";
            trainingName.textContent = "武将特效";
            trainingButton.appendChild(trainingName);
            trainingButton.addEventListener("click", () => renderHandler(trainingFilter.id));
            packageList.appendChild(trainingButton);
            filterButtons.set(trainingFilter.id, trainingButton);

            const activityButton = document.createElement("button");
            activityButton.type = "button";
            activityButton.className = "haitu-gallery-package-button haitu-activity-toggle";
            const activityName = document.createElement("span");
            activityName.className = "haitu-gallery-package-name";
            activityName.textContent = "活动";
            const activityArrow = document.createElement("span");
            activityArrow.className = "haitu-activity-arrow";
            activityArrow.textContent = "▸";
            activityButton.append(activityName, activityArrow);
            const activitySub = document.createElement("div");
            activitySub.className = "haitu-activity-sub";
            const libraryButton = document.createElement("button");
            libraryButton.type = "button";
            libraryButton.className = "haitu-gallery-package-button haitu-activity-item";
            const libraryName = document.createElement("span");
            libraryName.className = "haitu-gallery-package-name";
            libraryName.textContent = "图书馆";
            libraryButton.appendChild(libraryName);
            libraryButton.addEventListener("click", () => {
                if (typeof game.haituOpenLibrary === "function") game.haituOpenLibrary();
            });
            activitySub.appendChild(libraryButton);
            const transformButton = document.createElement("button");
            transformButton.type = "button";
            transformButton.className = "haitu-gallery-package-button haitu-activity-item";
            const transformName = document.createElement("span");
            transformName.className = "haitu-gallery-package-name";
            transformName.textContent = "变身屋";
            transformButton.appendChild(transformName);
            transformButton.addEventListener("click", () => openTransformHouse());
            activitySub.appendChild(transformButton);
            activityButton.addEventListener("click", () => {
                const open = activitySub.classList.toggle("open");
                sidebarOpenState.activity = open;
                activityButton.classList.toggle("open", open);
                activityArrow.textContent = open ? "▾" : "▸";
            });
            if (sidebarOpenState.activity) {
                activitySub.classList.add("open");
                activityButton.classList.add("open");
                activityArrow.textContent = "▾";
            }
            packageList.append(activityButton, activitySub);

            const taskButton = document.createElement("button");
            taskButton.type = "button";
            taskButton.className = "haitu-gallery-package-button haitu-gallery-inventory-nav-button";
            taskButton.setAttribute("role", "tab");
            taskButton.textContent = "任务";
            taskButton.addEventListener("click", () => renderHandler(taskFilter.id));
            packageList.appendChild(taskButton);
            filterButtons.set(taskFilter.id, taskButton);

            const statsButton = document.createElement("button");
            statsButton.type = "button";
            statsButton.className = "haitu-gallery-package-button haitu-gallery-inventory-nav-button";
            statsButton.setAttribute("role", "tab");
            const statsName = document.createElement("span");
            statsName.className = "haitu-gallery-package-name";
            statsName.textContent = "统计";
            statsButton.appendChild(statsName);
            statsButton.addEventListener("click", () => renderHandler(statsFilter.id));
            packageList.appendChild(statsButton);
            filterButtons.set(statsFilter.id, statsButton);

            const banButton = document.createElement("button");
            banButton.type = "button";
            banButton.className = "haitu-gallery-package-button haitu-gallery-ban-nav-button";
            banButton.setAttribute("role", "tab");
            const banName = document.createElement("span");
            banName.className = "haitu-gallery-package-name";
            banName.textContent = "禁将";
            banButton.appendChild(banName);
            banButton.addEventListener("click", () => renderHandler(banFilter.id));
            packageList.appendChild(banButton);
            filterButtons.set(banFilter.id, banButton);

            const xiulianButton = document.createElement("button");
            xiulianButton.type = "button";
            xiulianButton.className = "haitu-gallery-package-button haitu-gallery-inventory-nav-button";
            xiulianButton.setAttribute("role", "tab");
            const xiulianName = document.createElement("span");
            xiulianName.className = "haitu-gallery-package-name";
            xiulianName.textContent = "修炼";
            xiulianButton.appendChild(xiulianName);
            xiulianButton.addEventListener("click", () => renderHandler(xiulianFilter.id));
            packageList.appendChild(xiulianButton);
            filterButtons.set(xiulianFilter.id, xiulianButton);

            const socialButton = document.createElement("button");
            socialButton.type = "button";
            socialButton.className = "haitu-gallery-package-button haitu-gallery-inventory-nav-button";
            socialButton.setAttribute("role", "tab");
            const socialName = document.createElement("span");
            socialName.className = "haitu-gallery-package-name";
            socialName.textContent = "社交";
            socialButton.appendChild(socialName);
            socialButton.addEventListener("click", () => renderHandler(socialFilter.id));
            packageList.appendChild(socialButton);
            filterButtons.set(socialFilter.id, socialButton);


            const characterToggle = document.createElement("button");
            characterToggle.type = "button";
            characterToggle.className = "haitu-gallery-package-button haitu-nav-toggle";
            const characterName = document.createElement("span");
            characterName.className = "haitu-gallery-package-name";
            characterName.textContent = "武将";
            const characterArrow = document.createElement("span");
            characterArrow.className = "haitu-activity-arrow";
            characterArrow.textContent = "▸";
            characterToggle.append(characterName, characterArrow);
            const characterSub = document.createElement("div");
            characterSub.className = "haitu-activity-sub haitu-nav-sub";
            filters.forEach(filter => createFilterButton(filter, characterSub));
            const raritySubtitle = createDiv(".haitu-nav-subtitle", characterSub, "等级分类");
            raritySubtitle.setAttribute("aria-hidden", "true");
            rarityFilters.forEach(filter => createFilterButton(filter, characterSub));
            characterToggle.addEventListener("click", () => {
                const open = characterSub.classList.toggle("open");
                sidebarOpenState.character = open;
                characterToggle.classList.toggle("open", open);
                characterArrow.textContent = open ? "▾" : "▸";
            });
            if (sidebarOpenState.character) {
                characterSub.classList.add("open");
                characterToggle.classList.add("open");
                characterArrow.textContent = "▾";
            }
            packageList.append(characterToggle, characterSub);
            packageList.scrollTop = previousSidebarScrollTop;

            // 武将筛选放到内容区顶部的标签条（侧栏已经去掉）
            collectionBar.innerHTML = "";
            const packRow = createDiv(".haitu-collection-row", collectionBar);
            createDiv(".haitu-collection-label", packRow, "武将包");
            const packChips = createDiv(".haitu-collection-chips", packRow);
            filters.forEach(filter => createFilterButton(filter, packChips));
            const rarityRow = createDiv(".haitu-collection-row", collectionBar);
            createDiv(".haitu-collection-label", rarityRow, "品质");
            const rarityChips = createDiv(".haitu-collection-chips", rarityRow);
            rarityFilters.forEach(filter => createFilterButton(filter, rarityChips));
            if (activeFilterId && filterButtons.has(activeFilterId)) {
                filterButtons.get(activeFilterId).classList.add("active");
            }
        };

        const renderCharacter = (character, parent) => {
            const entry = createDiv(".haitu-gallery-character", parent);
            entry.setAttribute("data-character-id", character.id);
            const portraitColumn = createDiv(".haitu-gallery-portrait-column", entry);
            if (newCharacterSet.has(character.id)) {
                const newBadge = createDiv(".haitu-gallery-new-tag haitu-gallery-new-tag-card", portraitColumn, "NEW!");
                newBadge.setAttribute("aria-label", "新获得武将");
            }
            const portrait = createDiv(".haitu-gallery-portrait", portraitColumn);
            portrait.setBackground(character.id, "character");
            const packBadge = createDiv(".haitu-gallery-pack-badge", portraitColumn);
            setRichText(packBadge, character.pack.name);
            packBadge.title = character.pack.name;

            const fragmentCount = getFragmentCount(character.id);
            const currentStar = getStarCount(character.id);
            const upgradeCost = currentStar + 1;
            const canUpgrade = currentStar < 6 && fragmentCount >= upgradeCost;
            createDiv(".haitu-gallery-fragment-count", portraitColumn, "重复*" + fragmentCount);
            const upgradeButton = document.createElement("button");
            upgradeButton.type = "button";
            upgradeButton.className = "haitu-gallery-upgrade-button";
            if (currentStar >= 6) {
                upgradeButton.textContent = "已满星";
                upgradeButton.disabled = true;
            } else {
                upgradeButton.textContent = "升星(" + upgradeCost + ")";
                upgradeButton.disabled = !canUpgrade;
            }
            upgradeButton.title = currentStar >= 6
                ? "该武将已达到 6 星"
                : "消耗 " + upgradeCost + " 碎片升至 " + (currentStar + 1) + " 星";
            upgradeButton.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();
                const result = upgradeStar(character.id);
                if (!result || !result.success) {
                    return;
                }
                render(activeFilterId, {
                    preserveScroll: true,
                    scrollTop: content.scrollTop,
                    flashCharacterId: character.id,
                });
            });
            portraitColumn.appendChild(upgradeButton);

            const details = createDiv(".haitu-gallery-details", entry);
            const nameRow = createDiv(".haitu-gallery-name-row", details);
            const titleRow = createDiv(".haitu-gallery-character-title-row", nameRow);
            createDiv(".haitu-gallery-character-name", titleRow, character.name, true);
            const starRow = createDiv(".haitu-gallery-character-stars", titleRow);
            for (let i = 0; i < 6; i++) {
                const star = document.createElement("span");
                star.className = "haitu-gallery-star" + (i < currentStar ? " active" : "");
                star.textContent = "★";
                starRow.appendChild(star);
            }
            const metadata = createDiv(".haitu-gallery-metadata", nameRow);
            createDiv(".haitu-gallery-meta", metadata, character.sex);
            createDiv(".haitu-gallery-meta", metadata, character.group, true);
            createDiv(".haitu-gallery-meta.haitu-gallery-hp", metadata, character.hp + " 体力");
            const rarity = createDiv(".haitu-gallery-rarity.haitu-gallery-rarity-" + character.rarity.key, metadata, character.rarity.label);
            rarity.title = character.rarity.label;

            const skillList = createDiv(".haitu-gallery-skills", details);
            const roleExtraSkill = getExtraSkill(character.id);
            const displaySkills = Array.from(new Set(character.skills));
            if (roleExtraSkill && !displaySkills.includes(roleExtraSkill)) {
                displaySkills.push(roleExtraSkill);
            }
            if (!displaySkills.length) {
                createDiv(".haitu-gallery-no-skills", skillList, "暂无可显示的技能信息");
                return;
            }
            displaySkills.forEach(skill => {
                const skillRow = createDiv(".haitu-gallery-skill", skillList);
                const translated = get.translation(skill);
                const skillName = translated && translated !== skill ? translated : "预留技能";
                createDiv(".haitu-gallery-skill-name", skillRow, "【" + skillName + "】");
                const description = createDiv(".haitu-gallery-skill-description", skillRow);
                if (translated && translated !== skill) {
                    setRichText(description, getSkillDescription(skill));
                } else {
                    setRichText(description, "用于后续升级解锁的新技能槽位（ID：" + skill + "）");
                }
            });
        };

        const getFragmentCharacters = () => {
            return characters.filter(character => getFragmentCount(character.id) > 0);
        };

        const getExchangeRule = rarityKey => {
            const rules = drawToolkit && drawToolkit.fragmentExchangeRule;
            return rules && rules[rarityKey] ? rules[rarityKey] : null;
        };

        const createFragmentCard = (parent, character, options = {}) => {
            const card = document.createElement("div");
            card.className = "haitu-inventory-cell haitu-inventory-cell-" + character.rarity.key;
            if (options.selectable) {
                card.classList.add("haitu-fragment-select-card");
                card.setAttribute("role", "button");
                card.tabIndex = 0;
            }
            const portrait = createDiv(".haitu-inventory-portrait", card);
            portrait.setBackground(character.id, "character");
            createDiv(
                ".haitu-fragment-rarity-tag haitu-fragment-rarity-tag-" + character.rarity.key,
                portrait,
                character.rarity.label
            );
            if (options.order) {
                createDiv(".haitu-fragment-select-order", portrait, String(options.order));
            }
            createDiv(".haitu-inventory-name", card, character.name, true);
            createDiv(".haitu-inventory-rarity", card, character.rarity.label);
            createDiv(".haitu-inventory-count", card, "×" + getFragmentCount(character.id));
            parent.appendChild(card);
            return card;
        };

        const showFragmentExchangeBag = () => {
            const fragmentCharacters = getFragmentCharacters();
            const selected = [];
            const bagOverlay = createDiv(".haitu-fragment-bag-overlay", overlay);
            const bag = createDiv(".haitu-fragment-bag", bagOverlay);
            const bagHeader = createDiv(".haitu-fragment-bag-header", bag);
            const bagHeading = createDiv(".haitu-fragment-bag-heading", bagHeader);
            createDiv(".haitu-fragment-bag-title", bagHeading, "碎片背包");
            createDiv(".haitu-fragment-bag-subtitle", bagHeading, "只能勾选同一品质，排列顺序即碎片消耗优先级");
            const closeButton = document.createElement("button");
            closeButton.type = "button";
            closeButton.className = "haitu-fragment-bag-close";
            closeButton.textContent = "×";
            closeButton.setAttribute("aria-label", "关闭碎片背包");
            bagHeader.appendChild(closeButton);
            const bagBody = createDiv(".haitu-fragment-bag-body", bag);
            const priorityPanel = createDiv(".haitu-fragment-priority", bagBody);
            const priorityTitle = createDiv(".haitu-fragment-priority-title", priorityPanel, "消耗优先级");
            const priorityList = createDiv(".haitu-fragment-priority-list", priorityPanel);
            const fragmentGrid = createDiv(".haitu-fragment-select-grid", bagBody);
            const bagFooter = createDiv(".haitu-fragment-bag-footer", bag);
            const exchangeSummary = createDiv(".haitu-fragment-exchange-summary", bagFooter);
            const confirmButton = document.createElement("button");
            confirmButton.type = "button";
            confirmButton.className = "haitu-fragment-exchange-confirm";
            confirmButton.textContent = "兑换宝珠";
            bagFooter.appendChild(confirmButton);
            const fragmentCards = new Map();

            const getSelectedRarity = () => selected.length ? selected[0].rarity.key : "";
            const getSelectionPreview = () => {
                const rarity = getSelectedRarity();
                const rule = getExchangeRule(rarity);
                const fragments = selected.reduce((total, character) => total + getFragmentCount(character.id), 0);
                const exchangeCount = rule ? Math.floor(fragments / rule.fragmentCost) : 0;
                return {
                    rarity,
                    fragments,
                    consumed: rule ? exchangeCount * rule.fragmentCost : 0,
                    orbs: rule ? exchangeCount * rule.orbGain : 0,
                };
            };

            const renderBag = () => {
                const selectedRarity = getSelectedRarity();
                priorityList.innerHTML = "";
                if (!selected.length) {
                    createDiv(".haitu-fragment-priority-empty", priorityList, "尚未选择碎片");
                } else {
                    selected.forEach((character, index) => {
                        const item = createDiv(".haitu-fragment-priority-item", priorityList);
                        createDiv(".haitu-fragment-priority-index", item, String(index + 1));
                        createDiv(".haitu-fragment-priority-name", item, character.name);
                        createDiv(".haitu-fragment-priority-count", item, "×" + getFragmentCount(character.id));
                        const upButton = document.createElement("button");
                        upButton.type = "button";
                        upButton.textContent = "↑";
                        upButton.title = "提高消耗优先级";
                        upButton.disabled = index === 0;
                        const downButton = document.createElement("button");
                        downButton.type = "button";
                        downButton.textContent = "↓";
                        downButton.title = "降低消耗优先级";
                        downButton.disabled = index === selected.length - 1;
                        const removeButton = document.createElement("button");
                        removeButton.type = "button";
                        removeButton.textContent = "×";
                        removeButton.title = "取消选择";
                        upButton.addEventListener("click", () => {
                            [selected[index - 1], selected[index]] = [selected[index], selected[index - 1]];
                            renderBag();
                        });
                        downButton.addEventListener("click", () => {
                            [selected[index], selected[index + 1]] = [selected[index + 1], selected[index]];
                            renderBag();
                        });
                        removeButton.addEventListener("click", () => {
                            selected.splice(index, 1);
                            renderBag();
                        });
                        item.append(upButton, downButton, removeButton);
                    });
                }

                fragmentCharacters.forEach(character => {
                    const card = fragmentCards.get(character.id);
                    if (!card) return;
                    const selectedIndex = selected.indexOf(character);
                    const isSelected = selectedIndex >= 0;
                    const isLocked = !!selectedRarity && character.rarity.key !== selectedRarity;
                    card.classList.toggle("selected", isSelected);
                    card.classList.toggle("locked", isLocked);
                    card.setAttribute("aria-pressed", String(isSelected));
                    card.setAttribute("aria-disabled", String(isLocked));
                    card.tabIndex = isLocked ? -1 : 0;
                    const portrait = card.querySelector(".haitu-inventory-portrait");
                    let order = portrait && portrait.querySelector(".haitu-fragment-select-order");
                    if (isSelected) {
                        if (!order) order = createDiv(".haitu-fragment-select-order", portrait);
                        order.textContent = String(selectedIndex + 1);
                    } else if (order) {
                        order.remove();
                    }
                });

                const preview = getSelectionPreview();
                priorityTitle.textContent = selected.length
                    ? "消耗优先级 · " + selected[0].rarity.label
                    : "消耗优先级";
                exchangeSummary.textContent = selected.length
                    ? "已选 " + selected.length + " 名武将，共 " + preview.fragments + " 个碎片；本次消耗 " + preview.consumed + " 个，可兑换 " + preview.orbs + " 个史诗宝珠"
                    : "请选择需要兑换的武将碎片";
                confirmButton.disabled = preview.orbs < 1;
                confirmButton.textContent = preview.orbs > 0 ? "兑换 " + preview.orbs + " 个宝珠" : "兑换宝珠";
            };

            if (!fragmentCharacters.length) {
                createDiv(".haitu-fragment-bag-empty", fragmentGrid, "背包中暂无可兑换的武将碎片");
            } else {
                fragmentCharacters.forEach(character => {
                    const card = createFragmentCard(fragmentGrid, character, { selectable: true });
                    fragmentCards.set(character.id, card);
                    const toggleSelection = () => {
                        const selectedRarity = getSelectedRarity();
                        if (selectedRarity && character.rarity.key !== selectedRarity) return;
                        const index = selected.indexOf(character);
                        if (index >= 0) {
                            selected.splice(index, 1);
                        } else {
                            selected.push(character);
                        }
                        renderBag();
                    };
                    card.addEventListener("click", toggleSelection);
                    card.addEventListener("keydown", event => {
                        if (event.key !== "Enter" && event.key !== " ") return;
                        event.preventDefault();
                        toggleSelection();
                    });
                });
            }

            const closeBag = () => {
                document.removeEventListener("keydown", onBagKeydown, true);
                bagOverlay.remove();
            };
            const onBagKeydown = event => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    closeBag();
                }
            };
            closeButton.addEventListener("click", closeBag);
            bagOverlay.addEventListener("click", event => {
                if (event.target === bagOverlay) closeBag();
            });
            confirmButton.addEventListener("click", () => {
                const result = exchangeCharacterFragments(selected.map(character => character.id));
                if (!result || !result.success) {
                    renderBag();
                    return;
                }
                shopNotice = "兑换成功：消耗 " + result.consumedFragments + " 个碎片，获得 " + result.gainedOrbs + " 个史诗宝珠";
                refreshCurrency();
                rebuildData();
                closeBag();
                renderSidebarFilters(render);
                render(shopFilter.id, {
                    preserveScroll: true,
                    scrollTop: content.scrollTop,
                });
            });
            document.addEventListener("keydown", onBagKeydown, true);
            renderBag();
        };

        const showSelectBoxOpenDialog = rarityKey => {
            const boxMeta = selectBoxMeta[rarityKey];
            if (!boxMeta) {
                return;
            }
            const inventory = getSelectBoxInventory();
            const availableBoxes = inventory[rarityKey] || 0;
            if (availableBoxes < 1) {
                shopNotice = "该宝箱库存不足";
                render(shopFilter.id, {
                    preserveScroll: true,
                    scrollTop: content.scrollTop,
                });
                return;
            }

            const candidateNames = getSelectBoxCandidates(rarityKey);
            const savedSet = new Set(getSavedCharacterNames());
            const candidates = candidateNames.map(id => ({
                id,
                name: get.translation(id) || id,
                owned: savedSet.has(id),
            })).sort((left, right) => left.name.localeCompare(right.name, "zh-Hans-CN"));
            const unowned = candidates.filter(item => !item.owned);
            const owned = candidates.filter(item => item.owned);

            const dialogOverlay = createDiv(".haitu-select-box-overlay", overlay);
            const dialog = createDiv(".haitu-select-box-dialog", dialogOverlay);
            const title = createDiv(".haitu-select-box-title", dialog, boxMeta.label);
            title.setAttribute("aria-label", boxMeta.label);
            createDiv(".haitu-select-box-subtitle", dialog, "优先展示未获得武将，选择后打开 1 个宝箱");
            const summary = createDiv(".haitu-select-box-summary", dialog, "当前拥有：" + availableBoxes + " 个");
            const searchBar = createDiv(".haitu-select-box-search", dialog);
            const searchInput = document.createElement("input");
            searchInput.type = "text";
            searchInput.className = "haitu-gallery-search-input haitu-select-box-search-input";
            searchInput.placeholder = "输入武将名或ID";
            searchInput.autocomplete = "off";
            const searchButton = document.createElement("button");
            searchButton.type = "button";
            searchButton.className = "haitu-gallery-search-button";
            searchButton.textContent = "搜索";
            searchBar.append(searchInput, searchButton);
            const list = createDiv(".haitu-select-box-list", dialog);

            const selected = { id: "" };
            const confirmButton = document.createElement("button");
            confirmButton.type = "button";
            confirmButton.className = "haitu-select-box-confirm";
            confirmButton.textContent = "打开宝箱";
            confirmButton.disabled = true;
            const cancelButton = document.createElement("button");
            cancelButton.type = "button";
            cancelButton.className = "haitu-select-box-cancel";
            cancelButton.textContent = "取消";
            const actions = createDiv(".haitu-select-box-actions", dialog);
            actions.append(cancelButton, confirmButton);

            const setSelection = id => {
                selected.id = id;
                const cards = list.querySelectorAll(".haitu-select-character-card");
                let matched = false;
                cards.forEach(card => {
                    const isMatched = card.getAttribute("data-character-id") === id;
                    if (isMatched) {
                        matched = true;
                    }
                    card.classList.toggle("selected", isMatched);
                });
                confirmButton.disabled = !id || !matched;
            };

            const createSection = (sectionTitle, rows) => {
                const section = createDiv(".haitu-select-box-section", list);
                createDiv(".haitu-select-box-section-title", section, sectionTitle + "（" + rows.length + "）");
                const gridNode = createDiv(".haitu-select-box-grid", section);
                if (!rows.length) {
                    createDiv(".haitu-select-box-empty", gridNode, "暂无符合条件的武将");
                    return;
                }
                rows.forEach(item => {
                    const card = document.createElement("div");
                    card.className = "haitu-select-character-card";
                    card.setAttribute("role", "button");
                    card.tabIndex = 0;
                    card.setAttribute("data-character-id", item.id);
                    const portrait = createDiv(".haitu-select-character-portrait", card);
                    portrait.setBackground(item.id, "character");
                    createDiv(".haitu-select-character-name", card, item.name, true);
                    const metaText = item.owned ? "已拥有（重复可得 1 碎片）" : "未获得";
                    createDiv(".haitu-select-character-meta", card, metaText);
                    const choose = () => setSelection(item.id);
                    card.addEventListener("click", choose);
                    card.addEventListener("keydown", event => {
                        if (event.key !== "Enter" && event.key !== " ") return;
                        event.preventDefault();
                        choose();
                    });
                    gridNode.appendChild(card);
                });
            };

            const renderFilteredList = keyword => {
                const query = String(keyword || "").trim().toLowerCase();
                const filteredCandidates = !query ? candidates : candidates.filter(item => {
                    const name = String(item.name || "").toLowerCase();
                    const id = String(item.id || "").toLowerCase();
                    return name.includes(query) || id === query;
                });
                const filteredUnowned = filteredCandidates.filter(item => !item.owned);
                const filteredOwned = filteredCandidates.filter(item => item.owned);
                list.innerHTML = "";
                createSection("未获得", filteredUnowned);
                createSection("已获得", filteredOwned);
                if (selected.id) {
                    setSelection(selected.id);
                    if (confirmButton.disabled) {
                        selected.id = "";
                    }
                }
            };

            const runSearch = () => {
                renderFilteredList(searchInput.value);
            };

            searchButton.addEventListener("click", runSearch);
            searchInput.addEventListener("keydown", event => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                event.stopPropagation();
            });
            searchInput.addEventListener("keyup", event => {
                if (event.key !== "Enter") return;
                if (event.isComposing) return;
                event.preventDefault();
                event.stopPropagation();
                runSearch();
            });
            searchInput.addEventListener("input", () => {
                if (searchInput.value) return;
                runSearch();
            });

            renderFilteredList("");

            const closeDialog = () => {
                document.removeEventListener("keydown", onDialogKeydown, true);
                dialogOverlay.remove();
            };
            const onDialogKeydown = event => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    closeDialog();
                }
            };

            cancelButton.addEventListener("click", closeDialog);
            dialogOverlay.addEventListener("click", event => {
                if (event.target === dialogOverlay) closeDialog();
            });
            confirmButton.addEventListener("click", () => {
                if (!selected.id) {
                    return;
                }
                const result = openSelectBox(rarityKey, selected.id);
                if (!result || !result.success) {
                    return;
                }
                const name = get.translation(result.character) || result.character;
                shopNotice = result.duplicate
                    ? "打开成功：" + name + " 已拥有，获得 1 个碎片"
                    : "打开成功：获得武将 " + name;
                if (!result.duplicate) {
                    newCharacterSet.add(result.character);
                    saveNewCharacterNames(Array.from(newCharacterSet));
                }
                refreshCurrency();
                rebuildData();
                renderSidebarFilters(render);
                closeDialog();
                Promise.resolve(showBoxOpenResult(result)).finally(() => {
                    render(inventoryFilter.id, {
                        preserveScroll: true,
                        scrollTop: content.scrollTop,
                    });
                });
            });

            document.addEventListener("keydown", onDialogKeydown, true);
        };

        const showSkinReveal = item => {
            if (!item) return;
            const reveal = createDiv(".haitu-skin-reveal-overlay", document.body);
            const panel = createDiv(".haitu-skin-reveal-panel", reveal);
            createDiv(".haitu-skin-reveal-kicker", panel, "SKIN UNLOCKED");
            createDiv(".haitu-skin-reveal-title", panel, item.duplicate ? "重复皮肤" : "获得新皮肤");
            const imageWrap = createDiv(".haitu-skin-reveal-image-wrap", panel);
            const image = document.createElement("img");
            image.className = "haitu-skin-reveal-image";
            image.src = item.imageUrl;
            image.alt = item.skinName;
            imageWrap.appendChild(image);
            const info = createDiv(".haitu-skin-reveal-info", panel);
            const name = createDiv(".haitu-skin-reveal-name", info, item.skinName);
            const character = createDiv(".haitu-skin-reveal-character", info, item.characterName || item.character);
            const rarity = createDiv(".haitu-skin-reveal-rarity haitu-skin-reveal-rarity-" + (item.rarity || "common"), info, item.level || "普通");
            const close = document.createElement("button");
            close.type = "button";
            close.className = "haitu-skin-reveal-close";
            close.textContent = "确定";
            panel.appendChild(close);
            const dismiss = () => {
                reveal.classList.remove("show");
                setTimeout(() => reveal.remove(), 220);
            };
            close.addEventListener("click", dismiss);
            reveal.addEventListener("click", event => { if (event.target === reveal) dismiss(); });
            requestAnimationFrame(() => reveal.classList.add("show"));
        };

        const openTransformHouse = () => {
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (!toolkit || typeof toolkit.addExtraSkin !== "function") return;
            const existingOverlay = overlay.querySelector(".haitu-transform-overlay");
            if (existingOverlay) { existingOverlay.remove(); return; }
            const owned = (typeof getSavedCharacterNames === "function" ? getSavedCharacterNames() : [])
                .filter(id => lib.character && lib.character[id])
                .sort((a, b) => String(get.plainText ? get.plainText(get.translation(a)) || a : get.translation(a) || a)
                    .localeCompare(String(get.plainText ? get.plainText(get.translation(b)) || b : get.translation(b) || b), "zh-Hans-CN"));
            const allCharacters = (typeof toolkit.getAllCharacters === "function" ? toolkit.getAllCharacters() : Object.keys(lib.character || {}))
                .filter(id => typeof id === "string" && lib.character && lib.character[id])
                .sort((a, b) => String(get.plainText ? get.plainText(get.translation(a)) || a : get.translation(a) || a)
                    .localeCompare(String(get.plainText ? get.plainText(get.translation(b)) || b : get.translation(b) || b), "zh-Hans-CN"));
            const dialogOverlay = createDiv(".haitu-transform-overlay", overlay);
            const dialog = createDiv(".haitu-transform-dialog", dialogOverlay);
            const head = createDiv(".haitu-transform-head", dialog);
            createDiv(".haitu-transform-title", head, "变身屋");
            const close = document.createElement("button");
            close.type = "button";
            close.className = "haitu-transform-close";
            close.textContent = "关闭";
            head.appendChild(close);
            // 幻岩粉放在右上角，紧挨着关闭按钮
            const balanceBox = createDiv(".haitu-transform-wallet", head);
            balanceBox.title = "幻岩粉";
            head.insertBefore(balanceBox, close);
            const balanceIcon = document.createElement("img");
            balanceIcon.src = lib.assetURL + "extension/美元杀/image/currency/huanyanfen.png";
            balanceIcon.alt = "幻岩粉";
            balanceBox.appendChild(balanceIcon);
            createDiv(".haitu-transform-wallet-label", balanceBox, "幻岩粉");
            const balance = createDiv(".haitu-transform-balance", balanceBox, "0");
            const mainView = createDiv(".haitu-transform-main-view", dialog);
            const skinView = createDiv(".haitu-transform-skin-view", dialog);
            skinView.style.display = "none";
            const mainSearch = document.createElement("input");
            mainSearch.type = "search";
            mainSearch.className = "haitu-transform-search";
            mainSearch.placeholder = "搜索已有武将";
            const mainGrid = createDiv(".haitu-transform-main-grid", mainView);
            createDiv(".haitu-transform-section-title", mainView, "选择主武将");
            mainView.insertBefore(mainSearch, mainGrid);
            const skinToolbar = createDiv(".haitu-transform-skin-toolbar", skinView);
            const back = document.createElement("button");
            back.type = "button";
            back.className = "haitu-transform-back";
            back.textContent = "返回选择主武将";
            const skinTitle = createDiv(".haitu-transform-section-title", skinToolbar, "");
            const skinSearch = document.createElement("input");
            skinSearch.type = "search";
            skinSearch.className = "haitu-transform-search";
            skinSearch.placeholder = "搜索皮肤名或武将名";
            skinToolbar.append(back, skinTitle, skinSearch);
            const skinGrid = createDiv(".haitu-transform-grid", skinView);
            let mainId = "";
            const plain = value => {
                if (typeof value !== "string") return "";
                try { return typeof get.plainText === "function" ? get.plainText(value) : value.replace(/<[^>]+>/g, ""); } catch (error) { return value.replace(/<[^>]+>/g, ""); }
            };
            const characterName = id => plain(get.translation(id)) || id;
            const refreshBalance = () => {
                const economy = refreshCurrency();
                balance.textContent = String(Number(economy.huanyanfen || 0));
            };
            const showToast = message => {
                try { if (toolkit.showToast) toolkit.showToast(message, "", null, "gain"); } catch (error) { }
            };
            const renderMainGrid = () => {
                mainGrid.innerHTML = "";
                const keyword = mainSearch.value.trim().toLowerCase();
                const list = owned.filter(id => !keyword || characterName(id).toLowerCase().includes(keyword) || String(id).toLowerCase().includes(keyword));
                if (!list.length) {
                    createDiv(".haitu-transform-empty", mainGrid, owned.length ? "没有匹配的已有武将" : "暂无已拥有武将");
                    return;
                }
                for (const id of list) {
                    const card = document.createElement("button");
                    card.type = "button";
                    card.className = "haitu-transform-main-card";
                    card.title = "主武将：" + characterName(id);
                    card.setAttribute("aria-label", "主武将：" + characterName(id));
                    const portrait = createDiv(".haitu-transform-main-portrait", card);
                    try { portrait.setBackground(id, "character"); } catch (error) { }
                    createDiv(".haitu-transform-main-name", card, characterName(id));
                    createDiv(".haitu-transform-main-rarity", card, "点击选择为主武将");
                    card.addEventListener("click", () => {
                        mainId = id;
                        mainView.style.display = "none";
                        skinView.style.display = "";
                        skinTitle.textContent = "主武将：" + characterName(id) + " · 选择额外皮肤";
                        skinSearch.value = "";
                        renderSkinGrid();
                    });
                    mainGrid.appendChild(card);
                }
            };
            let skinVisibleCount = 20;
            const renderSkinGrid = () => {
                skinGrid.innerHTML = "";
                if (!mainId) return;
                const keyword = skinSearch.value.trim().toLowerCase();
                const sources = allCharacters.filter(id => id !== mainId);
                const configured = typeof toolkit.getExtraSkins === "function" ? toolkit.getExtraSkins(mainId) : [];
                const catalog = typeof toolkit.getSkinCatalog === "function" ? toolkit.getSkinCatalog() : [];
                const catalogByCharacter = new Map();
                for (const item of catalog) {
                    if (!item || !item.character) continue;
                    if (typeof toolkit.isSkinUnlocked === "function" && !toolkit.isSkinUnlocked(item.key)) continue;
                    if (!catalogByCharacter.has(item.character)) catalogByCharacter.set(item.character, []);
                    catalogByCharacter.get(item.character).push(item);
                }
                const matches = [];
                const scanLimit = keyword ? Infinity : skinVisibleCount + 1;
                for (const source of sources) {
                    const sourceName = characterName(source);
                    const sourceMatched = sourceName.toLowerCase().includes(keyword);
                    const items = [];
                    const original = typeof toolkit.getOriginalSkinItem === "function" ? toolkit.getOriginalSkinItem(source) : null;
                    if (original) items.push(original);
                    const sourceSkins = catalogByCharacter.get(source) || [];
                    for (const item of sourceSkins) {
                        if (items.some(entry => entry.skinName === item.skinName)) continue;
                        items.push(item);
                    }
                    const matchedItems = items.filter(item => !keyword || sourceMatched || plain(item.skinName).toLowerCase().includes(keyword));
                    if (matchedItems.length) {
                        matches.push({ source, sourceName, items: matchedItems });
                        if (matches.length >= scanLimit) break;
                    }
                }
                if (!matches.length) {
                    createDiv(".haitu-transform-empty", skinGrid, keyword ? "没有匹配的皮肤或武将" : "该武将暂无可配置皮肤");
                    return;
                }
                const fragment = document.createDocumentFragment();
                const limit = Math.min(skinVisibleCount, matches.length);
                for (let index = 0; index < limit; index++) {
                    const { source, sourceName, items } = matches[index];
                    const sourceSection = createDiv(".haitu-transform-source-section", fragment);
                    const sourceHead = createDiv(".haitu-transform-source-head", sourceSection);
                    createDiv(".haitu-transform-source-name", sourceHead, sourceName);
                    createDiv(".haitu-transform-source-count", sourceHead, "原画 / 皮肤");
                    const sourceGrid = createDiv(".haitu-transform-source-grid", sourceSection);
                    for (const item of items) {
                        const skinLabel = plain(item.skinName);
                        const cost = typeof toolkit.getExtraSkinCost === "function" ? toolkit.getExtraSkinCost(item) : 30;
                        const fullLabel = sourceName + " · " + (item.original ? "原画" : skinLabel);
                        const card = createDiv(".haitu-transform-card", sourceGrid);
                        card.title = fullLabel;
                        card.setAttribute("aria-label", fullLabel);
                        const imageWrap = createDiv(".haitu-transform-image-wrap", card);
                        if (item.imageUrl) {
                            const image = document.createElement("img");
                            image.className = "haitu-transform-image";
                            image.src = item.imageUrl;
                            image.alt = skinLabel;
                            image.loading = "lazy";
                            imageWrap.appendChild(image);
                        }
                        createDiv(".haitu-transform-owner", card, "来源：" + sourceName);
                        createDiv(".haitu-transform-skin-name", card, skinLabel);
                        createDiv(".haitu-transform-skin-rarity haitu-transform-" + (item.rarity || "common"), card, item.original ? "原画" : (item.level || "普通"));
                        const isDuplicate = configured.some(entry => entry && entry.sourceCharacter === source && entry.sourceSkinName === item.skinName);
                        const button = document.createElement("button");
                        button.type = "button";
                        button.className = "haitu-transform-button";
                        if (isDuplicate) {
                            button.textContent = "已配置";
                            button.disabled = true;
                        } else if (cost === null) {
                            button.textContent = "至臻不开放";
                            button.disabled = true;
                        } else {
                            button.textContent = "配置 · " + cost + " 幻岩粉";
                            button.addEventListener("click", () => {
                                const result = toolkit.addExtraSkin(mainId, item);
                                if (!result || !result.success) {
                                    const map = {
                                        insufficient: "幻岩粉不足，需要 " + (cost || 0) + " 幻岩粉",
                                        duplicate: "该皮肤已配置",
                                        same_character: "来源武将不能与主武将相同",
                                        not_allowed: "至臻皮肤不开放配置",
                                    };
                                    const message = map[result && result.reason] || "配置失败";
                                    showToast(message);
                                    return;
                                }
                                const message = "已将「" + skinLabel + "」配置给主武将，消耗 " + result.cost + " 幻岩粉。";
                                showToast(message);
                                refreshBalance();
                                renderSkinGrid();
                            });
                        }
                        card.appendChild(button);
                    }
                }
                skinGrid.appendChild(fragment);
                if (matches.length > limit) {
                    const loadMore = document.createElement("button");
                    loadMore.type = "button";
                    loadMore.className = "haitu-transform-load-more";
                    loadMore.textContent = keyword
                        ? "加载更多（已显示 " + limit + " / " + matches.length + " 名武将）"
                        : "加载更多（已显示 " + limit + " 名武将）";
                    loadMore.addEventListener("click", () => {
                        skinVisibleCount += 20;
                        renderSkinGrid();
                    });
                    skinGrid.appendChild(loadMore);
                }
            };
            mainSearch.addEventListener("input", renderMainGrid);
            let skinSearchTimer = null;
            skinSearch.addEventListener("input", () => {
                skinVisibleCount = 20;
                clearTimeout(skinSearchTimer);
                skinSearchTimer = setTimeout(renderSkinGrid, 120);
            });
            back.addEventListener("click", () => {
                skinView.style.display = "none";
                mainView.style.display = "";
                mainId = "";
                renderMainGrid();
            });
            dialogOverlay.addEventListener("click", event => { if (event.target === dialogOverlay) dialogOverlay.remove(); });
            close.addEventListener("click", () => dialogOverlay.remove());
            refreshBalance();
            renderMainGrid();
        };

        const showSkinSelectDialog = () => {
            const skinToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (!skinToolkit) return;
            if (typeof game.haituOpenSkinPicker === "function") {
                const opened = game.haituOpenSkinPicker({
                    cost: 200,
                    balance: () => {
                        const economy = typeof skinToolkit.getEconomyData === "function" ? skinToolkit.getEconomyData() : null;
                        return economy ? Number(economy.xinghesha) || 0 : 0;
                    },
                    pick: key => skinToolkit.buySelectedSkinPack(key),
                    done: (result, key) => {
                        if (!result || !result.success) return;
                        const item = result.item || skinToolkit.getSkinCatalog().find(entry => entry.key === key);
                        if (!item) return;
                        shopNotice = result.duplicate
                            ? "重复皮肤「" + item.skinName + "」，已返还 " + (result.refund || 200) + " 美元"
                            : "解锁皮肤「" + item.skinName + "」";
                        if (!result.duplicate) showSkinReveal(item);
                        refreshCurrency();
                        if (overlay.isConnected && activeFilterId === shopFilter.id) {
                            render(shopFilter.id, {
                                preserveScroll: true,
                                scrollTop: content.scrollTop,
                            });
                        }
                    },
                });
                if (opened !== false) return;
            }
            const catalog = skinToolkit.getSkinCatalog();
            const dialogOverlay = createDiv(".haitu-skin-dialog-overlay", overlay);
            const dialog = createDiv(".haitu-skin-dialog", dialogOverlay);
            const dialogHeader = createDiv(".haitu-skin-dialog-header", dialog);
            createDiv(".haitu-skin-dialog-title", dialogHeader, "自选皮肤包");
            const close = document.createElement("button");
            close.type = "button";
            close.className = "haitu-skin-dialog-close";
            close.textContent = "关闭";
            dialogHeader.appendChild(close);
            createDiv(".haitu-skin-dialog-copy", dialog, "消耗 200 星河纱解锁 1 款皮肤；重复选择会返还 200 美元。");
            const searchRow = createDiv(".haitu-skin-dialog-search", dialog);
            const input = document.createElement("input");
            input.type = "search";
            input.placeholder = "搜索皮肤名称或对应人物";
            input.className = "haitu-skin-dialog-input";
            const count = createDiv(".haitu-skin-dialog-count", searchRow);
            searchRow.appendChild(input);
            const notice = createDiv(".haitu-skin-dialog-notice", dialog);
            const skinGrid = createDiv(".haitu-skin-dialog-grid", dialog);
            const closeDialog = () => {
                document.removeEventListener("keydown", onKeydown, true);
                dialogOverlay.remove();
            };
            const onKeydown = event => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    closeDialog();
                }
            };
            const renderCards = keyword => {
                const text = String(keyword || "").trim().toLowerCase();
                const filtered = catalog.filter(item => {
                    if (!text) return true;
                    return item.skinName.toLowerCase().includes(text) || item.characterName.toLowerCase().includes(text) || item.character.toLowerCase().includes(text);
                });
                skinGrid.innerHTML = "";
                count.textContent = "已解锁 " + catalog.filter(item => skinToolkit.isSkinUnlocked(item.key)).length + " / " + catalog.length + " · 当前显示 " + filtered.length;
                if (!filtered.length) {
                    createDiv(".haitu-skin-dialog-empty", skinGrid, "没有匹配的皮肤");
                    return;
                }
                for (const item of filtered) {
                    const owned = skinToolkit.isSkinUnlocked(item.key);
                    const card = createDiv(".haitu-skin-card", skinGrid);
                    const imageWrap = createDiv(".haitu-skin-card-image-wrap", card);
                    const image = document.createElement("img");
                    image.className = "haitu-skin-card-image";
                    image.src = item.imageUrl;
                    image.alt = item.skinName;
                    image.loading = "lazy";
                    imageWrap.appendChild(image);
                    if (owned) {
                        createDiv(".haitu-skin-card-owned", imageWrap, "已解锁");
                    }
                    const rarity = createDiv(".haitu-skin-card-rarity haitu-skin-card-rarity-" + (item.rarity || "common"), card, item.level || "普通");
                    createDiv(".haitu-skin-card-name", card, item.skinName);
                    createDiv(".haitu-skin-card-character", card, item.characterName);
                    const button = document.createElement("button");
                    button.type = "button";
                    button.className = "haitu-skin-card-button";
                    button.textContent = owned ? "重复选择（返 20 美元）" : "选择皮肤";
                    button.addEventListener("click", () => {
                        const result = skinToolkit.buySelectedSkinPack(item.key);
                        if (!result.success) {
                            notice.textContent = result.reason === "insufficient_xinghesha" ? "星河纱不足，需要 200 星河纱" : "该皮肤不可选择";
                            return;
                        }
                        shopNotice = result.duplicate
                            ? "重复皮肤「" + item.skinName + "」，已返还 20美元"
                            : "解锁皮肤「" + item.skinName + "」";
                        closeDialog();
                        if (!result.duplicate) showSkinReveal(item);
                        refreshCurrency();
                        render(shopFilter.id, {
                            preserveScroll: true,
                            scrollTop: content.scrollTop,
                        });
                    });
                    card.appendChild(button);
                }
            };
            close.addEventListener("click", closeDialog);
            input.addEventListener("input", () => renderCards(input.value));
            document.addEventListener("keydown", onKeydown, true);
            renderCards("");
        };

        const renderHelpPage = () => {
            const page = createDiv(".haitu-help-page", grid);
            const skillTypeMeta = [
                { key: "武术", css: "martial", subtitle: "武技 · 军事 · 进攻", desc: "近身搏杀、兵器、军阵与追猎类技能。", fx: "橙红交叉刀光、火星与冲击环" },
                { key: "法术", css: "magic", subtitle: "法术 · 幻术 · 言灵", desc: "法术、梦境、元素、精神与仪式类技能。", fx: "紫罗兰色法阵、六芒星符文与上升粒子" },
                { key: "权术", css: "politics", subtitle: "政治 · 谋略 · 制衡", desc: "政治手腕、外交、统治与谋略类技能。", fx: "金色方印、棋盘线与几何光框" },
                { key: "技术", css: "tech", subtitle: "科技 · 超能力 · 未来", desc: "科技、机械、网络、变种能力与未来技术类技能。", fx: "青绿扫描网格、故障条与电路节点" },
                { key: "特殊", css: "special", subtitle: "异象 · 唯一", desc: "不属于四类常规体系的独立异象技能，每个特殊技能都拥有独立特效。", fx: "青色萤火虫扑向灯火" },
            ];
            const getSkillGroups = () => {
                try {
                    installHaituSkillEffectSystem();
                } catch (error) {
                    console.warn("美元杀：帮助界面加载技能分类失败", error);
                }
                return game.haituSkillGroups || lib.haituSkillGroups || {};
            };
            const renderSkillTypeCards = article => {
                const groups = getSkillGroups();
                const totalSkills = ["武术", "法术", "权术", "技术", "特殊"].reduce((total, key) => total + (groups[key] || []).length, 0);
                const toolbar = createDiv(".haitu-help-skill-toolbar", article);
                createDiv(".haitu-help-skill-live", toolbar, "实时读取当前技能分类 · 共 " + totalSkills + " 个技能");
                const refreshButton = document.createElement("button");
                refreshButton.type = "button";
                refreshButton.className = "haitu-help-skill-refresh";
                refreshButton.textContent = "刷新分类";
                refreshButton.addEventListener("click", () => {
                    page.remove();
                    renderHelpPage();
                });
                toolbar.appendChild(refreshButton);
                const skillGrid = createDiv(".haitu-help-skill-grid", article);
                for (const meta of skillTypeMeta) {
                    const card = createDiv(".haitu-help-skill-card haitu-help-skill-card-" + meta.css, skillGrid);
                    const head = createDiv(".haitu-help-skill-head", card);
                    const titleWrap = createDiv(".haitu-help-skill-heading", head);
                    createDiv(".haitu-help-skill-title", titleWrap, meta.key);
                    createDiv(".haitu-help-skill-subtitle", titleWrap, meta.subtitle);
                    const skills = [...new Set(groups[meta.key] || [])].filter(Boolean);
                    skills.sort((a, b) => {
                        const an = get.translation(a), bn = get.translation(b);
                        return String(an).localeCompare(String(bn), "zh-CN");
                    });
                    createDiv(".haitu-help-skill-count", head, skills.length + " 项");
                    createDiv(".haitu-help-skill-desc", card, meta.desc);
                    createDiv(".haitu-help-skill-fx", card, "发动特效：" + meta.fx);
                    const list = createDiv(".haitu-help-skill-list", card);
                    if (!skills.length) {
                        createDiv(".haitu-help-skill-empty", list, "进入对局后生成该类型技能列表");
                    } else {
                        const labelMap = new Map();
                        for (const skill of skills) {
                            let label = get.translation(skill);
                            if (!label || label === skill) {
                                const info = lib.skill && lib.skill[skill];
                                label = (info && info.name) || (lib.translate && lib.translate[skill]) || "";
                            }
                            label = label && get.plainText ? get.plainText(label) : (label || "");
                            if (!label || label === skill) continue;
                            if (!labelMap.has(label)) labelMap.set(label, []);
                            labelMap.get(label).push(skill);
                        }
                        const grouped = [...labelMap.entries()].sort((a, b) => a[0].localeCompare(b[0], "zh-CN"));
                        for (const [label, ids] of grouped) {
                            const chip = document.createElement("span");
                            chip.className = "haitu-help-skill-chip";
                            chip.textContent = label + (ids.length > 1 ? " ×" + ids.length : "");
                            chip.title = ids.join(" / ");
                            list.appendChild(chip);
                        }
                    }
                }
            };
            const hero = createDiv(".haitu-help-hero", page);
            createDiv(".haitu-help-kicker", hero, "SCENE GUIDE");
            createDiv(".haitu-help-title", hero, "场景玩法与产出");
            createDiv(".haitu-help-lead", hero, "开局前在扩展设置的「场景」中选择玩法。四种场景互不重叠，关闭时不启用额外规则；选择随机则在一局开始时从四种场景中随机一种。");
            const tagRow = createDiv(".haitu-help-tags", hero);
            ["赏金猎人", "本源星河", "华尔街风云", "剧院", "随机"].forEach(label => createDiv(".haitu-help-tag", tagRow, label));

            const sections = [
                {
                    index: "00",
                    name: "场景选择",
                    subtitle: "先选规则，再开始对局",
                    tags: ["通用"],
                    intro: "场景只在本局生效，对局结束后自动重置；下一局会按当前设置重新选择。",
                    blocks: [
                        { title: "可选模式", items: ["关闭：不启用额外场景规则。", "随机：从赏金猎人、本源星河、华尔街风云、剧院中随机一种。", "指定场景：固定使用对应玩法。"] },
                        { title: "生效时机", items: ["进入对局后的第一个准备阶段前激活。", "场景技能、初始护盾与股票市场会在此时建立。", "对局结束后场景状态与临时市场状态清空。"] },
                        { title: "共同产出", items: ["完成对局仍可获得美元与任务进度。", "本源星河额外产出星河纱。", "赏金猎人额外产出威望。"] },
                    ],
                },
                {
                    index: "01",
                    name: "赏金猎人",
                    subtitle: "杀手酒吧 · 悬赏追猎",
                    tags: ["美元", "威望"],
                    intro: "每轮开始时吧台会更新通缉名单。你需要在期限内完成悬赏目标，赚取赏金与威望。",
                    blocks: [
                        { title: "玩法", items: ["每轮开始随机刷新悬赏单与缉拿期限。", "准备阶段可以领取一张悬赏，不能同时接受多个任务。", "悬赏目标分为击杀与造成伤害两类，按目标要求完成即可。", "目标被其他人击杀时，仍可获得助攻奖金。"] },
                        { title: "产出", items: ["完成悬赏获得对应赏金（美元）。", "完成悬赏时按赏金金额的 100% 获得威望（立刻结算）。", "助攻固定获得 10 美元、10 威望并摸一张牌。"] },
                        { title: "风险", items: ["逾期未完成会扣除罚款。", "悬赏失败按赏金金额的 200% 扣除威望。", "威望只在背包与雇佣兵营地显示，不可赠送。"] },
                    ],
                },
                {
                    index: "02",
                    name: "本源星河",
                    subtitle: "元气护盾 · 天赋构筑",
                    tags: ["美元", "星河纱", "天赋"],
                    intro: "每名角色带着一层元气护盾进入对局，通过不断获得天赋构建本局能力，并通过击破其他角色护盾与结算获得星河纱。",
                    blocks: [
                        { title: "玩法", items: ["所有角色开局获得 1 点元气护盾，与体力上限无关，也不会减少体力上限。", "护盾优先吸收伤害；护盾被击破后才会对体力造成影响。", "首个回合开始即可选择天赋，之后大约每 2 轮获得一次选择机会，最多 6 个天赋。", "天赋从 48 个本源天赋中随机提供 3 个选项；拥有〖选择〗时提供 5 个。"] },
                        { title: "产出", items: ["你造成伤害或令其他角色失去体力而击破其护盾时，每击破 1 点护盾，获得 10 星河纱。", "对局结束时，每保留 1 个本源天赋，获得 20 美元 + 20 星河纱。", "天赋本身会提供护盾、回复、攻击或防御等本局强化。"] },
                        { title: "注意", items: ["初始护盾固定为 1，不再按体力上限随机拆分。", "护盾上限可以被天赋提高，击破其他角色护盾的奖励按实际击破的护盾点数计算。", "星河纱为账号材料，显示在背包，可在商城购买皮肤包。"] },
                    ],
                },
                {
                    index: "03",
                    name: "华尔街风云",
                    subtitle: "势力股 · 概念股 · 交易窗口",
                    tags: ["美元", "股票"],
                    intro: "战火即资本。势力强弱与卡牌使用会实时影响股价；每轮开盘时强制交易，收盘后继续对局。",
                    blocks: [
                        { title: "玩法", items: ["按本局所有角色势力动态生成势力股。", "势力股：每轮开始每存活 1 人 +5；上一轮每阵亡 1 人 -10；该势力角色每受到一次伤害 -2。", "固定生成 14 支概念股：桃、万箭、南蛮、动物保护、杀、闪、酒、无懈、铁索、火攻、决斗、装备、锦囊、狗卡桌游。", "使用对应卡牌、装备武器/坐骑、造成伤害或触发黑天鹅都会改变股价。", "每支概念股都有独立的上涨与下跌触发，股票说明里会列出具体涨跌条件。", "交易界面的「涨跌历史」页用不同颜色折线绘制每支股票的完整走势，折线起点直接标注股票名称，并附可点击节点和最近涨跌明细；点击节点可查看该次涨跌的轮次、原因和价格变化。普通涨跌不弹窗、不写入战斗记录，黑天鹅事件仍写入战斗记录。", "常见牌波动较小；万箭、南蛮、决斗等稀有牌与角色阵亡的波动更大。", "每轮开始先做盘前结算，再让 AI 交易，最后打开交易终端。"] },
                        { title: "产出", items: ["低买高卖赚取美元差价。", "买入收取 1% 手续费（向上取整），卖出扣除 1% 手续费（向下取整）。", "股票收益来自价格波动，不直接产出星河纱或威望。"] },
                        { title: "规则", items: ["每支股票都有总股本，全场玩家与 AI 合计持仓不能超过总股本。", "每行可以自行输入任意买卖数量；未到交易时点只能查看。", "交易终端底部可查看 AI 持仓与 AI 最近交易。", "对局结束时自动卖出你持有的全部股票，按卖出规则结算为美元。", "股票套现不享受海国武将或 2 星武将的美元获得加成。", "每支股票有独立的下跌倍率和黑天鹅权重：上涨越容易，下跌倍率越高、越容易被黑天鹅命中；每轮开始会触发四则黑天鹅事件，并以报纸头条形式交由玩家确认后结算；每支股票各有 2 个至少损失 40% 的严重事件；军火股额外有订单取消、和平谈判、武器出口禁令；狗卡额外有策划车祸、江山入魔、总部陨石；另有经济大危机（全股-90%）和通货膨胀（无人持有股涨到10倍）。"] },
                    ],
                },
                {
                    index: "04",
                    name: "剧院",
                    subtitle: "轮换武将 · 幻岩粉 · 变身屋",
                    tags: ["幻岩粉", "换将", "轮换"],
                    intro: "剧院场景中所有角色会在每轮开始时准备备用武将，并随轮次轮换当前武将。只有受到剧院换将效果的武将，才能通过对局行为获得幻岩粉。",
                    blocks: [
                        { title: "玩法", items: ["每轮开始时，所有角色若还没有备用武将，需要从五张武将牌中选择一张作为备用武将。", "已有备用武将时，当前武将与备用武将轮换；本轮再次轮换会回到之前的武将。", "木乃伊角色不能上台，不会参与剧院换将。", "换将只在本局生效，对局结束后恢复。"] },
                        { title: "幻岩粉奖励", items: ["受到剧院换将效果的武将，进入回合获得 5 幻岩粉。", "击杀其他角色获得 15 幻岩粉。", "获得对局胜利获得 30 幻岩粉。", "使用一次技能获得 1 幻岩粉。", "每次获得或消耗幻岩粉都会弹出系统提示。"] },
                        { title: "变身屋", items: ["图鉴 → 活动 → 变身屋可以将其他武将的已解锁皮肤配置为主武将的额外皮肤。", "原画 / 普通皮肤消耗 30 幻岩粉；稀有 / 史诗消耗 60；传说消耗 90；限定 / 绝版消耗 120。", "至臻皮肤不开放选择。", "额外皮肤会保存到 data.json，并出现在主武将的皮肤图鉴和换肤界面中。", "换肤按钮开启后会常驻显示，即使当前角色没有皮肤也可以打开界面查看原画或提示配置额外皮肤。"] },
                    ],
                },
                {
                    index: "05",
                    name: "技能类型与特效",
                    subtitle: "武术 · 法术 · 权术 · 技术 · 特殊",
                    tags: ["技能", "实时", "特效"],
                    intro: "美元杀武将的技能按类型分为武术、法术、权术、技术、特殊五类。同一个武将可以拥有多个不同类型的技能，技能发动时会在武将牌上播放对应类型的动画。下方列表实时读取当前分类结果。",
                    kind: "skills",
                    blocks: [
                        { title: "分类方式", items: ["按技能本身判定，不按武将整体类型统一归类。", "同一角色可以同时拥有多个类型，例如卡芙卡的言灵、颤音属法术，宣剧属权术。", "只有已归入五类的技能发动时播放动画；普通出牌与未分类技能不播放。", "类型判定不会改变技能效果。"] },
                    ],
                },
            ];

            for (const section of sections) {
                const article = createDiv(".haitu-help-section", page);
                article.id = "haitu-help-section-" + section.index;
                const header = createDiv(".haitu-help-section-header", article);
                createDiv(".haitu-help-index", header, section.index);
                const heading = createDiv(".haitu-help-heading", header);
                createDiv(".haitu-help-name", heading, section.name);
                createDiv(".haitu-help-subtitle", heading, section.subtitle);
                const tagWrap = createDiv(".haitu-help-tags haitu-help-tags-small", header);
                section.tags.forEach(label => createDiv(".haitu-help-tag", tagWrap, label));
                createDiv(".haitu-help-intro", article, section.intro);
                const blocks = createDiv(".haitu-help-blocks", article);
                for (const block of section.blocks) {
                    const card = createDiv(".haitu-help-block", blocks);
                    createDiv(".haitu-help-block-title", card, block.title);
                    const list = createDiv(".haitu-help-list", card);
                    for (const item of block.items) createDiv(".haitu-help-item", list, item);
                }
                if (section.kind === "skills") renderSkillTypeCards(article);
            }

            const footer = createDiv(".haitu-help-footer", page);
            createDiv(".haitu-help-footer-title", footer, "提示");
            createDiv(".haitu-help-footer-text", footer, "场景规则只影响本局玩法，账号数据（美元、星河纱、威望、皮肤、武将、任务与背包物品）仍保存在 data.json 中。");
        };

        const renderShopPage = () => {
            const page = createDiv(".haitu-gallery-shop-page.hs-page", grid);
            const imageBase = lib.assetURL + "extension/美元杀/image/";
            const coinIcon = { money: imageBase + "sb.png", shishibz: imageBase + "shishibz.png", xinghesha: imageBase + "currency/xinghesha.png", prestige: imageBase + "gold_rose.png" };
            const coinName = { money: "美元", shishibz: "史诗宝珠", xinghesha: "星河纱", prestige: "威望" };
            const economy = refreshCurrency() || {};
            const rerender = () => {
                refreshCurrency();
                render(shopFilter.id, { preserveScroll: true, scrollTop: content.scrollTop });
            };
            const priceTag = (parent, kind, amount) => {
                const tag = createDiv(".hs-price.is-" + kind, parent);
                const icon = document.createElement("img");
                icon.src = coinIcon[kind];
                icon.alt = coinName[kind];
                tag.appendChild(icon);
                const value = document.createElement("b");
                value.textContent = String(amount);
                tag.appendChild(value);
                return tag;
            };
            const makeButton = (parent, className, text, disabled, onClick) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = ("hs-buy " + className).trim();
                button.textContent = text;
                button.disabled = !!disabled;
                if (onClick) button.addEventListener("click", onClick);
                parent.appendChild(button);
                return button;
            };
            const pedestal = (parent, src, alt) => {
                const stand = createDiv(".hs-pedestal", parent);
                createDiv(".hs-pedestal-glow", stand);
                const icon = document.createElement("img");
                icon.className = "hs-pedestal-icon";
                icon.src = src;
                icon.alt = alt || "";
                icon.draggable = false;
                stand.appendChild(icon);
                return stand;
            };

            // ---- 横幅
            const hero = createDiv(".hs-hero", page);
            const heroCoins = createDiv(".hs-hero-coins", hero);
            for (let i = 0; i < 9; i++) {
                const coin = document.createElement("img");
                coin.src = [coinIcon.money, coinIcon.shishibz, coinIcon.xinghesha][i % 3];
                coin.alt = "";
                coin.style.left = (8 + i * 10) + "%";
                coin.style.animationDelay = (-i * 0.9) + "s";
                coin.style.animationDuration = (6 + (i % 4)) + "s";
                heroCoins.appendChild(coin);
            }
            const stall = document.createElement("img");
            stall.className = "hs-hero-stall";
            stall.src = lib.assetURL + "extension/美元杀/catalogue/assets/shop/stall.svg";
            stall.alt = "";
            stall.draggable = false;
            hero.appendChild(stall);
            const heroText = createDiv(".hs-hero-text", hero);
            createDiv(".hs-hero-kicker", heroText, "SHOP");
            createDiv(".hs-hero-title", heroText, "美元杀商城");
            const camp = drawToolkit && typeof drawToolkit.getMercenaryCamp === "function" ? drawToolkit.getMercenaryCamp() : null;
            if (camp) {
                const remain = Math.max(0, Number(camp.refreshAt) - Date.now());
                createDiv(".hs-hero-line", heroText, "营地 " + Math.floor(remain / 3600000) + " 小时 " + Math.floor((remain % 3600000) / 60000) + " 分后换一批佣兵");
            }
            const featured = camp && Array.isArray(camp.slots) ? (camp.slots.find(slot => slot.rarity === "legend" && slot.character && !slot.purchased) || camp.slots.find(slot => slot.rarity === "legend" && slot.character)) : null;
            if (featured) {
                const feature = createDiv(".hs-hero-feature", hero);
                createDiv(".hs-hero-feature-rays", feature);
                const art = createDiv(".hs-hero-feature-art", feature);
                art.style.backgroundImage = 'url("' + lib.assetURL + (featured.character.startsWith("haitu_") ? "extension/美元杀/image/character/" : "image/character/") + featured.character + '.jpg")';
                const info = createDiv(".hs-hero-feature-info", feature);
                createDiv(".hs-hero-feature-tag", info, "本轮传说佣兵");
                createDiv(".hs-hero-feature-name", info, haituStockPlainText(get.translation(featured.character)));
                priceTag(info, "prestige", camp.costs.legend || 0);
                feature.addEventListener("click", () => {
                    const tab = page.querySelector('.hs-tab[data-tab="camp"]');
                    if (tab) tab.click();
                });
            }
            if (shopNotice) {
                createDiv(".hs-notice.haitu-gallery-shop-notice", page, shopNotice);
                shopNotice = "";
            }

            // ---- 分区标签
            const tabs = [
                { id: "camp", name: "雇佣兵", icon: coinIcon.prestige },
                { id: "skin", name: "皮肤", icon: coinIcon.xinghesha },
                { id: "box", name: "自选宝箱", icon: coinIcon.shishibz },
                { id: "item", name: "道具", icon: coinIcon.money },
                { id: "fragment", name: "碎片兑换", icon: coinIcon.shishibz },
            ].filter(tab => tab.id !== "camp" || camp);
            if (!tabs.some(tab => tab.id === shopTab)) shopTab = tabs[0].id;
            const tabBar = createDiv(".hs-tabs", page);
            const sections = {};
            for (const tab of tabs) {
                const node = document.createElement("button");
                node.type = "button";
                node.className = "hs-tab" + (tab.id === shopTab ? " is-active" : "");
                node.dataset.tab = tab.id;
                const icon = document.createElement("img");
                icon.src = tab.icon;
                icon.alt = "";
                node.appendChild(icon);
                const label = document.createElement("span");
                label.textContent = tab.name;
                node.appendChild(label);
                node.addEventListener("click", () => {
                    shopTab = tab.id;
                    tabBar.querySelectorAll(".hs-tab").forEach(item => item.classList.toggle("is-active", item === node));
                    Object.entries(sections).forEach(([id, section]) => section.classList.toggle("is-active", id === shopTab));
                });
                tabBar.appendChild(node);
                sections[tab.id] = createDiv(".hs-section.is-" + tab.id + (tab.id === shopTab ? ".is-active" : ""), page);
            }

            // ---- 雇佣兵营地：四列，一屏看完
            if (camp) {
                const section = sections.camp;
                const head = createDiv(".hs-section-head", section);
                createDiv(".hs-section-title", head, "雇佣兵营地");
                const prestigeBadge = createDiv(".hs-wallet.haitu-mercenary-prestige", head);
                const thumb = document.createElement("img");
                thumb.src = coinIcon.prestige;
                thumb.alt = "";
                const amount = document.createElement("span");
                amount.textContent = "威望 " + Number(economy.prestige || 0);
                prestigeBadge.append(thumb, amount);
                const campWrap = createDiv(".hs-camp.haitu-mercenary-camp", section);
                const mercPortrait = id => {
                    let portraitPath = "";
                    try {
                        const info = get.character(id);
                        if (info && typeof info.img === "string" && info.img) portraitPath = info.img;
                        else if (info && Array.isArray(info.trashBin)) {
                            const imageTag = info.trashBin.find(value => typeof value === "string" && (value.startsWith("ext:") || value.startsWith("img:")));
                            if (imageTag) portraitPath = imageTag;
                        }
                    } catch (error) { }
                    if (portraitPath.startsWith("ext:")) portraitPath = "extension/" + portraitPath.slice(4);
                    else if (portraitPath.startsWith("img:")) portraitPath = portraitPath.slice(4);
                    if (!portraitPath) portraitPath = id.startsWith("haitu_") ? "extension/美元杀/image/character/" + id + ".jpg" : "image/character/" + id + ".jpg";
                    if (!/^(https?:|data:|blob:)/i.test(portraitPath)) portraitPath = lib.assetURL + portraitPath;
                    return portraitPath;
                };
                for (const [rarity, label] of [["common", "普通"], ["rare", "稀有"], ["epic", "史诗"], ["legend", "传说"]]) {
                    const lane = createDiv(".hs-lane.is-" + rarity, campWrap);
                    const laneHead = createDiv(".hs-lane-head", lane);
                    createDiv(".hs-lane-name", laneHead, label);
                    priceTag(laneHead, "prestige", camp.costs[rarity] || 0);
                    const list = createDiv(".hs-lane-list", lane);
                    camp.slots.filter(slot => slot.rarity === rarity).forEach((slot, groupIndex) => {
                        const card = createDiv(".hs-merc.haitu-mercenary-card", list);
                        if (slot.character) card.setAttribute("data-character-id", slot.character);
                        else card.classList.add("haitu-mercenary-empty", "is-empty");
                        if (slot.purchased) card.classList.add("is-hired");
                        const portrait = createDiv(".hs-merc-portrait", card);
                        if (slot.character) portrait.style.backgroundImage = 'url("' + mercPortrait(slot.character) + '")';
                        const body = createDiv(".hs-merc-body", card);
                        createDiv(".hs-merc-name", body, slot.character ? haituStockPlainText(get.translation(slot.character)) : "空缺");
                        const cost = camp.costs[rarity] || 0;
                        let text = "雇佣";
                        let disabled = slot.purchased || !slot.character;
                        if (slot.purchased) text = "已雇佣";
                        else if (!slot.character) text = "空缺";
                        else if (Number(economy.prestige || 0) < cost) { text = "威望不足"; disabled = true; }
                        makeButton(body, "", text, disabled, () => {
                            const result = drawToolkit.buyMercenarySlot(rarity, groupIndex);
                            if (!result.success) {
                                if (result.reason === "insufficient_prestige") shopNotice = "威望不足";
                                else if (result.reason === "already_purchased") shopNotice = "该佣兵已经雇佣过";
                                else shopNotice = "雇佣失败：" + (result.reason || "未知原因");
                            } else {
                                shopNotice = "雇佣成功：" + haituStockPlainText(get.translation(result.slot.character));
                            }
                            rerender();
                        });
                    });
                }
            }

            // ---- 皮肤
            {
                const section = sections.skin;
                const skinCatalog = drawToolkit && typeof drawToolkit.getSkinCatalog === "function" ? drawToolkit.getSkinCatalog() : [];
                const skinOwned = skinCatalog.filter(item => drawToolkit.isSkinUnlocked(item.key)).length;
                const head = createDiv(".hs-section-head", section);
                createDiv(".hs-section-title", head, "皮肤商店");
                const wallet = createDiv(".hs-wallet.haitu-skin-shop-currency", head);
                const walletIcon = document.createElement("img");
                walletIcon.className = "haitu-skin-shop-currency-icon";
                walletIcon.src = coinIcon.xinghesha;
                walletIcon.alt = "星河纱";
                const walletAmount = document.createElement("span");
                walletAmount.className = "haitu-skin-shop-currency-amount";
                walletAmount.textContent = String(Number(economy.xinghesha || 0));
                wallet.append(walletIcon, walletAmount);
                const cards = createDiv(".hs-grid.is-wide", section);
                const randomCard = createDiv(".hs-card.is-feature.is-rare.haitu-gallery-shop-skin-card", cards);
                pedestal(randomCard, imageBase + "items/common-skin.png", "随机皮肤包");
                const randomBody = createDiv(".hs-card-body", randomCard);
                createDiv(".hs-card-name", randomBody, "随机皮肤包");
                createDiv(".hs-card-desc", randomBody, "随机解锁 1 款未拥有的皮肤");
                const progress = createDiv(".hs-meter", randomBody);
                createDiv(".hs-meter-bar", progress).style.width = (skinCatalog.length ? Math.round(skinOwned / skinCatalog.length * 100) : 0) + "%";
                createDiv(".hs-meter-text", progress, "已解锁 " + skinOwned + " / " + skinCatalog.length);
                const randomFoot = createDiv(".hs-card-foot", randomCard);
                priceTag(randomFoot, "xinghesha", 30);
                makeButton(randomFoot, "haitu-skin-random-buy", "抽取 1 次", !drawToolkit || Number(economy.xinghesha || 0) < 30 || !skinCatalog.length, () => {
                    const result = drawToolkit.buyRandomSkinPack();
                    if (!result.success) {
                        if (result.reason === "all_unlocked") shopNotice = "所有皮肤均已解锁";
                        else if (result.reason === "insufficient_xinghesha") shopNotice = "星河纱不足，需要 30 星河纱";
                        else shopNotice = "随机皮肤包暂时无法使用";
                    } else {
                        shopNotice = "随机皮肤包：获得「" + result.item.skinName + "」";
                        showSkinReveal(result.item);
                    }
                    rerender();
                });
                const selectCard = createDiv(".hs-card.is-feature.is-legend.haitu-gallery-shop-skin-card", cards);
                pedestal(selectCard, imageBase + "items/super-skin.png", "自选皮肤包");
                const selectBody = createDiv(".hs-card-body", selectCard);
                createDiv(".hs-card-name", selectBody, "自选皮肤包");
                createDiv(".hs-card-desc", selectBody, "全部皮肤任你挑，重复选择返还 200 美元");
                const selectFoot = createDiv(".hs-card-foot", selectCard);
                priceTag(selectFoot, "xinghesha", 200);
                makeButton(selectFoot, "haitu-skin-select-buy", "打开自选", !drawToolkit || !skinCatalog.length, showSkinSelectDialog);
            }

            // ---- 自选宝箱
            {
                const section = sections.box;
                const head = createDiv(".hs-section-head", section);
                createDiv(".hs-section-title", head, "宝珠兑换宝箱");
                priceTag(head, "shishibz", Number(economy.shishibz || 0)).classList.add("is-wallet");
                const cards = createDiv(".hs-grid", section);
                const boxInventory = getSelectBoxInventory();
                const rarityOf = { junk: "common", rare: "rare", epic: "epic", legend: "legend" };
                selectBoxOrder.forEach(key => {
                    const meta = selectBoxMeta[key];
                    if (!meta) return;
                    const card = createDiv(".hs-card.is-" + (rarityOf[key] || key), cards);
                    pedestal(card, imageBase + meta.icon, meta.label);
                    const body = createDiv(".hs-card-body", card);
                    createDiv(".hs-card-name", body, meta.label);
                    createDiv(".hs-stock", body, "库存 " + (boxInventory[key] || 0));
                    const foot = createDiv(".hs-card-foot", card);
                    priceTag(foot, "shishibz", meta.cost);
                    makeButton(foot, "", "购买", Number(economy.shishibz || 0) < meta.cost, () => {
                        const result = buySelectBox(key, 1);
                        shopNotice = !result || !result.success ? "史诗宝珠不足，无法购买" : "购买成功：" + meta.label + " +1";
                        rerender();
                    });
                });
            }

            // ---- 道具
            {
                const section = sections.item;
                const head = createDiv(".hs-section-head", section);
                createDiv(".hs-section-title", head, "道具");
                const cards = createDiv(".hs-grid", section);
                const itemMetaMap = getItemMetaMap();
                if (!Object.keys(itemMetaMap).length && drawToolkit && typeof drawToolkit.loadItemCatalog === "function" && !shopCatalogReloading) {
                    shopCatalogReloading = true;
                    const restoreScrollTop = content.scrollTop;
                    Promise.resolve(drawToolkit.loadItemCatalog(true)).finally(() => {
                        shopCatalogReloading = false;
                        if (!page.isConnected || activeFilterId !== shopFilter.id) return;
                        render(shopFilter.id, { preserveScroll: true, scrollTop: restoreScrollTop });
                    });
                }
                const itemInventory = getItemInventory();
                const itemList = Object.keys(itemMetaMap)
                    .map(id => itemMetaMap[id])
                    .filter(meta => meta && (Number(meta.cost || 0) > 0 || Number(meta.orbCost || 0) > 0))
                    .sort((left, right) => {
                        const costDiff = Number(left.orbCost || left.cost || 0) - Number(right.orbCost || right.cost || 0);
                        if (costDiff) return costDiff;
                        return String(left.label || left.id).localeCompare(String(right.label || right.id), "zh-Hans-CN");
                    });
                if (!itemList.length) {
                    const empty = createDiv(".haitu-gallery-empty", cards);
                    createDiv(".haitu-gallery-empty-title", empty, "暂无可购买物品");
                }
                itemList.forEach(meta => {
                    const card = createDiv(".hs-card.is-item", cards);
                    if (meta.description) card.title = meta.description;
                    pedestal(card, resolveItemIcon(meta), meta.label || meta.id);
                    const body = createDiv(".hs-card-body", card);
                    createDiv(".hs-card-name", body, meta.label || meta.id);
                    if (meta.description) createDiv(".hs-card-desc", body, meta.description);
                    createDiv(".hs-stock", body, "库存 " + Number(itemInventory[meta.id] || 0));
                    const usesOrbCost = Number(meta.orbCost || 0) > 0;
                    const cost = usesOrbCost ? Number(meta.orbCost || 0) : Number(meta.cost || 0);
                    const foot = createDiv(".hs-card-foot", card);
                    priceTag(foot, usesOrbCost ? "shishibz" : "money", cost);
                    makeButton(foot, "", "购买", usesOrbCost ? Number(economy.shishibz || 0) < cost : Number(economy.money || 0) < cost, () => {
                        const result = buyItem(meta.id, 1);
                        if (!result || !result.success) shopNotice = result && result.reason === "insufficient_orbs" ? "史诗宝珠不足，无法购买" : "美元不足，无法购买";
                        else shopNotice = "购买成功：" + (meta.label || meta.id) + " +1";
                        rerender();
                    });
                });
            }

            // ---- 碎片兑换
            {
                const section = sections.fragment;
                const head = createDiv(".hs-section-head", section);
                createDiv(".hs-section-title", head, "碎片兑换宝珠");
                const rates = createDiv(".hs-rates", section);
                [["junk", "common", "普通", 5, 1], ["rare", "rare", "精品", 1, 1], ["epic", "epic", "史诗", 1, 10], ["legend", "legend", "传说", 1, 30]].forEach(([key, css, label, cost, gain]) => {
                    const rate = createDiv(".hs-rate.is-" + css, rates);
                    createDiv(".hs-rate-name", rate, label);
                    const flow = createDiv(".hs-rate-flow", rate);
                    createDiv(".hs-shard", flow, "×" + cost);
                    createDiv(".hs-rate-arrow", flow);
                    priceTag(flow, "shishibz", gain);
                });
                const fragments = getFragmentCharacters();
                const open = makeButton(section, "hs-buy-big", fragments.length ? "打开碎片背包（" + fragments.length + " 名武将有碎片）" : "暂无可兑换的碎片", !fragments.length, showFragmentExchangeBag);
                open.classList.remove("hs-buy");
            }
        };

        const finishTaskBoxOpen = result => {
            if (!result?.success) {
                const message = result?.reason === "empty_rarity_pool" ? "对应品质的美元杀武将尚未加载，礼盒未消耗" : "礼包未能打开，请检查库存或武将是否已加载";
                drawToolkit.showToast(message, "", null, "cost");
                return false;
            }
            if (!result.duplicate) {
                newCharacterSet.add(result.character);
                saveNewCharacterNames(Array.from(newCharacterSet));
            }
            Promise.resolve(result.resultTask).finally(() => {
                if (!overlay.isConnected) return;
                rebuildData();
                renderSidebarFilters(render);
                render(inventoryFilter.id, { preserveScroll: true, scrollTop: content.scrollTop });
            });
            return true;
        };
        const showTaskBoxOpenDialog = itemId => {
            if (itemId !== "xinrui_gift") {
                finishTaskBoxOpen(drawToolkit.openTaskBox(itemId));
                return;
            }
            const dialogOverlay = createDiv(".haitu-select-box-overlay", overlay);
            const dialog = createDiv(".haitu-select-box-dialog.haitu-starter-box-dialog", dialogOverlay);
            createDiv(".haitu-select-box-title", dialog, "新锐礼包 · 四选一");
            createDiv(".haitu-select-box-subtitle", dialog, "选择一名武将。已拥有的武将转为1个对应碎片，确认前不消耗礼包。");
            const list = createDiv(".haitu-select-box-grid", dialog);
            const saved = new Set(getSavedCharacterNames());
            let selection = "";
            const actions = createDiv(".haitu-select-box-actions", dialog);
            const cancel = document.createElement("button"); cancel.type = "button"; cancel.className = "haitu-select-box-cancel"; cancel.textContent = "取消";
            const confirm = document.createElement("button"); confirm.type = "button"; confirm.className = "haitu-select-box-confirm"; confirm.textContent = "确认领取武将"; confirm.disabled = true;
            actions.append(cancel, confirm);
            for (const id of STARTER_CHARACTERS) {
                const card = document.createElement("button"); card.type = "button"; card.className = "haitu-select-character-card"; card.dataset.characterId = id;
                card.disabled = get.character(id).isNull;
                const portrait = createDiv(".haitu-select-character-portrait", card);
                portrait.style.backgroundImage = 'url("' + lib.assetURL + 'extension/美元杀/image/character/' + id + '.jpg")';
                createDiv(".haitu-select-character-name", card, get.translation(id));
                createDiv(".haitu-select-character-meta", card, saved.has(id) ? "已拥有 · 获得1碎片" : "未拥有 · 获得武将");
                card.addEventListener("click", () => {
                    selection = id; confirm.disabled = false;
                    list.querySelectorAll(".haitu-select-character-card").forEach(node => node.classList.toggle("selected", node.dataset.characterId === id));
                });
                list.appendChild(card);
            }
            const closeDialog = () => { document.removeEventListener("keydown", onKey, true); dialogOverlay.remove(); };
            const onKey = event => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeDialog(); } };
            document.addEventListener("keydown", onKey, true);
            cancel.addEventListener("click", closeDialog);
            confirm.addEventListener("click", () => {
                if (!selection || confirm.disabled) return;
                confirm.disabled = true;
                const result = drawToolkit.openTaskBox(itemId, selection);
                if (finishTaskBoxOpen(result)) closeDialog();
                else confirm.disabled = false;
            });
        };

        const renderSkinGalleryPage = () => {
            const page = createDiv(".haitu-skin-gallery-page", grid);
            const skinToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (!skinToolkit || typeof skinToolkit.getSkinCatalog !== "function") {
                const empty = createDiv(".haitu-gallery-empty", page);
                createDiv(".haitu-gallery-empty-title", empty, "皮肤数据尚未加载");
                createDiv(".haitu-gallery-empty-line", empty);
                return;
            }
            const catalog = skinToolkit.getSkinCatalog();
            const unlocked = catalog.filter(item => skinToolkit.isSkinUnlocked(item.key));
            if (!unlocked.length) {
                const empty = createDiv(".haitu-gallery-empty", page);
                createDiv(".haitu-gallery-empty-title", empty, "尚未解锁任何皮肤");
                createDiv(".haitu-gallery-empty-line", empty);
                createDiv(".haitu-gallery-empty-line", empty, "可在商城购买随机或自选皮肤包");
                return;
            }
            const searchBar = createDiv(".haitu-skin-gallery-search", page);
            const searchInput = document.createElement("input");
            searchInput.type = "search";
            searchInput.className = "haitu-skin-gallery-search-input";
            searchInput.placeholder = "搜索角色名或皮肤名";
            searchBar.appendChild(searchInput);
            const listContainer = createDiv(".haitu-skin-gallery-list", page);
            const plainName = value => {
                const text = typeof get.plainText === "function" ? get.plainText(value || "") : String(value || "");
                return String(text || "").toLowerCase();
            };
            const renderGroups = keyword => {
                listContainer.innerHTML = "";
                const query = String(keyword || "").trim().toLowerCase();
                const filtered = unlocked.filter(item => {
                    if (!query) return true;
                    return plainName(item.characterName || item.character).includes(query) || plainName(item.skinName).includes(query) || String(item.character || "").toLowerCase().includes(query);
                });
                if (!filtered.length) {
                    createDiv(".haitu-gallery-empty", listContainer, "没有匹配的皮肤或角色");
                    return;
                }
                const groups = new Map();
                for (const item of filtered) {
                    if (!groups.has(item.character)) {
                        groups.set(item.character, { name: item.characterName, items: [] });
                    }
                    groups.get(item.character).items.push(item);
                }
                const sorted = Array.from(groups.entries()).sort((left, right) => left[1].name.localeCompare(right[1].name, "zh-Hans-CN"));
                for (const [character, group] of sorted) {
                    const section = createDiv(".haitu-skin-gallery-section", listContainer);
                    section.setAttribute("data-character-id", character);
                    const header = createDiv(".haitu-skin-gallery-header", section);
                    createDiv(".haitu-skin-gallery-character", header, group.name);
                    createDiv(".haitu-skin-gallery-count", header, "已解锁 " + group.items.length + " 款");
                    const grid = createDiv(".haitu-skin-gallery-grid", section);
                    for (const item of group.items) {
                        const card = createDiv(".haitu-skin-gallery-card", grid);
                        const image = document.createElement("img");
                        image.className = "haitu-skin-gallery-image";
                        image.src = item.imageUrl;
                        image.alt = item.skinName;
                        image.loading = "lazy";
                        card.appendChild(image);
                        createDiv(".haitu-skin-gallery-rarity haitu-skin-gallery-rarity-" + (item.rarity || "common"), card, item.level || "普通");
                        createDiv(".haitu-skin-gallery-name", card, item.skinName);
                    }
                }
            };
            let searchTimer = null;
            searchInput.addEventListener("input", () => {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(() => renderGroups(searchInput.value), 120);
            });
            renderGroups("");
        };

        const renderInventoryPage = () => {
            const fragmentCharacters = getFragmentCharacters();
            const page = createDiv(".haitu-gallery-inventory-page", grid);
            const fragmentSection = createDiv(".haitu-gallery-inventory-section", page);
            createDiv(".haitu-gallery-inventory-section-title", fragmentSection, "武将碎片");
            const fragmentGrid = createDiv(".haitu-gallery-inventory-fragment-grid", fragmentSection);
            const boxInventory = getSelectBoxInventory();
            fragmentCharacters.sort((left, right) => {
                const rarityDifference = rarityOrder.indexOf(left.rarity.key) - rarityOrder.indexOf(right.rarity.key);
                return rarityDifference || left.name.localeCompare(right.name, "zh-Hans-CN");
            });
            if (!fragmentCharacters.length) {
                const empty = createDiv(".haitu-gallery-empty", fragmentGrid);
                createDiv(".haitu-gallery-empty-title", empty, "暂无武将碎片");
                createDiv(".haitu-gallery-empty-line", empty);
            } else {
                fragmentCharacters.forEach(character => {
                    createFragmentCard(fragmentGrid, character);
                });
            }

            createDiv(".haitu-gallery-inventory-divider", page);

            const boxSection = createDiv(".haitu-gallery-inventory-section", page);
            createDiv(".haitu-gallery-inventory-section-title", boxSection, "自选宝箱");
            const boxGrid = createDiv(".haitu-gallery-inventory-box-grid", boxSection);
            selectBoxOrder.forEach(key => {
                const meta = selectBoxMeta[key];
                if (!meta) return;
                const boxCard = createDiv(".haitu-inventory-box-card haitu-gallery-shop-rate-" + key, boxGrid);
                const icon = document.createElement("img");
                icon.className = "haitu-inventory-box-icon";
                icon.src = lib.assetURL + "extension/美元杀/image/" + meta.icon;
                icon.alt = meta.label;
                boxCard.appendChild(icon);
                createDiv(".haitu-inventory-box-name", boxCard, meta.label);
                createDiv(".haitu-inventory-box-count", boxCard, "×" + (boxInventory[key] || 0));
                const openButton = document.createElement("button");
                openButton.type = "button";
                openButton.className = "haitu-inventory-box-open";
                openButton.textContent = "查看并打开";
                openButton.disabled = !(boxInventory[key] > 0);
                openButton.addEventListener("click", () => showSelectBoxOpenDialog(key));
                boxCard.appendChild(openButton);
            });

            const itemSection = createDiv(".haitu-gallery-inventory-section", page);
            createDiv(".haitu-gallery-inventory-section-title", itemSection, "物品");
            const itemGrid = createDiv(".haitu-gallery-inventory-box-grid", itemSection);
            const itemInventory = getItemInventory();
            const itemMetaMap = getItemMetaMap();
            const economy = drawToolkit && typeof drawToolkit.getEconomyData === "function"
                ? drawToolkit.getEconomyData()
                : { money: 0, shishibz: 0 };
            const displayEntries = [];

            const moneyCount = Number(economy.money || 0);
            if (moneyCount > 0) {
                displayEntries.push({
                    id: "money",
                    label: "美元",
                    iconSrc: lib.assetURL + "extension/美元杀/image/sb.png",
                    count: moneyCount,
                    usable: false,
                });
            }

            const orbCount = Number(economy.shishibz || 0);
            if (orbCount > 0) {
                displayEntries.push({
                    id: "shishibz",
                    label: "史诗宝珠",
                    iconSrc: lib.assetURL + "extension/美元杀/image/shishibz.png",
                    count: orbCount,
                    usable: false,
                });
            }

            const prestigeCount = Number(economy.prestige || 0);
            displayEntries.push({
                id: "prestige",
                label: "威望",
                iconSrc: lib.assetURL + "extension/美元杀/image/gold_rose.png",
                description: "杀手酒吧悬赏与雇佣兵营地使用的威望",
                count: prestigeCount,
                usable: false,
            });

            const xingheCount = Number(economy.xinghesha || 0);
            displayEntries.push({
                id: "xinghesha",
                label: "星河纱",
                iconSrc: lib.assetURL + "extension/美元杀/image/currency/xinghesha.png",
                description: "用于在商城购买皮肤包",
                count: xingheCount,
                usable: false,
            });

            const huanyanCount = Number(economy.huanyanfen || 0);
            displayEntries.push({
                id: "huanyanfen",
                label: "幻岩粉",
                iconSrc: lib.assetURL + "extension/美元杀/image/currency/huanyanfen.png",
                description: "可在活动 → 变身屋配置额外皮肤",
                count: huanyanCount,
                usable: false,
            });

            const ownedItemIds = Object.keys(itemInventory).filter(id => {
                return Number(itemInventory[id] || 0) > 0 && itemMetaMap[id];
            });
            for (const id of ownedItemIds) {
                const itemMeta = itemMetaMap[id];
                displayEntries.push({
                    id,
                    label: itemMeta.label,
                    iconSrc: resolveItemIcon(itemMeta),
                    description: itemMeta.description,
                    count: Number(itemInventory[id] || 0),
                    usable: !!itemMeta.usable,
                });
            }

            if (!displayEntries.length) {
                const empty = createDiv(".haitu-gallery-empty", itemGrid);
                createDiv(".haitu-gallery-empty-title", empty, "暂无可用物品");
                createDiv(".haitu-gallery-empty-line", empty);
            } else {
                for (const entry of displayEntries) {
                    const itemCard = createDiv(".haitu-inventory-box-card", itemGrid);
                    itemCard.title = entry.description || entry.label;
                    const icon = document.createElement("img");
                    icon.className = "haitu-inventory-box-icon";
                    icon.src = entry.iconSrc || (lib.assetURL + "extension/美元杀/image/sb.png");
                    icon.alt = entry.label;
                    itemCard.appendChild(icon);
                    createDiv(".haitu-inventory-box-name", itemCard, entry.label);
                    createDiv(".haitu-inventory-box-count", itemCard, "×" + entry.count);
                    if (entry.usable) {
                        const useButton = document.createElement("button");
                        useButton.type = "button";
                        useButton.className = "haitu-inventory-box-open";
                        useButton.textContent = "使用";
                        useButton.disabled = entry.count < 1;
                        useButton.addEventListener("click", () => {
                            if (TASK_BOX_IDS.includes(entry.id)) {
                                showTaskBoxOpenDialog(entry.id);
                                return;
                            }
                            if (entry.id === "more_shishibz") {
                                showItemUseDialog(entry.id, entry.label, entry.iconSrc, entry.count);
                                return;
                            }
                            const result = useItem(entry.id);
                            if (!result || !result.success) {
                                return;
                            }
                            refreshCurrency();
                            render(inventoryFilter.id, {
                                preserveScroll: true,
                                scrollTop: content.scrollTop,
                            });
                        });
                        itemCard.appendChild(useButton);
                    }
                }
            }
        };

        const openDrawHistory = () => {
            const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            if (!toolkit || typeof toolkit.getDrawHistory !== "function") {
                return;
            }
            const dialogOverlay = createDiv(".haitu-draw-history-overlay", overlay);
            const dialog = createDiv(".haitu-draw-history-dialog", dialogOverlay);
            const header = createDiv(".haitu-draw-history-header", dialog);
            createDiv(".haitu-draw-history-title", header, "抽卡记录");
            const closeButton = document.createElement("button");
            closeButton.type = "button";
            closeButton.className = "haitu-draw-history-close";
            closeButton.textContent = "×";
            closeButton.setAttribute("aria-label", "关闭抽卡记录");
            header.appendChild(closeButton);

            const listWrap = createDiv(".haitu-draw-history-list", dialog);
            const footer = createDiv(".haitu-draw-history-footer", dialog);
            const clearButton = document.createElement("button");
            clearButton.type = "button";
            clearButton.className = "haitu-draw-history-clear";
            clearButton.textContent = "清空记录";
            const tip = createDiv(".haitu-draw-history-tip", footer);
            const closeFooterButton = document.createElement("button");
            closeFooterButton.type = "button";
            closeFooterButton.className = "haitu-draw-history-close-footer";
            closeFooterButton.textContent = "关闭";
            footer.append(clearButton, tip, closeFooterButton);
            const rarityLabels = toolkit.rarityLabelMap || { common: "普通", junk: "普通", rare: "精品", epic: "史诗", legend: "传说" };
            const rarityClass = rarity => (rarity === "common" ? "junk" : rarity || "junk");
            const formatTime = time => {
                const date = new Date(Number(time) || Date.now());
                const pad = value => String(value).padStart(2, "0");
                return date.getMonth() + 1 + "-" + pad(date.getDate()) + " " + pad(date.getHours()) + ":" + pad(date.getMinutes());
            };
            const renderList = () => {
                const history = typeof toolkit.getDrawHistory === "function" ? toolkit.getDrawHistory() : [];
                listWrap.innerHTML = "";
                clearButton.disabled = !history.length;
                tip.textContent = history.length ? "共 " + history.length + " 条（最多保留 300 条）" : "";
                if (!history.length) {
                    createDiv(".haitu-draw-history-empty", listWrap, "还没有抽卡记录，去抽几发吧");
                    return;
                }
                for (let index = history.length - 1; index >= 0; index--) {
                    const entry = history[index];
                    const row = createDiv(".haitu-draw-history-row", listWrap);
                    createDiv(".haitu-draw-history-time", row, formatTime(entry.time));
                    const portrait = createDiv(".haitu-draw-history-portrait", row);
                    const info = createDiv(".haitu-draw-history-info", row);
                    if (entry.rewardType === "orb") {
                        portrait.classList.add("haitu-draw-history-portrait-orb");
                        const icon = document.createElement("img");
                        icon.src = lib.assetURL + "extension/美元杀/image/shishibz.png";
                        icon.alt = "史诗宝珠";
                        portrait.appendChild(icon);
                        createDiv(".haitu-draw-history-name", info, "史诗宝珠 ×" + Math.max(1, Number(entry.orbAmount) || 0));
                        createDiv(".haitu-draw-history-meta", info, "稀世珍宝");
                        continue;
                    }
                    if (portrait.setBackground) {
                        portrait.setBackground(entry.name, "character");
                    }
                    const name = typeof get.translation === "function" ? get.translation(entry.name) : entry.name;
                    createDiv(".haitu-draw-history-name", info, name || entry.name);
                    const meta = createDiv(".haitu-draw-history-meta", info);
                    const rarity = entry.rarity || "common";
                    const rarityTag = createDiv(".haitu-draw-history-rarity", meta, rarityLabels[rarity] || rarityLabels.common || "普通");
                    rarityTag.classList.add("haitu-draw-history-rarity-" + rarityClass(rarity));
                    if (entry.isNew) {
                        createDiv(".haitu-draw-history-new", meta, "NEW");
                    } else if (entry.duplicate) {
                        createDiv(".haitu-draw-history-dup", meta, "重复");
                    }
                }
            };
            const closeDialog = () => {
                document.removeEventListener("keydown", onKeydown, true);
                dialogOverlay.remove();
            };
            const onKeydown = event => {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    closeDialog();
                }
            };
            closeButton.addEventListener("click", closeDialog);
            closeFooterButton.addEventListener("click", closeDialog);
            dialogOverlay.addEventListener("click", event => {
                if (event.target === dialogOverlay) {
                    closeDialog();
                }
            });
            document.addEventListener("keydown", onKeydown, true);
            clearButton.addEventListener("click", () => {
                if (!window.confirm("确定清空全部抽卡记录吗？此操作不可撤销。")) {
                    return;
                }
                if (typeof toolkit.clearDrawHistory === "function") {
                    toolkit.clearDrawHistory();
                }
                renderList();
                if (typeof toolkit.showToast === "function") {
                    toolkit.showToast("抽卡记录已清空", "", null, "gain");
                }
            });
            renderList();
        };

        const renderDrawPage = () => {
            const drawKit = game.haituGalleryDraw || lib.haituGalleryDraw || {};
            const pools = typeof drawKit.getDrawPools === "function" ? drawKit.getDrawPools() : [];
            let activePoolId = typeof drawKit.getActiveDrawPoolId === "function" ? drawKit.getActiveDrawPoolId() : "standard";
            const drawPage = createDiv(".haitu-gallery-draw-page", grid);
            const poolList = pools.length > 1 ? createDiv(".haitu-draw-pool-list", drawPage) : null;
            if (poolList) {
                drawPage.classList.add("haitu-draw-has-pools");
            }
            const stage = createDiv(".haitu-draw-stage", drawPage);
            const banner = createDiv(".haitu-gallery-draw-banner", stage);
            const bannerImage = document.createElement("img");
            bannerImage.className = "haitu-gallery-draw-banner-image";
            bannerImage.src = lib.assetURL + "extension/美元杀/image/drawBg.jpg";
            bannerImage.alt = "抽卡展示图";
            banner.appendChild(bannerImage);
            const poolInfo = createDiv(".haitu-draw-pool-info", stage);
            const poolRarity = name => {
                const rank = (lib.rank && lib.rank.rarity) || {};
                for (const key of ["legend", "epic", "rare"]) {
                    if (Array.isArray(rank[key]) && rank[key].includes(name)) {
                        return key;
                    }
                }
                return "junk";
            };
            const plainName = name => String(get.translation(name) || name).replace(/<[^>]*>/g, "");
            const renderPoolInfo = () => {
                const pool = pools.find(item => item.id === activePoolId) || pools[0];
                if (pool) {
                    bannerImage.src = lib.assetURL + "extension/美元杀/" + pool.banner;
                    bannerImage.alt = pool.name;
                }
                poolInfo.innerHTML = "";
                const upRow = createDiv(".haitu-draw-pool-up", poolInfo);
                const upLabel = createDiv(".haitu-draw-pool-label", upRow);
                const upNames = pool ? pool.up.filter(name => lib.character && lib.character[name]) : [];
                if (upNames.length) {
                    upLabel.textContent = "本期UP";
                    const guarantee = typeof drawKit.getPoolGuarantee === "function" ? drawKit.getPoolGuarantee(pool.id) : {};
                    for (const name of upNames) {
                        const rarity = poolRarity(name);
                        const chip = createDiv(".haitu-draw-pool-chip.is-" + rarity, upRow);
                        chip.textContent = plainName(name);
                        if (guarantee[rarity === "junk" ? "common" : rarity]) {
                            chip.classList.add("is-guaranteed");
                            chip.title = "下一次该稀有度必定为UP武将";
                        }
                    }
                } else {
                    upLabel.textContent = "常驻";
                    const note = createDiv(".haitu-draw-pool-note", upRow);
                    note.textContent = "全部武将均可抽取";
                }
                const rateRow = createDiv(".haitu-draw-pool-rates", poolInfo);
                const rate = drawKit.drawRate || { legend: 0.6, epic: 1, rare: 10 };
                const limit = drawKit.pityLimit || { rare: 10, high: 90 };
                const pity = typeof drawKit.getPityState === "function" ? drawKit.getPityState() : { rareMiss: 0, highMiss: 0 };
                const addRate = (label, value, cls) => {
                    const item = createDiv(".haitu-draw-pool-rate" + (cls ? "." + cls : ""), rateRow);
                    const k = createDiv(".haitu-draw-pool-rate-key", item);
                    k.textContent = label;
                    const v = createDiv(".haitu-draw-pool-rate-value", item);
                    v.textContent = value;
                };
                addRate("传说", rate.legend + "%", "is-legend");
                addRate("史诗", rate.epic + "%", "is-epic");
                addRate("稀有", rate.rare + "%", "is-rare");
                addRate("稀有保底", Math.max(0, limit.rare - pity.rareMiss) + " 抽内");
                addRate("史诗保底", Math.max(0, limit.high - pity.highMiss) + " 抽内");
                if (poolList) {
                    for (const item of poolList.children) {
                        item.classList.toggle("active", item.dataset.pool === activePoolId);
                    }
                }
            };
            if (poolList) {
                for (const pool of pools) {
                    const item = document.createElement("button");
                    item.type = "button";
                    item.className = "haitu-draw-pool-item" + (pool.up.length ? " is-limited" : "");
                    item.dataset.pool = pool.id;
                    const thumb = document.createElement("img");
                    thumb.className = "haitu-draw-pool-thumb";
                    thumb.src = lib.assetURL + "extension/美元杀/" + pool.banner;
                    thumb.alt = "";
                    thumb.loading = "lazy";
                    const text = createDiv(".haitu-draw-pool-text", item);
                    const kind = createDiv(".haitu-draw-pool-kind", text);
                    kind.textContent = pool.up.length ? "限定 · " + pool.kind : pool.kind;
                    const name = createDiv(".haitu-draw-pool-name", text);
                    name.textContent = pool.name;
                    const sub = createDiv(".haitu-draw-pool-sub", text);
                    sub.textContent = pool.subtitle;
                    item.insertBefore(thumb, text);
                    item.addEventListener("click", () => {
                        if (activePoolId === pool.id) {
                            return;
                        }
                        activePoolId = typeof drawKit.setActiveDrawPoolId === "function" ? drawKit.setActiveDrawPoolId(pool.id) : pool.id;
                        renderPoolInfo();
                    });
                    poolList.appendChild(item);
                }
            }
            renderPoolInfo();
            const actions = createDiv(".haitu-gallery-draw-actions", stage);
            const singleButton = document.createElement("button");
            singleButton.type = "button";
            singleButton.className = "haitu-gallery-draw-button";
            singleButton.textContent = "单抽 · 160 美元";
            const tenButton = document.createElement("button");
            tenButton.type = "button";
            tenButton.className = "haitu-gallery-draw-button haitu-gallery-draw-button-primary";
            tenButton.textContent = "十连抽 · 1600 美元";
            actions.append(singleButton, tenButton);

            const historyButton = document.createElement("button");
            historyButton.type = "button";
            historyButton.className = "haitu-gallery-draw-history-button";
            historyButton.textContent = "抽卡记录";
            historyButton.title = "回顾之前的抽卡结果";
            historyButton.addEventListener("click", openDrawHistory);
            actions.appendChild(historyButton);

            const runDraw = method => {
                const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                if (!toolkit || typeof toolkit[method] !== "function") {
                    return;
                }
                singleButton.disabled = true;
                tenButton.disabled = true;
                const result = toolkit[method](activePoolId);
                if (!result || !result.success) {
                    singleButton.disabled = false;
                    tenButton.disabled = false;
                    if (result && result.reason === "insufficient_money") {
                        showExchangeDialog(result.cost);
                    }
                    return;
                }
                refreshCurrency();
                const drawnInfo = [];
                if (Array.isArray(result.draws)) {
                    for (const draw of result.draws) {
                        if (draw && typeof draw.name === "string") {
                            drawnInfo.push({
                                name: draw.name,
                                isNew: !!draw.isNew,
                            });
                        }
                    }
                } else if (result.draw && typeof result.draw.name === "string") {
                    drawnInfo.push({
                        name: result.draw.name,
                        isNew: !!result.draw.isNew,
                    });
                }

                Promise.resolve(result.resultTask).then(() => {
                    if (drawnInfo.length) {
                        const merged = new Set(getNewCharacterNames());
                        for (const info of drawnInfo) {
                            if (!info.isNew) {
                                continue;
                            }
                            merged.add(info.name);
                            newCharacterSet.add(info.name);
                        }
                        saveNewCharacterNames(Array.from(merged));
                    }
                    rebuildData();
                    renderSidebarFilters(render);
                    render(activeFilterId);
                }).finally(() => {
                    if (drawPage.isConnected) {
                        singleButton.disabled = false;
                        tenButton.disabled = false;
                    }
                });
            };
            singleButton.addEventListener("click", () => runDraw("singleDraw"));
            tenButton.addEventListener("click", () => runDraw("tenDraw"));
        };

        const renderTrainingPage = () => {
            installHaituWangyanClones();
            const page = createDiv(".haitu-fx-page", grid);
            const plain = value => {
                if (typeof value !== "string") return "";
                try {
                    const text = typeof get.plainText === "function" ? get.plainText(value) : value.replace(/<[^>]+>/g, "");
                    return String(text || "").replace(/\s+/g, " ").trim();
                } catch (error) {
                    return value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
                }
            };
            const tr = (key, fallback) => plain(lib.translate && lib.translate[key]) || fallback || key;
            const info = key => plain(lib.translate && lib.translate[key + "_info"]) || "暂无技能说明";
            const fxAsset = name => lib.assetURL + "extension/美元杀/catalogue/assets/fx-types/" + name + ".svg";

            // ---- 五类技能演出
            const head = createDiv(".haitu-fx-head", page);
            createDiv(".haitu-fx-kicker", head, "EFFECTS");
            createDiv(".haitu-fx-title", head, "技能演出");
            createDiv(".haitu-fx-hint", head, "点卡片试播");
            const effects = [
                { key: "武术", css: "martial", glyph: "武", desc: "橙红刀光、火星与冲击环；屏幕位置为全屏斜向长刀光。", tags: ["近身", "兵器", "军阵"] },
                { key: "法术", css: "magic", glyph: "法", desc: "紫罗兰法阵、六芒星符文与上升粒子。", tags: ["法术", "幻术", "言灵"] },
                { key: "权术", css: "politics", glyph: "权", desc: "金色方印、棋盘线与几何光框。", tags: ["政治", "谋略", "制衡"] },
                { key: "技术", css: "tech", glyph: "技", desc: "青绿扫描网格、故障条与电路节点；屏幕位置为全屏扫描网络。", tags: ["科技", "超能", "未来"] },
                { key: "特殊", css: "special", glyph: "异", desc: "每个特殊技能拥有独立动画；失熵为青色萤火虫扑向灯火。", tags: ["异象", "唯一"] },
            ];
            const fxGroups = game.haituSkillFxGroups || lib.haituSkillFxGroups || {};
            const typeRow = createDiv(".haitu-fx-types", page);
            for (const effect of effects) {
                const card = createDiv(".haitu-fx-type.is-" + effect.css, typeRow);
                card.title = effect.desc;
                card.dataset.type = effect.css;
                const stage = createDiv(".haitu-fx-stage", card);
                createDiv(".haitu-fx-stage-bg", stage);
                const anim = createDiv(".haitu-fx-stage-anim", stage);
                for (let i = 0; i < 6; i++) {
                    const bit = document.createElement("i");
                    bit.style.setProperty("--i", String(i));
                    anim.appendChild(bit);
                }
                createDiv(".haitu-fx-glyph", stage, effect.glyph);
                const emblem = document.createElement("img");
                emblem.className = "haitu-fx-emblem";
                emblem.src = fxAsset(effect.css);
                emblem.alt = effect.key;
                emblem.draggable = false;
                stage.appendChild(emblem);
                const foot = createDiv(".haitu-fx-type-foot", card);
                createDiv(".haitu-fx-type-name", foot, effect.key);
                const list = fxGroups[effect.css];
                if (Array.isArray(list) && list.length) createDiv(".haitu-fx-type-count", foot, String(list.length));
                const tags = createDiv(".haitu-fx-type-tags", card);
                effect.tags.forEach(tag => createDiv(".haitu-fx-chip", tags, tag));
                card.addEventListener("click", () => {
                    card.classList.remove("is-burst");
                    void card.offsetWidth;
                    card.classList.add("is-burst");
                    clearTimeout(card._haituBurstTimer);
                    card._haituBurstTimer = setTimeout(() => card.classList.remove("is-burst"), 1200);
                    try {
                        if (typeof game.haituSkillFxPreview === "function") game.haituSkillFxPreview(stage, effect.css);
                    } catch (error) { }
                });
            }

            // ---- 特训
            const guide = [
                { label: "洛神特训", type: "特训", star: 2, from: ["reluoshen"], to: ["haitu_sp_luoshen"], condition: "武将达到 2 星，且拥有【洛神】。" },
                { label: "倾国特训", type: "特训", star: 1, from: ["qingguo"], to: ["haitu_sp_qingguo"], condition: "武将达到 1 星，且拥有【倾国】。" },
                { label: "观星特训", type: "特训", star: 2, from: ["reguanxing"], to: ["haitu_sp_guanxing"], condition: "武将达到 2 星，且拥有【观星】。" },
                { label: "空城特训", type: "特训", star: 1, from: ["kongcheng"], to: ["haitu_sp_kongcheng"], condition: "武将达到 1 星，且拥有【空城】。" },
                { label: "绝情特训", type: "特训", star: 1, from: [], fromText: "任意版本【绝情】", match: "jueqing", to: ["haitu_sp_jueqing"], condition: "武将达到 1 星，且拥有任意版本的【绝情】。" },
                { label: "蛊惑特训", type: "特训", star: 1, from: [], fromText: "任意版本【蛊惑】", match: "guhuo", to: ["haitu_sp_guhuo"], condition: "武将达到 1 星，且拥有任意版本的【蛊惑】。" },
                { label: "完杀特训", type: "特训", star: 1, from: ["rewansha"], to: ["haitu_sp_wansha"], condition: "武将达到 1 星，且拥有【界 完杀】。" },
                { label: "帷幕特训", type: "特训", star: 2, from: ["reweimu"], to: ["haitu_sp_weimu"], condition: "武将达到 2 星，且拥有【界 帷幕】。" },
                { label: "乱武特训", type: "特训", star: 3, from: ["reluanwu"], to: ["haitu_sp_luanwu"], condition: "武将达到 3 星，且拥有【界 乱武】。" },
                { label: "祸首特训", type: "特训", star: 1, from: ["huoshou"], to: ["haitu_sp_huoshou"], condition: "武将达到 1 星，且拥有【祸首】。" },
                { label: "再起特训", type: "特训", star: 1, from: ["rezaiqi"], to: ["haitu_sp_zaiqi"], condition: "武将达到 1 星，且拥有【再起】。" },
                { label: "观骨悟道", type: "悟道", star: 2, from: ["clanguangu"], to: ["bolan"], condition: "武将达到 2 星，且拥有【观骨】；接受后额外获得【博览】，不移除原技能。" },
                { label: "啸咏特训", type: "特训", star: 4, from: ["clanxiaoyong"], to: ["haitu_sp_xiaoyong"], condition: "武将达到 4 星，且拥有【啸咏】。" },
                { label: "雄乱特训", type: "特训", star: 2, from: ["drlt_xiongluan"], to: ["haitu_sp_xiongluan"], condition: "武将达到 2 星，且拥有【雄乱】。" },
                { label: "从谏特训", type: "特训", star: 1, from: ["drlt_congjian"], to: ["haitu_sp_congjian"], condition: "武将达到 1 星，且拥有【从谏】。" },
                { label: "狂骨特训", type: "特训", star: 1, from: ["xinkuanggu"], to: ["haitu_sp_kuanggu"], condition: "武将达到 1 星，且拥有【狂骨】。" },
                { label: "屯田特训", type: "特训", star: 1, from: ["oltuntian"], to: ["haitu_sp_tuntian"], condition: "武将达到 1 星，且拥有【屯田】。" },
                { label: "天妒特训", type: "特训", star: 1, from: ["tiandu"], to: ["haitu_sp_tiandu"], condition: "武将达到 1 星，且拥有【天妒】。" },
                ...trainingEntries,
                { label: "遗计特训", type: "特训", star: 3, from: [], fromText: "任意版本【遗计】", match: "yiji", to: ["haitu_sp_yiji"], condition: "武将达到 3 星，且拥有任意版本的【遗计】。" },
                { label: "王衍特训", type: "特训", star: 1, from: ["sanku", "cihuang", "yangkuang"], to: ["haitu_sp_sanku", "haitu_sp_cihuang", "haitu_sp_yangkuang"], condition: "王衍达到 1 星，且同时拥有【三窟】【雌黄】【阳狂】；三枚技能会一并替换为美元杀版。", image: "image/character/wangyan.jpg" },
            ];
            // 找一位拥有原技能的武将当封面（只认非美元杀武将，名字越短越像原版）。
            const owners = new Map();
            for (const id of Object.keys(lib.character || {})) {
                const data = lib.character[id];
                const skills = Array.isArray(data) ? data[3] : data && data.skills;
                if (!Array.isArray(skills)) continue;
                for (const skill of skills) {
                    if (typeof skill !== "string") continue;
                    if (!owners.has(skill)) owners.set(skill, []);
                    owners.get(skill).push(id);
                }
            }
            const pickOwner = entry => {
                let skills = entry.from.slice();
                if (entry.match) skills = [...owners.keys()].filter(skill => skill === entry.match || skill.endsWith(entry.match));
                const ids = [];
                for (const skill of skills) for (const id of owners.get(skill) || []) ids.push(id);
                const pool = ids.filter(id => !id.startsWith("haitu_"));
                const list = pool.length ? pool : ids;
                return list.sort((a, b) => a.length - b.length || a.localeCompare(b))[0] || "";
            };
            const sourceSkills = entry => {
                if (!entry.match) return entry.from;
                const found = [...owners.keys()].filter(skill => skill === entry.match);
                return found.length ? found : [];
            };
            const fillArt = (art, entry, ownerId) => {
                if (entry.image) {
                    const portrait = ui.create.div(".haitu-fx-tile-portrait", art);
                    try { portrait.style.backgroundImage = 'url("' + lib.assetURL + entry.image + '")'; }
                    catch (error) { portrait.remove(); }
                    return;
                }
                createDiv(".haitu-fx-tile-glyph", art, tr(entry.to[0], entry.label).slice(0, 1));
                if (!ownerId) return;
                const portrait = ui.create.div(".haitu-fx-tile-portrait", art);
                try { portrait.setBackground(ownerId, "character"); } catch (error) { portrait.remove(); }
            };

            const train = createDiv(".haitu-fx-train", page);
            const trainHead = createDiv(".haitu-fx-head.is-train", train);
            createDiv(".haitu-fx-kicker", trainHead, "TRAINING");
            createDiv(".haitu-fx-title", trainHead, "特训");
            createDiv(".haitu-fx-hint", trainHead, "开局时触发 · 点开看详情");
            const chips = createDiv(".haitu-fx-filter", trainHead);
            const tileGrid = createDiv(".haitu-fx-tiles", train);
            const stars = [...new Set(guide.map(entry => entry.star))].sort((a, b) => a - b);
            let starFilter = 0;
            const chipNodes = [];
            const makeChip = (value, label) => {
                const chip = createDiv(".haitu-fx-filter-chip", chips, label);
                chip.dataset.star = String(value);
                chip.addEventListener("click", () => {
                    starFilter = value;
                    chipNodes.forEach(node => node.classList.toggle("is-active", node === chip));
                    drawTiles();
                });
                chipNodes.push(chip);
                return chip;
            };
            makeChip(0, "全部").classList.add("is-active");
            stars.forEach(star => makeChip(star, "★".repeat(star)));

            const closeDetail = () => {
                const old = page.querySelector(".haitu-fx-detail");
                if (old) old.remove();
            };
            const openDetail = (entry, ownerId) => {
                closeDetail();
                const shade = createDiv(".haitu-fx-detail", page);
                shade.addEventListener("click", event => { if (event.target === shade) closeDetail(); });
                const box = createDiv(".haitu-fx-detail-box.is-star-" + entry.star + (entry.type === "悟道" ? ".is-wudao" : ""), shade);
                const close = createDiv(".haitu-fx-detail-close", box, "×");
                close.addEventListener("click", closeDetail);
                const art = createDiv(".haitu-fx-detail-art", box);
                fillArt(art, entry, ownerId);
                createDiv(".haitu-fx-detail-stars", art, "★".repeat(entry.star));
                const body = createDiv(".haitu-fx-detail-body", box);
                const titleRow = createDiv(".haitu-fx-detail-title", body);
                createDiv(".haitu-fx-detail-name", titleRow, entry.label);
                createDiv(".haitu-fx-badge" + (entry.type === "悟道" ? ".is-wudao" : ""), titleRow, entry.type === "悟道" ? "额外获得" : "替换原技能");
                if (ownerId) createDiv(".haitu-fx-detail-owner", body, "如 " + tr(ownerId, ownerId));
                createDiv(".haitu-fx-detail-cond", body, entry.condition);
                const flow = createDiv(".haitu-fx-detail-flow", body);
                const from = sourceSkills(entry);
                const fromCol = createDiv(".haitu-fx-detail-col.is-from", flow);
                if (from.length) {
                    for (const skill of from) {
                        const item = createDiv(".haitu-fx-skill", fromCol);
                        createDiv(".haitu-fx-skill-name", item, tr(skill, skill));
                        createDiv(".haitu-fx-skill-desc", item, info(skill));
                    }
                } else {
                    createDiv(".haitu-fx-skill-name", createDiv(".haitu-fx-skill", fromCol), entry.fromText);
                }
                createDiv(".haitu-fx-detail-arrow", flow);
                const toCol = createDiv(".haitu-fx-detail-col.is-to", flow);
                for (const skill of entry.to) {
                    const item = createDiv(".haitu-fx-skill", toCol);
                    createDiv(".haitu-fx-skill-name", item, tr(skill, skill));
                    createDiv(".haitu-fx-skill-desc", item, info(skill));
                }
            };

            const tileOwners = new Map(guide.map(entry => [entry, pickOwner(entry)]));
            const drawTiles = () => {
                tileGrid.innerHTML = "";
                for (const entry of guide) {
                    if (starFilter && entry.star !== starFilter) continue;
                    const ownerId = tileOwners.get(entry);
                    const tile = createDiv(".haitu-fx-tile.is-star-" + entry.star + (entry.type === "悟道" ? ".is-wudao" : ""), tileGrid);
                    const art = createDiv(".haitu-fx-tile-art", tile);
                    fillArt(art, entry, ownerId);
                    createDiv(".haitu-fx-tile-stars", art, "★".repeat(entry.star));
                    if (entry.type === "悟道") createDiv(".haitu-fx-tile-flag", art, "悟道");
                    const body = createDiv(".haitu-fx-tile-body", tile);
                    createDiv(".haitu-fx-tile-name", body, entry.label.replace(/(特训|悟道)$/, ""));
                    const flow = createDiv(".haitu-fx-tile-flow", body);
                    const fromName = entry.from.length ? entry.from.map(skill => tr(skill, skill)).join("·") : entry.fromText.replace(/^任意版本/, "").replace(/[【】]/g, "");
                    createDiv(".haitu-fx-mini.is-from", flow, fromName.replace(/[【】]/g, ""));
                    createDiv(".haitu-fx-mini-arrow", flow);
                    createDiv(".haitu-fx-mini.is-to", flow, entry.to.length > 1 ? entry.to.length + " 技能" : tr(entry.to[0], entry.to[0]).replace(/[【】]/g, ""));
                    tile.addEventListener("click", () => openDetail(entry, ownerId));
                }
            };
            drawTiles();
        };

        const renderBanPage = () => {
            const banToolkit = game.haituBanToolkit || lib.haituBanToolkit;
            const drawToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
            const pageSize = 20;
            const page = createDiv(".haitu-gallery-ban-page", grid);

            const titleWrap = createDiv(".haitu-gallery-ban-title-wrap", page);
            const titleImage = document.createElement("img");
            titleImage.className = "haitu-gallery-ban-title-image";
            titleImage.src = lib.assetURL + "extension/美元杀/image/ban/ban_title.png";
            titleImage.alt = "禁将";
            titleWrap.appendChild(titleImage);

            if (!banToolkit) {
                createDiv(".haitu-gallery-shop-notice", page, "禁将工具未就绪，请稍后重试。");
                return;
            }

            const controls = createDiv(".haitu-gallery-ban-controls", page);

            const packLabel = createDiv(".haitu-gallery-ban-label", controls, "武将包");
            const packSelect = document.createElement("select");
            packSelect.className = "haitu-gallery-ban-select";
            packLabel.appendChild(packSelect);

            const rarityLabel = createDiv(".haitu-gallery-ban-label", controls, "品质");
            const raritySelect = document.createElement("select");
            raritySelect.className = "haitu-gallery-ban-select";
            rarityLabel.appendChild(raritySelect);

            const actionWrap = createDiv(".haitu-gallery-ban-actions", controls);
            const banBatchButton = document.createElement("button");
            banBatchButton.type = "button";
            banBatchButton.className = "haitu-gallery-shop-box-buy";
            banBatchButton.textContent = "一键禁用";
            const unbanBatchButton = document.createElement("button");
            unbanBatchButton.type = "button";
            unbanBatchButton.className = "haitu-gallery-shop-box-buy";
            unbanBatchButton.textContent = "一键解禁";
            actionWrap.append(banBatchButton, unbanBatchButton);

            const aiOption = createDiv(".haitu-gallery-ban-ai-option", controls);
            const aiCheckbox = document.createElement("input");
            aiCheckbox.type = "checkbox";
            aiCheckbox.checked = !!banToolkit.getAiCanUseWhenBanned();
            const aiText = document.createElement("span");
            aiText.textContent = "禁将时 AI 仍可选";
            aiOption.append(aiCheckbox, aiText);

            let candidates = banToolkit.getBanCandidates();
            let stats = banToolkit.getBanStats();
            const summary = createDiv(
                ".haitu-gallery-current-summary",
                page,
                "将池 " + stats.available + "/" + stats.totalPool + "；标准包已禁用 " + stats.bannedStandard + "/" + stats.maxStandardBan
            );
            summary.style.marginTop = "0";

            const makeOption = (value, text) => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = text;
                return option;
            };

            const rebuildPackOptions = () => {
                const previous = packSelect.value || "all";
                packSelect.innerHTML = "";
                packSelect.appendChild(makeOption("all", "全部武将包"));
                for (const pack of banToolkit.getPackOptions()) {
                    packSelect.appendChild(makeOption(pack.id, pack.name));
                }
                const hasPrevious = Array.from(packSelect.options).some(option => option.value === previous);
                packSelect.value = hasPrevious ? previous : "all";
            };

            const rebuildRarityOptions = () => {
                const previous = raritySelect.value || "all";
                raritySelect.innerHTML = "";
                raritySelect.appendChild(makeOption("all", "全部品质"));
                for (const rarity of banToolkit.getRarityOptions()) {
                    raritySelect.appendChild(makeOption(rarity.key, rarity.label));
                }
                const hasPrevious = Array.from(raritySelect.options).some(option => option.value === previous);
                raritySelect.value = hasPrevious ? previous : "all";
            };

            rebuildPackOptions();
            rebuildRarityOptions();

            const filterTargets = () => {
                const selectedPack = packSelect.value;
                const selectedRarity = raritySelect.value;
                return candidates.filter(item => {
                    const packOk = selectedPack === "all" || item.packId === selectedPack;
                    const rarityOk = selectedRarity === "all" || item.rarityKey === selectedRarity;
                    return packOk && rarityOk && item.owned;
                }).map(item => item.id);
            };

            const getFilteredCandidates = () => {
                const selectedPack = packSelect.value;
                const selectedRarity = raritySelect.value;
                return candidates.filter(item => {
                    const packOk = selectedPack === "all" || item.packId === selectedPack;
                    const rarityOk = selectedRarity === "all" || item.rarityKey === selectedRarity;
                    return packOk && rarityOk;
                });
            };

            const cardGrid = createDiv(".haitu-gallery-ban-grid", page);
            const pagination = createDiv(".haitu-gallery-ban-pagination", page);
            const prevPageButton = document.createElement("button");
            prevPageButton.type = "button";
            prevPageButton.className = "haitu-gallery-ban-page-button";
            prevPageButton.textContent = "上一页";
            const pageInfo = createDiv(".haitu-gallery-ban-page-info", pagination, "");
            const nextPageButton = document.createElement("button");
            nextPageButton.type = "button";
            nextPageButton.className = "haitu-gallery-ban-page-button";
            nextPageButton.textContent = "下一页";
            pagination.prepend(prevPageButton);
            pagination.appendChild(nextPageButton);
            let currentPage = 1;

            const updatePager = total => {
                const totalPages = Math.max(1, Math.ceil(total / pageSize));
                currentPage = Math.min(Math.max(1, currentPage), totalPages);
                const start = total ? (currentPage - 1) * pageSize + 1 : 0;
                const end = total ? Math.min(total, currentPage * pageSize) : 0;
                pageInfo.textContent = "第 " + currentPage + "/" + totalPages + " 页 · 显示 " + start + "-" + end + " / " + total;
                prevPageButton.disabled = currentPage <= 1;
                nextPageButton.disabled = currentPage >= totalPages;
                pagination.classList.toggle("is-hidden", total <= pageSize);
            };

            const rerenderBanSection = () => {
                const filtered = getFilteredCandidates();
                const filteredOwnedCount = filtered.filter(item => item.owned).length;
                summary.textContent =
                    "将池 " + stats.available + "/" + stats.totalPool +
                    "；标准包已禁用 " + stats.bannedStandard + "/" + stats.maxStandardBan +
                    "；当前筛选 " + filtered.length + " 名（已拥有 " + filteredOwnedCount + " 名）";
                banBatchButton.disabled = !filteredOwnedCount;
                unbanBatchButton.disabled = !filteredOwnedCount;

                cardGrid.innerHTML = "";
                const sorted = filtered.slice().sort((left, right) => {
                    if (!!left.banned !== !!right.banned) {
                        return left.banned ? 1 : -1;
                    }
                    return String(left.name).localeCompare(String(right.name), "zh-Hans-CN");
                });
                updatePager(sorted.length);
                if (!sorted.length) {
                    const empty = createDiv(".haitu-gallery-empty", cardGrid);
                    createDiv(".haitu-gallery-empty-title", empty, "当前筛选无武将");
                    createDiv(".haitu-gallery-empty-line", empty);
                    return;
                }

                const startIndex = (currentPage - 1) * pageSize;
                const currentPageList = sorted.slice(startIndex, startIndex + pageSize);
                for (const item of currentPageList) {
                    const card = createDiv(".haitu-gallery-ban-card", cardGrid);
                    card.setAttribute("data-character-id", item.id);
                    if (!item.owned) {
                        card.classList.add("is-unowned");
                    }
                    if (item.banned) {
                        card.classList.add("is-banned");
                    }
                    const portrait = createDiv(".haitu-gallery-ban-portrait", card);
                    const portraitImage = createDiv(".haitu-gallery-ban-portrait-image", portrait);
                    portraitImage.setBackground(item.id, "character");
                    const rarityKey = item.rarityKey === "common" ? "junk" : item.rarityKey;
                    createDiv(
                        ".haitu-gallery-rarity haitu-gallery-rarity-" + rarityKey + " haitu-gallery-ban-rarity",
                        portrait,
                        item.rarityLabel
                    );
                    const stars = createDiv(".haitu-gallery-ban-stars", portrait);
                    const activeStars = item.owned ? getStarCount(item.id) : 0;
                    for (let i = 0; i < 6; i++) {
                        const star = document.createElement("span");
                        star.className = "haitu-gallery-ban-star" + (i < activeStars ? " active" : "");
                        star.textContent = "★";
                        stars.appendChild(star);
                    }
                    if (item.banned) {
                        const banIcon = document.createElement("img");
                        banIcon.className = "haitu-gallery-ban-mark";
                        banIcon.src = lib.assetURL + "extension/美元杀/image/ban/ban.png";
                        banIcon.alt = "ban";
                        portrait.appendChild(banIcon);
                    }
                    createDiv(".haitu-gallery-ban-name", card, item.name, true);
                    createDiv(
                        ".haitu-gallery-ban-meta",
                        card,
                        item.packName + " · " + item.rarityLabel + (item.owned ? "" : " · 未拥有"),
                        true
                    );

                    card.addEventListener("click", () => {
                        const result = banToolkit.toggleCharacterBan(item.id);
                        if (!result || !result.success) {
                            alert(result && result.message ? result.message : "操作失败");
                            return;
                        }
                        candidates = banToolkit.getBanCandidates();
                        stats = banToolkit.getBanStats();
                        rerenderBanSection();
                    });
                }
            };

            const applyBatch = banned => {
                const targets = filterTargets();
                if (!targets.length) {
                    alert("当前筛选下没有已拥有武将可操作。");
                    return;
                }
                const result = banToolkit.setCharacterBanBatch(targets, banned);
                if (!result || !result.success) {
                    alert(result && result.message ? result.message : "操作失败");
                    return;
                }
                candidates = banToolkit.getBanCandidates();
                stats = banToolkit.getBanStats();
                rerenderBanSection();
            };

            banBatchButton.addEventListener("click", () => applyBatch(true));
            unbanBatchButton.addEventListener("click", () => applyBatch(false));
            prevPageButton.addEventListener("click", () => {
                currentPage = Math.max(1, currentPage - 1);
                rerenderBanSection();
            });
            nextPageButton.addEventListener("click", () => {
                currentPage++;
                rerenderBanSection();
            });
            aiCheckbox.addEventListener("change", () => {
                banToolkit.setAiCanUseWhenBanned(!!aiCheckbox.checked);
            });
            packSelect.addEventListener("change", () => {
                currentPage = 1;
                rerenderBanSection();
            });
            raritySelect.addEventListener("change", () => {
                currentPage = 1;
                rerenderBanSection();
            });
            rerenderBanSection();

            const refreshTasks = [];
            if (drawToolkit && typeof drawToolkit.loadRoleDataFile === "function") {
                refreshTasks.push(Promise.resolve(drawToolkit.loadRoleDataFile(true)));
            }
            if (typeof banToolkit.loadBanDataFile === "function") {
                refreshTasks.push(Promise.resolve(banToolkit.loadBanDataFile(true)));
            }
            if (refreshTasks.length) {
                Promise.allSettled(refreshTasks).finally(() => {
                    if (!page.isConnected) {
                        return;
                    }
                    candidates = banToolkit.getBanCandidates();
                    stats = banToolkit.getBanStats();
                    rebuildPackOptions();
                    rebuildRarityOptions();
                    rerenderBanSection();
                });
            }
        };

        const formatRemainingDuration = ms => {
            const remaining = Math.max(0, Math.floor(Number(ms) || 0));
            const seconds = Math.floor(remaining / 1000);
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const secs = seconds % 60;
            const hh = String(hours).padStart(2, "0");
            const mm = String(minutes).padStart(2, "0");
            const ss = String(secs).padStart(2, "0");
            return hh + ":" + mm + ":" + ss;
        };

        const renderXiulianPage = () => {
            // 修炼台：中间是法阵与打坐像，四个修炼位分在两侧
            const xiulianAsset = name => lib.assetURL + "extension/美元杀/catalogue/assets/xiulian/" + name;
            const addImage = (parent, className, name) => {
                const image = document.createElement("img");
                image.className = className;
                image.src = xiulianAsset(name);
                image.alt = "";
                image.draggable = false;
                parent.appendChild(image);
                return image;
            };
            const page = createDiv(".haitu-xiulian-page", grid);
            const decor = createDiv(".haitu-xl-decor", page);
            addImage(decor, "haitu-xl-cloud is-left", "cloud.svg");
            addImage(decor, "haitu-xl-cloud is-right", "cloud.svg");
            addImage(decor, "haitu-xl-cloud is-top", "cloud.svg");
            for (const side of ["left", "right"]) {
                const censer = createDiv(".haitu-xl-censer.is-" + side, decor);
                addImage(censer, "haitu-xl-smoke", "smoke.svg");
                addImage(censer, "haitu-xl-censer-body", "censer.svg");
            }
            const sparks = createDiv(".haitu-xl-sparks", decor);
            for (let i = 0; i < 22; i++) {
                const spark = document.createElement("i");
                spark.style.left = (4 + Math.random() * 92).toFixed(1) + "%";
                spark.style.animationDelay = (Math.random() * 9).toFixed(2) + "s";
                spark.style.animationDuration = (7 + Math.random() * 6).toFixed(2) + "s";
                spark.style.setProperty("--drift", ((Math.random() - .5) * 80).toFixed(0) + "px");
                sparks.appendChild(spark);
            }
            const leftColumn = createDiv(".haitu-xl-side.is-left", page);
            const altar = createDiv(".haitu-xl-altar", page);
            const rightColumn = createDiv(".haitu-xl-side.is-right", page);
            const circle = createDiv(".haitu-xl-circle", altar);
            createDiv(".haitu-xl-aura", circle);
            addImage(circle, "haitu-xl-ring-outer", "rune-ring.svg");
            addImage(circle, "haitu-xl-ring-inner", "inner-ring.svg");
            addImage(circle, "haitu-xl-lotus", "lotus.svg");
            addImage(circle, "haitu-xl-sage", "sage.svg");
            const altarInfo = createDiv(".haitu-xl-info", altar);
            createDiv(".haitu-xl-title", altarInfo, "修炼台");
            const altarSummary = createDiv(".haitu-xl-summary", altarInfo);
            const claimAllButton = document.createElement("button");
            claimAllButton.type = "button";
            claimAllButton.className = "haitu-xl-claim-all";
            claimAllButton.textContent = "一键领取";
            altarInfo.appendChild(claimAllButton);
            createDiv(".haitu-xl-rule", altarInfo, "每个品质一个修炼位 · 挂机 12 小时得 1 个碎片");

            const rarityLabelMap = {
                legend: "传说",
                epic: "史诗",
                rare: "精品",
                junk: "普通",
            };

            const openSelectDialog = rarityKey => {
                const candidates = xiulianManager.getCandidates(drawToolkit, rarityKey)
                    .map(id => {
                        const pack = getCharacterPack(id);
                        return {
                            id,
                            name: get.translation(id) || id,
                            packName: pack.name,
                        };
                    })
                    .sort((left, right) => left.name.localeCompare(right.name, "zh-Hans-CN"));

                const dialogOverlay = createDiv(".haitu-select-box-overlay", overlay);
                const dialog = createDiv(".haitu-select-box-dialog", dialogOverlay);
                createDiv(".haitu-select-box-title", dialog, rarityLabelMap[rarityKey] + "修炼位");
                createDiv(".haitu-select-box-subtitle", dialog, "选择 1 名已拥有武将，开始 12 小时修炼");
                const list = createDiv(".haitu-select-box-list", dialog);
                const sectionNode = createDiv(".haitu-select-box-section", list);
                createDiv(".haitu-select-box-section-title", sectionNode, "可选武将（" + candidates.length + "）");
                const gridNode = createDiv(".haitu-select-box-grid", sectionNode);

                const selected = { id: "" };
                const actions = createDiv(".haitu-select-box-actions", dialog);
                const cancelButton = document.createElement("button");
                cancelButton.type = "button";
                cancelButton.className = "haitu-select-box-cancel";
                cancelButton.textContent = "取消";
                const confirmButton = document.createElement("button");
                confirmButton.type = "button";
                confirmButton.className = "haitu-select-box-confirm";
                confirmButton.textContent = "开始修炼";
                confirmButton.disabled = true;
                actions.append(cancelButton, confirmButton);

                if (!candidates.length) {
                    createDiv(".haitu-select-box-empty", gridNode, "当前品质暂无已拥有武将");
                } else {
                    candidates.forEach(item => {
                        const card = document.createElement("div");
                        card.className = "haitu-select-character-card";
                        card.setAttribute("role", "button");
                        card.tabIndex = 0;
                        card.setAttribute("data-character-id", item.id);
                        const portrait = createDiv(".haitu-select-character-portrait", card);
                        portrait.setBackground(item.id, "character");
                        createDiv(".haitu-select-character-name", card, item.name, true);
                        createDiv(".haitu-select-character-meta", card, item.packName || "其他武将");
                        const select = () => {
                            selected.id = item.id;
                            const cards = gridNode.querySelectorAll(".haitu-select-character-card");
                            cards.forEach(node => {
                                const matched = node.getAttribute("data-character-id") === selected.id;
                                node.classList.toggle("selected", matched);
                            });
                            confirmButton.disabled = !selected.id;
                        };
                        card.addEventListener("click", select);
                        card.addEventListener("keydown", event => {
                            if (event.key !== "Enter" && event.key !== " ") return;
                            event.preventDefault();
                            select();
                        });
                        gridNode.appendChild(card);
                    });
                }

                const closeDialog = () => {
                    document.removeEventListener("keydown", onDialogKeydown, true);
                    dialogOverlay.remove();
                };
                const onDialogKeydown = event => {
                    if (event.key !== "Escape") return;
                    event.preventDefault();
                    event.stopPropagation();
                    closeDialog();
                };

                cancelButton.addEventListener("click", closeDialog);
                dialogOverlay.addEventListener("click", event => {
                    if (event.target === dialogOverlay) closeDialog();
                });
                confirmButton.addEventListener("click", () => {
                    if (!selected.id) {
                        return;
                    }
                    confirmButton.disabled = true;
                    Promise.resolve(xiulianManager.startTraining(drawToolkit, rarityKey, selected.id)).then(result => {
                        if (!result || !result.success) {
                            confirmButton.disabled = false;
                            return;
                        }
                        closeDialog();
                        render(xiulianFilter.id, {
                            preserveScroll: true,
                            scrollTop: content.scrollTop,
                        });
                    });
                });
                document.addEventListener("keydown", onDialogKeydown, true);
            };

            const claimSlotReward = rarityKey => {
                Promise.resolve(xiulianManager.claimByRarity(drawToolkit, rarityKey)).then(result => {
                    if (!result || !result.success) {
                        return;
                    }
                    render(xiulianFilter.id, {
                        preserveScroll: true,
                        scrollTop: content.scrollTop,
                    });
                });
            };

            const rarityColorMap = {
                legend: "#ffd23f",
                epic: "#ff7ad9",
                rare: "#36e2ff",
                junk: "#c9c3e6",
            };
            let slotSignature = "";
            let slotViews = [];

            const buildSlotCard = (slot, parent) => {
                const record = slot.record || {};
                const state = !slot.characterId ? "empty" : record.finish ? "done" : "running";
                const card = createDiv(".haitu-xl-slot.is-" + slot.rarity + ".is-" + state, parent);
                card.style.setProperty("--c", rarityColorMap[slot.rarity] || "#ffd23f");
                const ring = createDiv(".haitu-xl-ring", card);
                const portrait = createDiv(".haitu-xl-portrait", ring);
                const body = createDiv(".haitu-xl-slot-body", card);
                createDiv(".haitu-xl-slot-rarity", body, rarityLabelMap[slot.rarity] + "修炼位");
                const view = { slot, state, ring, timer: null };
                if (state === "empty") {
                    createDiv(".haitu-xl-plus", portrait, "+");
                    ring.title = "选择武将开始修炼";
                    ring.addEventListener("click", () => openSelectDialog(slot.rarity));
                    createDiv(".haitu-xl-name", body, "空闲中");
                    createDiv(".haitu-xl-timer.is-idle", body, "点击选择武将");
                    const actions = createDiv(".haitu-xl-actions", body);
                    const selectButton = document.createElement("button");
                    selectButton.type = "button";
                    selectButton.className = "haitu-xl-btn is-primary";
                    selectButton.textContent = "选择武将";
                    selectButton.addEventListener("click", () => openSelectDialog(slot.rarity));
                    actions.appendChild(selectButton);
                    return view;
                }
                portrait.setBackground(slot.characterId, "character");
                createDiv(".haitu-xl-name", body, get.translation(slot.characterId) || slot.characterId, true);
                view.timer = createDiv(".haitu-xl-timer", body);
                const actions = createDiv(".haitu-xl-actions", body);
                if (state === "done") {
                    createDiv(".haitu-xl-done-tag", ring, "可领取");
                    ring.title = "领取碎片";
                    ring.addEventListener("click", () => claimSlotReward(slot.rarity));
                    const claimButton = document.createElement("button");
                    claimButton.type = "button";
                    claimButton.className = "haitu-xl-btn is-primary";
                    claimButton.textContent = "领取碎片";
                    claimButton.addEventListener("click", () => claimSlotReward(slot.rarity));
                    actions.appendChild(claimButton);
                }
                const changeButton = document.createElement("button");
                changeButton.type = "button";
                changeButton.className = "haitu-xl-btn";
                changeButton.textContent = "更换武将";
                changeButton.addEventListener("click", () => openSelectDialog(slot.rarity));
                actions.appendChild(changeButton);
                return view;
            };

            const updateTimers = () => {
                const now = Date.now();
                let running = 0, done = 0, soonest = Infinity;
                for (const view of slotViews) {
                    const record = view.slot.record || {};
                    if (view.state === "done") {
                        done++;
                        view.ring.style.setProperty("--p", "360deg");
                        if (view.timer) view.timer.textContent = "修炼完成";
                        continue;
                    }
                    if (view.state !== "running") continue;
                    running++;
                    const start = Number(record.start || 0), end = Number(record.end || 0);
                    const remaining = Math.max(0, end - now);
                    soonest = Math.min(soonest, remaining);
                    const ratio = end > start ? Math.min(1, Math.max(0, (now - start) / (end - start))) : 0;
                    view.ring.style.setProperty("--p", (ratio * 360).toFixed(1) + "deg");
                    if (view.timer) view.timer.textContent = formatRemainingDuration(remaining);
                }
                altarSummary.innerHTML = "";
                createDiv(".haitu-xl-stat", altarSummary, "修炼中 <b>" + running + "</b>", true);
                createDiv(".haitu-xl-stat", altarSummary, "可领取 <b>" + done + "</b>", true);
                createDiv(".haitu-xl-stat", altarSummary, "最快完成 <b>" + (soonest === Infinity ? "--:--:--" : formatRemainingDuration(soonest)) + "</b>", true);
                claimAllButton.hidden = !done;
                altar.classList.toggle("is-active", running > 0);
                altar.classList.toggle("is-ready", done > 0);
            };

            const buildSlots = () => {
                const slots = xiulianManager.getSlots(drawToolkit);
                const signature = slots.map(slot => slot.rarity + ":" + slot.characterId + ":" + (slot.record && slot.record.finish ? 1 : 0)).join("|");
                if (signature !== slotSignature) {
                    slotSignature = signature;
                    leftColumn.innerHTML = "";
                    rightColumn.innerHTML = "";
                    slotViews = slots.map((slot, index) => buildSlotCard(slot, index < 2 ? leftColumn : rightColumn));
                } else {
                    slotViews.forEach((view, index) => { view.slot = slots[index]; });
                }
                updateTimers();
            };

            claimAllButton.addEventListener("click", () => {
                claimAllButton.disabled = true;
                const ready = xiulianManager.getSlots(drawToolkit).filter(slot => slot.characterId && slot.record && slot.record.finish);
                ready.reduce((chain, slot) => chain.then(() => xiulianManager.claimByRarity(drawToolkit, slot.rarity)), Promise.resolve())
                    .finally(() => render(xiulianFilter.id, { preserveScroll: true, scrollTop: content.scrollTop }));
            });

            Promise.resolve(xiulianManager.loadData()).then(() => {
                if (!page.isConnected) {
                    return;
                }
                buildSlots();
            });

            xiulianTicker = setInterval(() => {
                if (!page.isConnected) {
                    clearInterval(xiulianTicker);
                    xiulianTicker = null;
                    return;
                }
                buildSlots();
            }, 1000);
        };

        const renderSocialPage = () => {
            const getSocialDisplayName = account => {
                if (!account || typeof account !== "object") {
                    return "无名账号";
                }
                const nickName = String(account.nickName || "").trim();
                const realName = String(account.realName || "").trim();
                const id = String(account.id || "").trim();
                if (account.known && realName && realName !== "???") {
                    return realName;
                }
                return nickName || id || "无名账号";
            };
            const formatAttitudeText = value => {
                const number = Number(value);
                const safe = Number.isFinite(number) ? Math.trunc(number) : 0;
                if (safe > 0) {
                    return "+" + safe;
                }
                return String(safe);
            };
            const getAttitudeColor = value => {
                const number = Number(value);
                const safe = Number.isFinite(number) ? Math.trunc(number) : 0;
                if (safe < 0) {
                    return "#d95b5b";
                }
                if (safe > 50) {
                    return "#73c06a";
                }
                return "";
            };
            const selfAvatarId = [
                lib.config && lib.config.connect_avatar,
                game.me && game.me.name1,
                game.me && game.me.name,
                "caocao",
            ].filter(id => typeof id === "string" && id).find(id => lib.character && lib.character[id]) || "caocao";
            const page = createDiv(".haitu-social-page.haitu-social-phone-page", grid);
            const phone = createSocialPhone({
                host: page,
                manager: virtualAccManager,
                selfName: (typeof get.connectNickname === "function" ? get.connectNickname() : "") || "无名玩家",
                paintSelf: node => {
                    try { node.setBackground(selfAvatarId, "character"); } catch (error) { }
                },
                displayName: getSocialDisplayName,
                attitudeText: formatAttitudeText,
                attitudeColor: getAttitudeColor,
                onOpenChat: id => {
                    activeSocialAccountId = id;
                    selectedSocialOptionId = "";
                },
                onCloseChat: () => {
                    activeSocialAccountId = "";
                    selectedSocialOptionId = "";
                },
                onGift: account => {
                    if (!account || phone.sheetHost.firstChild) return;
                    openGiftDialog(account);
                },
                onAccounts: accounts => {
                    if (drawToolkit && drawToolkit.taskSystem && typeof drawToolkit.taskSystem.recordAffection100 === "function") {
                        for (const account of accounts) {
                            if (Number(account.attitude) >= 100) drawToolkit.taskSystem.recordAffection100(account.id);
                        }
                    }
                },
            });
            socialChatOverlay = phone.sheetHost;

            const renderAccountList = () => {
                if (!page.isConnected) {
                    return;
                }
                phone.refresh();
            };

            const buildGiftEntries = account => {
                const economy = drawToolkit && typeof drawToolkit.getEconomyData === "function"
                    ? drawToolkit.getEconomyData()
                    : { money: 0, shishibz: 0, selectBoxes: {} };
                const itemInventory = getItemInventory();
                const itemMetaMap = getItemMetaMap();
                const boxInventory = getSelectBoxInventory();
                const entries = [];

                const orbAmount = Math.max(0, Math.floor(Number(economy.shishibz) || 0));
                if (orbAmount > 0) {
                    entries.push({
                        kind: "orb",
                        giftId: "shishibz",
                        label: "史诗宝珠",
                        stock: orbAmount,
                        icon: lib.assetURL + "extension/美元杀/image/shishibz.png",
                    });
                }

                ["junk", "rare", "epic", "legend"].forEach(rarity => {
                    const count = Math.max(0, Math.floor(Number(boxInventory[rarity]) || 0));
                    if (!count) {
                        return;
                    }
                    const meta = selectBoxMeta[rarity] || {};
                    entries.push({
                        kind: "selectBox",
                        rarity,
                        giftId: "selectBox_" + rarity,
                        label: String(meta.label || (rarity + " 自选箱")),
                        stock: count,
                        icon: meta.icon ? lib.assetURL + "extension/美元杀/image/" + meta.icon : "",
                        boxCost: Math.max(1, Math.floor(Number(meta.cost) || 1)),
                    });
                });

                Object.keys(itemInventory).forEach(itemId => {
                    const count = Math.max(0, Math.floor(Number(itemInventory[itemId]) || 0));
                    if (!count) {
                        return;
                    }
                    if (itemId === "money" || itemId === "xinghesha" || itemId === "prestige") return;
                    const meta = itemMetaMap[itemId] || { id: itemId, label: itemId, cost: 0, attitude: 1 };
                    entries.push({
                        kind: "item",
                        itemId,
                        giftId: itemId,
                        label: meta.label || itemId,
                        stock: count,
                        icon: resolveItemIcon(meta),
                        cost: Math.max(0, Math.floor(Number(meta.cost) || 0)),
                        attitude: Math.max(1, Math.floor(Number(meta.attitude) || 1)),
                    });
                });

                return entries;
            };

            const openGiftDialog = account => {
                if (!account || !socialChatOverlay || !socialChatOverlay.isConnected) {
                    return;
                }
                const entries = buildGiftEntries(account);
                const dialog = createDiv(".haitu-social-gift-dialog", socialChatOverlay);
                const header = createDiv(".haitu-social-gift-header", dialog);
                createDiv(".haitu-social-gift-title", header, "送礼给 " + getSocialDisplayName(account));
                const closeBtn = document.createElement("button");
                closeBtn.type = "button";
                closeBtn.className = "haitu-social-gift-close";
                closeBtn.textContent = "关闭";
                header.appendChild(closeBtn);

                const tip = createDiv(
                    ".haitu-social-gift-tip",
                    dialog,
                    "美金、星河纱与威望不可赠送；可赠送史诗宝珠、自选宝箱或礼物。普通礼物默认+1，喜欢则×2；每1宝珠+1。"
                );
                tip.style.whiteSpace = "normal";

                const list = createDiv(".haitu-social-gift-list", dialog);
                const actions = createDiv(".haitu-social-gift-actions", dialog);
                const cancelButton = document.createElement("button");
                cancelButton.type = "button";
                cancelButton.className = "haitu-social-gift-btn";
                cancelButton.textContent = "取消";
                const confirmButton = document.createElement("button");
                confirmButton.type = "button";
                confirmButton.className = "haitu-social-gift-btn haitu-social-gift-btn-primary";
                confirmButton.textContent = "确认赠送";
                confirmButton.disabled = true;
                actions.append(cancelButton, confirmButton);

                const state = {
                    gift: null,
                    amount: 0,
                };

                const closeDialog = () => {
                    dialog.remove();
                };

                const updateConfirmState = () => {
                    confirmButton.disabled = !state.gift || state.amount <= 0;
                };

                if (!entries.length) {
                    createDiv(".haitu-social-empty", list, "背包中没有可赠送物品");
                } else {
                    entries.forEach(entry => {
                        const row = createDiv(".haitu-social-gift-row", list);
                        if (entry.icon) {
                            const icon = document.createElement("img");
                            icon.className = "haitu-social-gift-icon";
                            icon.src = entry.icon;
                            icon.alt = entry.label;
                            row.appendChild(icon);
                        }
                        const info = createDiv(".haitu-social-gift-info", row);
                        createDiv(".haitu-social-gift-name", info, entry.label);
                        createDiv(".haitu-social-gift-stock", info, "持有：" + entry.stock);
                        const amountInput = document.createElement("input");
                        amountInput.type = "number";
                        amountInput.className = "haitu-social-gift-input";
                        amountInput.min = entry.kind === "money" ? "1000" : "1";
                        amountInput.max = String(entry.stock);
                        amountInput.step = entry.kind === "money" ? "1000" : "1";
                        amountInput.value = entry.kind === "money"
                            ? String(Math.min(entry.stock, 1000))
                            : "1";
                        row.appendChild(amountInput);

                        const pick = () => {
                            let value = Math.floor(Number(amountInput.value) || 0);
                            if (entry.kind === "money") {
                                value = Math.max(1000, value);
                            } else {
                                value = Math.max(1, value);
                            }
                            value = Math.min(entry.stock, value);
                            amountInput.value = String(value);
                            state.gift = entry;
                            state.amount = value;
                            const rows = list.querySelectorAll(".haitu-social-gift-row");
                            rows.forEach(node => node.classList.remove("active"));
                            row.classList.add("active");
                            updateConfirmState();
                        };
                        row.addEventListener("click", pick);
                        amountInput.addEventListener("input", pick);
                    });
                }

                cancelButton.addEventListener("click", closeDialog);
                closeBtn.addEventListener("click", closeDialog);

                confirmButton.addEventListener("click", () => {
                    if (!state.gift || !state.amount) {
                        return;
                    }
                    // if (socialGiftUsedThisBoot) {
                    //     if (drawToolkit && typeof drawToolkit.showToast === "function") {
                    ////        drawToolkit.showToast("今天已经送的够多了", "", null, "cost");
                    //     }
                    // return;
                    //  }
                    const gift = state.gift;
                    const amount = state.amount;
                    const eligibility = virtualAccManager.canReceiveGift(account.id, gift.giftId);
                    if (!eligibility.success) {
                        drawToolkit.showToast("红名角色不接受美元，请改送宝珠或礼物", "", null, "cost");
                        closeDialog();
                        return;
                    }
                    let consumeResult = { success: false, reason: "invalid" };
                    let baseAttitude = 0;
                    let moneyGain = 0;

                    if (gift.kind === "money") {
                        if (amount < 1000) {
                            return;
                        }
                        consumeResult = consumeGiftResource({ kind: "money", amount });
                        baseAttitude = Math.floor(amount / 1000);
                        moneyGain = amount;
                    } else if (gift.kind === "orb") {
                        consumeResult = consumeGiftResource({ kind: "orb", amount });
                        baseAttitude = amount;
                        moneyGain = amount * 1000;
                    } else if (gift.kind === "selectBox") {
                        consumeResult = consumeGiftResource({ kind: "selectBox", rarity: gift.rarity, amount });
                        baseAttitude = amount;
                        moneyGain = Math.max(1, Math.floor(Number(gift.boxCost) || 1)) * 1000 * amount;
                    } else if (gift.kind === "item") {
                        consumeResult = consumeGiftResource({ kind: "item", itemId: gift.itemId, amount });
                        const itemAttitude = Math.max(1, Math.floor(Number(gift.attitude) || 1));
                        baseAttitude = itemAttitude * amount;
                        moneyGain = Math.max(0, Math.floor(Number(gift.cost) || 0)) * amount;
                    }

                    if (!consumeResult || !consumeResult.success || baseAttitude <= 0) {
                        return;
                    }

                    const applyResult = virtualAccManager.applyGift(account.id, {
                        giftId: gift.giftId,
                        giftLabel: gift.label + " x" + amount,
                        baseAttitude,
                        moneyGain,
                    });
                    if (!applyResult || !applyResult.success) {
                        return;
                    }
                    socialGiftUsedThisBoot = true;
                    if (drawToolkit && drawToolkit.taskSystem && typeof drawToolkit.taskSystem.recordCounter === "function") {
                        drawToolkit.taskSystem.recordCounter("giftsGiven", 1, "daily");
                    }
                    if (drawToolkit && drawToolkit.taskSystem && typeof drawToolkit.taskSystem.recordAffection100 === "function" && Number(applyResult.attitude) >= 100) {
                        drawToolkit.taskSystem.recordAffection100(account.id);
                    }
                    if (drawToolkit && typeof drawToolkit.showToast === "function") {
                        const suffix = applyResult.liked ? "（喜好加成 ×2）" : "";
                        drawToolkit.showToast(
                            "送礼成功：" + gift.label + " x" + amount + "，好感 +" + applyResult.gain + suffix,
                            gift.icon || "",
                            null,
                            "gain"
                        );
                    }
                    if (applyResult.bondedNow) {
                        const bondedCharacterId = String(account.characterId || "").trim();
                        const rewardResult = drawToolkit && typeof drawToolkit.grantCharacterDrawReward === "function"
                            ? drawToolkit.grantCharacterDrawReward(bondedCharacterId)
                            : null;
                        if (rewardResult && rewardResult.success) {
                            confirmButton.disabled = true;
                            closeDialog();
                            Promise.resolve(rewardResult.resultTask).then(() => {
                                if (rewardResult.draw.isNew) {
                                    const merged = new Set(getNewCharacterNames());
                                    merged.add(rewardResult.character);
                                    newCharacterSet.add(rewardResult.character);
                                    saveNewCharacterNames(Array.from(merged));
                                }
                            }).finally(() => {
                                rebuildData();
                                renderSidebarFilters(render);
                                closeDialog();
                                renderAccountList();
                                openChatWindow(account.id);
                            });
                            return;
                        }
                    }
                    closeDialog();
                    renderAccountList();
                    openChatWindow(account.id);
                });
            };

            const openChatWindow = accountId => {
                if (!page.isConnected) {
                    return;
                }
                phone.openChat(accountId);
            };

            Promise.resolve(virtualAccManager.loadData()).then(() => {
                if (!page.isConnected) {
                    return;
                }
                activeSocialAccountId = "";
                selectedSocialOptionId = "";
                phone.setLoading(false);
            });

            socialTicker = setInterval(() => {
                if (!page.isConnected) {
                    clearInterval(socialTicker);
                    socialTicker = null;
                    return;
                }
                const accounts = virtualAccManager.getAccounts();
                if (!accounts.length) {
                    return;
                }
                const target = accounts[Math.floor(Math.random() * accounts.length)];
                const income = Math.floor(Math.random() * 9999) + 1;
                const result = virtualAccManager.addAccountMoneyById(target.id, income, {
                    showToast: false,
                });
                if (!result || !result.success) {
                    return;
                }
                renderAccountList();
            }, 30000);
        };

        const renderStatsPage = () => {
            const page = createDiv(".haitu-stats-page", grid);
            const stats = drawToolkit && typeof drawToolkit.getStats === "function"
                ? drawToolkit.getStats()
                : { modes: {}, identityRoles: {}, characters: {} };
            const readEntry = entry => {
                const games = Math.max(0, Number(entry && entry.games) || 0);
                const win = Math.min(games, Math.max(0, Number(entry && entry.win) || 0));
                return { games, win, text: games ? (win / games * 100).toFixed(1) + "%" : "—", detail: games ? win + " 胜 / " + games + " 场" : "暂无对局" };
            };

            const profile = createDiv(".haitu-stats-profile", page);
            const avatar = createDiv(".haitu-stats-avatar", profile);
            const avatarId = (lib.config && lib.config.connect_avatar) || "caocao";
            try {
                avatar.setBackground(avatarId, "character");
            } catch (error) {
                avatar.setBackground("caocao", "character");
            }
            const profileInfo = createDiv(".haitu-stats-profile-info", profile);
            const nickname = typeof get.connectNickname === "function" ? get.connectNickname() : "";
            createDiv(".haitu-stats-name", profileInfo, nickname || "无名玩家");
            const levelBox = createDiv(".haitu-stats-level", profile);
            const levelHead = createDiv(".haitu-stats-level-head", levelBox);
            const levelValue = createDiv(".haitu-stats-level-value", levelHead, "LV 1");
            const levelExp = createDiv(".haitu-stats-level-exp", levelHead, "0 / 50");
            const levelTrack = createDiv(".haitu-stats-level-track", levelBox);
            const levelFill = createDiv(".haitu-stats-level-fill", levelTrack);
            const levelHint = createDiv(".haitu-stats-level-hint", levelBox, "完成对局、击败敌人、抽卡与完成任务可获得经验");
            const refreshLevelBox = () => {
                if (!levelBox.isConnected) return;
                const state = drawToolkit && typeof drawToolkit.getLevelState === "function"
                    ? drawToolkit.getLevelState()
                    : { level: 1, exp: 0, need: 50, percent: 0, maxLevel: 30 };
                levelValue.innerHTML = state.level >= state.maxLevel
                    ? '<span class="haitu-level-label">LV</span><b>MAX</b>'
                    : '<span class="haitu-level-label">LV</span><b>' + state.level + '</b>';
                levelExp.innerHTML = state.level >= state.maxLevel
                    ? '<b>MAX</b>'
                    : '<b>' + state.exp + '</b><span>/ ' + state.need + '</span>';
                levelFill.style.width = Math.max(0, Math.min(100, state.percent || 0)) + "%";
                levelFill.classList.toggle("is-max", state.level >= state.maxLevel);
            };
            refreshLevelBox();
            game.haituRefreshLevelUI = refreshLevelBox;

            const modesWrap = createDiv(".haitu-stats-modes", page);

            const identity = readEntry((stats.modes || {}).identity);
            const identityCard = createDiv(".haitu-stats-mode-card", modesWrap);
            identityCard.classList.add("haitu-stats-identity-card");
            identityCard.setAttribute("data-stat-mode", "identity");
            const identityHead = createDiv(".haitu-stats-mode-head", identityCard);
            createDiv(".haitu-stats-rate-label", identityHead, "身份局胜率");
            createDiv(".haitu-stats-rate-value", identityHead, identity.text);
            createDiv(".haitu-stats-rate-detail", identityHead, identity.detail);
            const roleGrid = createDiv(".haitu-stats-role-grid", identityCard);
            [
                ["zhu", "主公"],
                ["zhong", "忠臣"],
                ["fan", "反贼"],
                ["nei", "内奸"],
                ["commoner", "平民"],
            ].forEach(([role, label]) => {
                const roleEntry = readEntry((stats.identityRoles || {})[role]);
                const roleCard = createDiv(".haitu-stats-role", roleGrid);
                roleCard.setAttribute("data-identity-role", role);
                createDiv(".haitu-stats-role-name", roleCard, label);
                createDiv(".haitu-stats-role-value", roleCard, roleEntry.text);
                createDiv(".haitu-stats-role-detail", roleCard, roleEntry.games ? roleEntry.win + "胜/" + roleEntry.games + "场" : "暂无");
            });

            const otherGrid = createDiv(".haitu-stats-mode-grid", modesWrap);
            [
                ["guozhan", "国战"],
                ["versusTwo", "欢乐成双"],
                ["doudizhu", "斗地主"],
            ].forEach(([key, label]) => {
                const entry = readEntry((stats.modes || {})[key]);
                const card = createDiv(".haitu-stats-mode-card", otherGrid);
                card.setAttribute("data-stat-mode", key);
                const head = createDiv(".haitu-stats-mode-head", card);
                createDiv(".haitu-stats-rate-label", head, label + "胜率");
                createDiv(".haitu-stats-rate-value", head, entry.text);
                createDiv(".haitu-stats-rate-detail", head, entry.detail);
            });

            const section = createDiv(".haitu-stats-section", page);
            createDiv(".haitu-stats-section-title", section, "常用武将 TOP 4");
            const row = createDiv(".haitu-stats-characters", section);
            const ranking = Object.entries(stats.characters || {})
                .filter(([id, count]) => {
                    if (typeof id !== "string" || !id || !(Number(count) > 0)) {
                        return false;
                    }
                    const info = get.character(id);
                    return info && !info.isNull;
                })
                .sort((left, right) => Number(right[1]) - Number(left[1]) || String(left[0]).localeCompare(String(right[0])))
                .slice(0, 4);
            if (!ranking.length) {
                createDiv(".haitu-stats-empty", row, "还没有对局记录，打一局身份局或国战试试");
                return;
            }
            ranking.forEach(([id, count], index) => {
                const card = createDiv(".haitu-stats-character", row);
                card.setAttribute("data-character-id", id);
                const art = createDiv(".haitu-stats-character-art", card);
                try {
                    art.setBackground(id, "character");
                } catch (error) { }
                createDiv(".haitu-stats-character-rank", art, "#" + (index + 1));
                createDiv(".haitu-stats-character-name", card, get.translation(id));
                createDiv(".haitu-stats-character-count", card, "出场 " + Number(count) + " 次");
            });
        };

        const render = (filterId, renderOptions = {}) => {
            if (disposeTaskPanel) { disposeTaskPanel(); disposeTaskPanel = null; }
            if (xiulianTicker) {
                clearInterval(xiulianTicker);
                xiulianTicker = null;
            }
            if (socialTicker) {
                clearInterval(socialTicker);
                socialTicker = null;
            }
            if (socialChatOverlay && socialChatOverlay.parentNode) {
                socialChatOverlay.remove();
                socialChatOverlay = null;
            }
            const preserveScroll = !!renderOptions.preserveScroll;
            const preservedScrollTop = typeof renderOptions.scrollTop === "number" ? renderOptions.scrollTop : null;
            const flashCharacterId = typeof renderOptions.flashCharacterId === "string" ? renderOptions.flashCharacterId : "";
            if (clearNewTimer) {
                clearTimeout(clearNewTimer);
                clearNewTimer = null;
            }
            const filter = getFilterById(filterId) || filters[0] || drawFilter;
            activeFilterId = filter.id;
            filterButtons.forEach((button, id) => {
                button.classList.toggle("active", id === filter.id);
                button.setAttribute("aria-selected", id === filter.id ? "true" : "false");
            });
            let visible = getFilterCharacters(filter);
            const keyword = (searchKeyword || "").trim();
            if (!["shop", "draw", "inventory", "tasks", "stats", "ban", "xiulian", "social"].includes(filter.type) && keyword) {
                const query = keyword.toLowerCase();
                const exactIdMatched = visible.filter(character => String(character.id).toLowerCase() === query);
                if (exactIdMatched.length) {
                    visible = exactIdMatched;
                } else {
                    visible = visible.filter(character => String(character.name).toLowerCase().includes(query));
                }
            }
            setRichText(currentTitle, filter.name);
            if (filter.type === "shop") {
                currentSummary.textContent = "购买皮肤包与雇佣兵，或将重复武将碎片兑换为史诗宝珠";
            } else if (filter.type === "draw") {
                currentSummary.textContent = "抽取尚未收集的武将";
            } else if (filter.type === "skins") {
                const skinToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                const skinCount = skinToolkit && typeof skinToolkit.getSkinCatalog === "function" ? skinToolkit.getSkinCatalog().filter(item => skinToolkit.isSkinUnlocked(item.key)).length : 0;
                currentSummary.textContent = "已解锁 " + skinCount + " 款皮肤，按角色查看";
            } else if (filter.type === "inventory") {
                const fragmentTotal = getFragmentCharacters().reduce((total, character) => total + getFragmentCount(character.id), 0);
                const boxTotal = Object.values(getSelectBoxInventory()).reduce((total, value) => total + Number(value || 0), 0);
                currentSummary.textContent = "当前持有 " + fragmentTotal + " 个武将碎片，" + boxTotal + " 个自选宝箱";
            } else if (filter.type === "tasks") {
                currentSummary.textContent = "活动任务仅一次，每日任务每24小时刷新";
            } else if (filter.type === "stats") {
                currentSummary.textContent = "身份局 / 国战胜率与常用武将统计（本地对局）";
            } else if (filter.type === "ban") {
                currentSummary.textContent = "禁将仅在真实模式生效，可按武将包/品质批量操作";
            } else if (filter.type === "xiulian") {
                currentSummary.textContent = "12 小时修炼完成后可领取 1 个对应武将碎片";
            } else if (filter.type === "social") {
                currentSummary.textContent = "社交账号聊天：仅预设选项与表情发送，好感达到 100 自动结识";
            } else if (filter.type === "help") {
                currentSummary.textContent = "场景玩法、产出与注意事项";
            } else if (filter.type === "training") {
                currentSummary.textContent = "五类技能特效、全部特训技能与特训条件";
            } else if (filter.type === "all") {
                currentSummary.textContent = "共 " + visible.length + " 名武将，来自 " + packages.length + " 个武将包";
            } else if (filter.type === "pack") {
                currentSummary.textContent = "该武将包已收集 " + visible.length + " 名武将";
            } else {
                currentSummary.textContent = "该等级已收集 " + visible.length + " 名武将";
            }
            grid.innerHTML = "";
            if (!preserveScroll) {
                content.scrollTop = 0;
            }
            const isToolPage = ["shop", "draw", "inventory", "skins", "tasks", "stats", "ban", "xiulian", "social", "help", "training"].includes(filter.type);
            collectionBar.style.display = isToolPage ? "none" : "";
            overlay.classList.toggle("haitu-gallery-page-social", filter.type === "social");
            overlay.classList.toggle("haitu-gallery-page-xiulian", filter.type === "xiulian");
            grid.classList.toggle("haitu-gallery-grid-draw", filter.type === "draw");
            grid.classList.toggle("haitu-gallery-grid-tool", filter.type === "shop" || filter.type === "inventory" || filter.type === "skins" || filter.type === "tasks" || filter.type === "stats" || filter.type === "ban" || filter.type === "xiulian" || filter.type === "social" || filter.type === "help" || filter.type === "training");
            content.classList.toggle("haitu-gallery-content-draw", filter.type === "draw");
            const pageCurrencyKinds = pageCurrencies[filter.type] || [];
            const showCurrency = pageCurrencyKinds.length > 0;
            showPageCurrencies(pageCurrencyKinds);
            if (showCurrency) refreshCurrency();
            const disableSearch = filter.type === "draw" || filter.type === "shop" || filter.type === "inventory" || filter.type === "skins" || filter.type === "tasks" || filter.type === "stats" || filter.type === "ban" || filter.type === "xiulian" || filter.type === "social" || filter.type === "help" || filter.type === "training";
            header.classList.toggle("haitu-gallery-header-no-search", disableSearch);
            header.classList.toggle("haitu-gallery-header-show-currency", showCurrency);
            searchInput.disabled = disableSearch;
            searchButton.disabled = disableSearch;
            if (disableSearch) {
                searchButton.title = "当前页面无需搜索";
            } else {
                searchButton.title = "点击搜索当前分类";
            }
            if (filter.type === "shop") {
                refreshCurrency();
                renderShopPage();
                return;
            }
            if (filter.type === "draw") {
                refreshCurrency();
                renderDrawPage();
                return;
            }
            if (filter.type === "inventory") {
                renderInventoryPage();
                return;
            }
            if (filter.type === "skins") {
                renderSkinGalleryPage();
                return;
            }
            if (filter.type === "tasks") {
                disposeTaskPanel = renderTaskPanel({
                    container: grid, system: drawToolkit.taskSystem, ready: drawToolkit.ready,
                    iconURL: task => {
                        if (task.rewardType === "money") {
                            return lib.assetURL + "extension/美元杀/image/sb.png";
                        }
                        if (task.rewardType === "prestige") {
                            return lib.assetURL + "extension/美元杀/image/gold_rose.png";
                        }
                        if (task.rewardType === "epicOrbs") {
                            return lib.assetURL + "extension/美元杀/image/shishibz.png";
                        }
                        if (task.rewardType === "multi") {
                            return lib.assetURL + "extension/美元杀/image/gold_rose.png";
                        }
                        if (task.rewardType === "selectBox") {
                            return lib.assetURL + "extension/美元杀/image/" + task.rewardKey + "_select.png";
                        }
                        return resolveItemIcon(getItemMetaMap()[task.reward]);
                    },
                    notify: message => drawToolkit.showToast(message, "", null, "gain"),
                    onChange: refreshCurrency,
                });
                return;
            }
            if (filter.type === "stats") {
                renderStatsPage();
                return;
            }
            if (filter.type === "ban") {
                renderBanPage();
                return;
            }
            if (filter.type === "xiulian") {
                renderXiulianPage();
                return;
            }
            if (filter.type === "social") {
                renderSocialPage();
                return;
            }
            if (filter.type === "help") {
                renderHelpPage();
                return;
            }
            if (filter.type === "training") {
                renderTrainingPage();
                return;
            }
            if (!visible.length) {
                const empty = createDiv(".haitu-gallery-empty", grid);
                createDiv(".haitu-gallery-empty-title", empty, "暂无已抽武将");
                createDiv(".haitu-gallery-empty-line", empty);
                if (preserveScroll && preservedScrollTop !== null) {
                    content.scrollTop = preservedScrollTop;
                }
                return;
            }
            visible.forEach(character => renderCharacter(character, grid));

            if (preserveScroll && preservedScrollTop !== null) {
                content.scrollTop = preservedScrollTop;
            }

            if (flashCharacterId) {
                const nodes = grid.querySelectorAll(".haitu-gallery-character");
                for (const node of nodes) {
                    if (node.getAttribute("data-character-id") !== flashCharacterId) {
                        continue;
                    }
                    node.classList.remove("haitu-gallery-character-upgrade-flash");
                    void node.offsetWidth;
                    node.classList.add("haitu-gallery-character-upgrade-flash");
                    const clearFlash = () => {
                        node.classList.remove("haitu-gallery-character-upgrade-flash");
                        node.removeEventListener("animationend", clearFlash);
                    };
                    node.addEventListener("animationend", clearFlash);
                    break;
                }
            }

            const pendingClear = visible.map(character => character.id).filter(id => newCharacterSet.has(id));
            if (pendingClear.length) {
                clearNewTimer = setTimeout(() => {
                    let changed = false;
                    for (const id of pendingClear) {
                        if (newCharacterSet.delete(id)) {
                            changed = true;
                        }
                    }
                    if (!changed) {
                        return;
                    }
                    saveNewCharacterNames(Array.from(newCharacterSet));
                    renderSidebarFilters(render);
                    if (overlay.isConnected) {
                        render(activeFilterId);
                    }
                }, 900);
            }
        };

        rebuildData();
        renderSidebarFilters(render);

        const runSearch = () => {
            searchKeyword = (searchInput.value || "").trim();
            render(activeFilterId);
        };
        searchButton.addEventListener("click", runSearch);
        searchInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                runSearch();
            }
        });

        let closed = false;
        const close = () => {
            if (closed) return;
            closed = true;
            if (disposeTaskPanel) { disposeTaskPanel(); disposeTaskPanel = null; }
            if (clearNewTimer) {
                clearTimeout(clearNewTimer);
                clearNewTimer = null;
            }
            if (xiulianTicker) {
                clearInterval(xiulianTicker);
                xiulianTicker = null;
            }
            if (socialTicker) {
                clearInterval(socialTicker);
                socialTicker = null;
            }
            if (socialChatOverlay && socialChatOverlay.parentNode) {
                socialChatOverlay.remove();
                socialChatOverlay = null;
            }
            document.removeEventListener("keydown", onKeydown, true);
            window.removeEventListener("haitu-economy-change", onEconomyChange);
            if (game.haituRefreshGalleryProfile === refreshBrandProfile) game.haituRefreshGalleryProfile = null;
            game.haituRefreshExternalSkins = null;
            overlay.classList.add("closing");
            setTimeout(() => {
                overlay.remove();
                if (galleryWindow === overlay) galleryWindow = null;
            }, 180);
            game.resume2();
        };
        const onKeydown = event => {
            if (event.key === "Escape") {
                if (overlay.querySelector(".haitu-exchange-overlay, .haitu-fragment-bag-overlay, .haitu-select-box-overlay")) {
                    return;
                }
                if (document.querySelector(".hk-root.hk-above")) {
                    return;
                }
                event.preventDefault();
                close();
            }
        };
        closeButton.addEventListener("click", close);
        let overlayPress = null;
        overlay.addEventListener("pointerdown", event => {
            overlayPress = event.target === overlay ? { x: event.clientX, y: event.clientY } : null;
        });
        overlay.addEventListener("pointermove", event => {
            if (!overlayPress) return;
            if (Math.abs(event.clientX - overlayPress.x) > 8 || Math.abs(event.clientY - overlayPress.y) > 8) overlayPress = null;
        });
        overlay.addEventListener("pointercancel", () => { overlayPress = null; });
        overlay.addEventListener("click", event => {
            const shouldClose = event.target === overlay && !!overlayPress;
            overlayPress = null;
            if (shouldClose) close();
        });
        document.addEventListener("keydown", onKeydown, true);
        let currencyFrame = 0;
        const onEconomyChange = () => {
            if (currencyFrame || !overlay.isConnected) return;
            currencyFrame = requestAnimationFrame(() => {
                currencyFrame = 0;
                if (overlay.isConnected) refreshCurrency();
            });
        };
        window.addEventListener("haitu-economy-change", onEconomyChange);
        game.haituRefreshExternalSkins = () => {
            if (galleryWindow !== overlay || !overlay.isConnected) return;
            render(activeFilterId, { preserveScroll: true, scrollTop: content.scrollTop });
        };

        if (initialFilter === "transform") {
            render("all");
            openTransformHouse();
            const transformOverlay = overlay.querySelector(".haitu-transform-overlay");
            if (transformOverlay) {
                overlay.classList.add("haitu-gallery-transform-only");
                const watcher = new MutationObserver(() => {
                    if (transformOverlay.isConnected) return;
                    watcher.disconnect();
                    close();
                });
                watcher.observe(overlay, { childList: true, subtree: true });
            }
        } else {
            render(initialFilter);
        }
    };

    const clearGalleryData = () => {
        game.saveExtensionConfig("美元杀", "haitu_drawNewCharacters", []);
        game.saveExtensionConfig("美元杀", "haitu_drawPityState", {
            totalDraws: 0,
            rareMiss: 0,
            highMiss: 0,
        });
        const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
        if (toolkit && typeof toolkit.clearRoleData === "function") {
            return toolkit.clearRoleData();
        }
        return Promise.resolve(false);
    };

    const purgeForbiddenSavedCharacters = () => {
        const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
        if (!toolkit || typeof toolkit.purgeForbiddenSavedCharacters !== "function") {
            return Promise.resolve({
                success: false,
                reason: "toolkit_unavailable",
            });
        }
        const loadTask = typeof toolkit.loadRoleDataFile === "function"
            ? toolkit.loadRoleDataFile(true)
            : Promise.resolve();
        return Promise.resolve(loadTask).then(() => toolkit.purgeForbiddenSavedCharacters(true));
    };

    const clearSocialChatHistory = () => {
        if (virtualAccManager && typeof virtualAccManager.clearAllChatMessages === "function") {
            return Promise.resolve(virtualAccManager.clearAllChatMessages());
        }
        if (typeof game.saveExtensionConfig === "function") {
            game.saveExtensionConfig("美元杀", "haitu_virtualAccState", {});
            return Promise.resolve({
                success: true,
                fallback: true,
            });
        }
        return Promise.resolve({
            success: false,
            reason: "save_config_unavailable",
        });
    };

    const resetAllVirtualAccountState = () => {
        if (virtualAccManager && typeof virtualAccManager.resetAllAccountStateFromTemplate === "function") {
            return Promise.resolve(virtualAccManager.resetAllAccountStateFromTemplate());
        }
        if (typeof game.saveExtensionConfig === "function") {
            game.saveExtensionConfig("美元杀", "haitu_virtualAccState", {});
        } else {
            return Promise.resolve({
                success: false,
                reason: "save_config_unavailable",
            });
        }
        if (virtualAccManager && typeof virtualAccManager.loadData === "function") {
            return Promise.resolve(virtualAccManager.loadData(true)).then(() => ({
                success: true,
                fallback: true,
            }));
        }
        return Promise.resolve({
            success: true,
            fallback: true,
        });
    };

    const normalizedCharacterPack = characterPack && typeof characterPack === "object" ? characterPack : {};
    const normalizedCardPack = typeof cardscript === "function" ? cardscript() : {};

    const haituYuanqiGetShieldMax = function (player) {
        if (!player) return 0;
        if (!player.storage) player.storage = {};
        let value = Number(player.storage.haitu_yq_shield_maxhujia);
        if (!Number.isFinite(value)) value = 0;
        player.storage.haitu_yq_shield_maxhujia = value;
        return value;
    };

    const haituYuanqiAddShieldMax = function (player, delta) {
        const value = Math.max(0, game.haituYuanqiGetShieldMax(player) + Number(delta || 0));
        player.storage.haitu_yq_shield_maxhujia = value;
        if (typeof player.update === "function") player.update();
        if (typeof player.hasSkill === "function" && typeof player.markSkill === "function" && player.hasSkill("haitu_yq_shield")) {
            player.markSkill("haitu_yq_shield");
        }
        return value;
    };

    game.haituYuanqiGetShieldMax = haituYuanqiGetShieldMax;
    game.haituYuanqiAddShieldMax = haituYuanqiAddShieldMax;

    const haituYuanqiInitShieldBase = function (player) {
        if (!player) return;
        if (!player.storage) player.storage = {};
        if (player.storage.haitu_yq_base_shield_initialized) return;
        player.storage.haitu_yq_base_shield_initialized = true;
        game.haituYuanqiAddShieldMax(player, 1);
    };

    const haituYuanqiSkillDefs = {
        "haitu_yq_shield": {
            charlotte: true,
            group: ["haitu_yq_shield_rec", "haitu_yq_gain", "haitu_yq_shield_link", "haitu_yq_shield_cold"],
            subSkill: {
                link: {
                    trigger: {
                        player: ["damageBegin4"],
                    },
                    locked: true,
                    silent: true,
                    forced: true,
                    priority: -40,
                    filter: function (event, player) {
                        if (player.hasSkill('jingcheng')) return false;
                        return event.num > 0 && event.nature && player.isLinked();
                    },
                    content: function () {
                        'step 0'
                        //trigger.cancel();
                        /*event.num=trigger.num;
                        event.nature=trigger.nature;
                        event.card=trigger.card;
                        event.cards=trigger.cards;
                        event.skill=trigger.skill;
                        event.source=trigger.source;
                        player.storage.haitu_yq_players=[];*/
                        game.haituYqLinkDamage = [];
                        game.haituYqLinkDamage['num'] = trigger.num;
                        game.haituYqLinkDamage['nature'] = trigger.nature;
                        game.haituYqLinkDamage['card'] = trigger.card;
                        game.haituYqLinkDamage['skill'] = trigger.skill;
                        game.haituYqLinkDamage['source'] = trigger.source;
                        'step 1'
                        player.link(false);
                        //player.damage(event.num,event.nature,event.card,event.cards,event.skill,event.source);
                        for (var i = 0; i < game.players.length; i++) {
                            if (game.players[i].isLinked() && game.players[i] != player) {
                                game.players[i].link(false);
                                game.players[i].addTempSkill('haitu_yq_shield_linkdam');
                                //player.storage.haitu_yq_players.push(game.players[i]);
                                //game.players[i].damage(event.num,event.nature,event.card,event.skill,event.source);
                            }
                        }
                    },
                    sub: true,
                    popup: false,
                },
                linkdam: {
                    trigger: {
                        global: ["damageEnd", "haituYqLinkDamage"],
                    },
                    charlotte: true,
                    locked: true,
                    silent: true,
                    forced: true,
                    priority: -1,
                    filter: function (event, player) {
                        if (player.hasSkill('jingcheng')) return false;
                        return game.haituYqLinkDamage;
                    },
                    content: function () {
                        'step 0'
                        event.num = game.haituYqLinkDamage['num'];
                        event.nature = game.haituYqLinkDamage['nature'];
                        event.card = game.haituYqLinkDamage['card'];
                        event.skill = game.haituYqLinkDamage['skill'];
                        event.source = game.haituYqLinkDamage['source'];
                        player.removeSkill('haitu_yq_shield_linkdam');
                        'step 1'
                        player.damage(event.num, event.nature, event.card, event.skill, event.source);
                    },
                    sub: true,
                    popup: false,
                },
                norec: {
                    sub: true,
                },
                cold: {
                    trigger: {
                        global: "roundStart",
                    },
                    silent: true,
                    locked: true,
                    forced: true,
                    filter: function (event, player) {
                        return !player.hasSkill('jingcheng');
                    },
                    content: function () {
                        if (player.hasSkill('haitu_yq_xiudun') && player.storage.haitu_yq_xiudun) {
                            player.storage.haitu_yq_xiudun--;
                        }
                        if (player.hasSkill('haitu_yq_shuangdun') && player.storage.haitu_yq_shuangdun) {
                            player.storage.haitu_yq_shuangdun--;
                        }
                    },
                    sub: true,
                },
                rec: {
                    trigger: {
                        player: "phaseBegin",
                    },
                    silent: true,
                    locked: true,
                    forced: true,
                    filter: function (event, player) {
                        return !player.hasSkill('jingcheng');
                    },
                    content: function () {
                        'step 0'
                        if (player.hasSkill('haitu_yq_xiudun') && player.hasSkill('haitu_yq_shield_norec') && !player.storage.haitu_yq_xiudun && player.countMark('haitu_yq_shield') < player.storage.haitu_yq_shield_maxhujia) {
                            player.removeSkill('haitu_yq_shield_norec');
                            player.storage.haitu_yq_xiudun = 2;
                        }
                        'step 1'
                        if (player.hasSkill('haitu_yq_shield_norec')) {
                            player.removeSkill('haitu_yq_shield_norec');
                        } else if (player.countMark('haitu_yq_shield') < player.storage.haitu_yq_shield_maxhujia) {
                            player.addMark('haitu_yq_shield', false);
                            player.update();
                        }
                    },
                    sub: true,
                    popup: false,
                },
            },
            mod: {
                maxHandcardBase: function (player, num) {
                    return num + player.countMark('haitu_yq_shield');
                },
            },
            priority: -50,
            marktext: "<img style=width:15px src=" + lib.assetURL + "extension/美元杀/image/other/haitu_yq_shield.png>",
            unique: true,
            silent: true,
            trigger: {
                player: ["damageBegin4", "loseHpBegin"],
            },
            filter: function (event, player) {
                if (player.hasSkill('jingcheng')) return false;
                return event.num > 0 && player.countMark('haitu_yq_shield') > 0;
            },
            content: function () {
                event.linkdamage = false;
                player.addTempSkill('haitu_yq_shield_norec', { player: 'die' });
                var hurt = 0;
                event.linkplayer = [];
                if (player.countMark('haitu_yq_shield')) {
                    if (trigger.source != undefined && trigger.source.hasSkill('haitu_yq_zhenshang')) {
                    } else {
                        var num = trigger.num;
                        if (player.hasSkill('haitu_yq_suidun')) {
                            if (trigger.source != undefined) trigger.source.chooseToDiscard(1, 'h', true);
                            player.addTempSkill('haitu_yq_suidun_detect');
                        }
                        if (trigger.num <= player.countMark('haitu_yq_shield') && trigger.name == 'damage') event.linkdamage = true;
                        if (trigger.num >= player.countMark('haitu_yq_shield')) {
                            if (player.hasSkill('haitu_yq_landun')) {
                                trigger.cancel();
                                player.addTempSkill('haitu_yq_landun_detect', { player: 'phaseBefore' });
                            } else {
                                if (num == player.countMark('haitu_yq_shield')) {
                                    trigger.cancel();
                                } else trigger.num = num - player.countMark('haitu_yq_shield');
                            }
                            var hurt = player.countMark('haitu_yq_shield');
                            player.removeMark('haitu_yq_shield', player.countMark('haitu_yq_shield'), false);
                            if (player.hasSkill('haitu_yq_shuangdun')) {
                                if (!player.storage.haitu_yq_shuangdun) {
                                    player.storage.haitu_yq_shuangdun = 3;
                                    player.addMark('haitu_yq_shield', player.storage.haitu_yq_shield_maxhujia, false);
                                }
                            }
                        } else {
                            trigger.cancel();
                            var hurt = num;
                            player.removeMark('haitu_yq_shield', num, false);
                        }
                    }
                }
                player.markSkill('haitu_yq_shield');
                if (hurt > 0 && _status.haituYuanqiActive) {
                    let shieldSource = trigger.source;
                    if (!shieldSource && trigger.name === "loseHp") {
                        let parentEvent = trigger.parent;
                        for (let depth = 0; parentEvent && depth < 8; depth++) {
                            if (parentEvent.player && parentEvent.player !== player) {
                                shieldSource = parentEvent.player;
                                break;
                            }
                            parentEvent = parentEvent.parent;
                        }
                    }
                    if (shieldSource && shieldSource !== player && shieldSource === game.me) {
                        const xingheToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                        if (xingheToolkit && typeof xingheToolkit.changeXinghesha === "function") {
                            const reward = hurt * 10;
                            xingheToolkit.changeXinghesha(reward, "击破护盾奖励", false);
                            game.log(shieldSource, "击破护盾奖励：获得 " + reward + " 星河纱");
                            if (typeof xingheToolkit.showXingheshaGainToast === "function") {
                                setTimeout(() => {
                                    try {
                                        xingheToolkit.showXingheshaGainToast(reward, "击破护盾奖励");
                                    } catch (error) {
                                        // ignore display errors
                                    }
                                }, 280);
                            }
                        }
                    }
                }
                if (hurt > 0) {
                    if (trigger.name == 'damage') {
                        if (trigger.animate !== false) {
                            player.$damage(trigger.source);
                            game.broadcastAll(function (nature, player) {
                                if (lib.config.animation && !lib.config.low_performance) {
                                    if (nature == 'fire') {
                                        player.$fire();
                                    }
                                    else if (nature == 'thunder') {
                                        player.$thunder();
                                    }
                                }
                            }, trigger.nature, player);
                            player.$damagepop(-hurt, trigger.nature);
                        }
                        var str = '的护盾承受了';
                        if (trigger.source) str += '来自<span class="bluetext">' + (trigger.source == player ? '自己' : get.translation(trigger.source)) + '</span>的';
                        str += get.cnNumber(hurt) + '点';
                        if (trigger.nature) str += get.translation(trigger.nature) + '属性';
                        str += '伤害';

                    } else {
                        player.$damagepop(-hurt, 'water');
                        var str = '失去了' + get.cnNumber(num) + '点护盾';
                    }
                    player.update();
                    if (player.hasSkill('haitu_yq_guidun')) player.draw(Math.abs(hurt));
                    /*next.setContent(function(){
                        var hs=player.getCards('he');
                        if(hs.length) player.discard(hs);
                    });*/
                    game.log(player, str);
                    player.update();
                    if (event.linkdamage) event.trigger("haituYqLinkDamage");
                }
            },
            intro: {
                name: "护盾",
                content: function (storage, player, skill) {
                    var maxhujia = game.haituYuanqiGetShieldMax(player);
                    if (player.hasSkill('haitu_yq_hudun')) {
                        maxhujia = '<span class=\"hujia\" style=\"color:#00BFFF\">' + maxhujia + '</span>';
                    }
                    if (player.hasSkill('haitu_yq_shuangdun')) {
                        maxhujia = '<span class=\"hujia\" style=\"color:#DB7093\">' + maxhujia + '</span>';
                    }
                    if (player.hasSkill('haitu_yq_jindun') && player.storage.haitu_yq_jindun && player.storage.haitu_yq_jindun > 0) {
                        maxhujia = '<span class=\"hujia\" style=\"color:#FFA500\">' + maxhujia + '</span>';
                    }
                    var str = '护盾值：' + player.countMark('haitu_yq_shield') + '/' + maxhujia;
                    if (!player.hasSkill('haitu_yq_shield_norec')) {
                        var str = str + '<li>下回合开始时恢复一点护盾';
                    } else if (player.hasSkill('haitu_yq_xiudun') && !player.storage.haitu_yq_xiudun) {
                        var str = str + '<li><span class=\"hujia\" style=\"color:#7FFFAA\">下回合开始时恢复一点护盾</span>';
                    }
                    if (player.hasSkill('haitu_yq_xiudun') && player.storage.haitu_yq_xiudun) {
                        var str = str + '<li><span class=\"lengque\" style=\"color:#C0C0C0\">〖修盾〗：还剩 ' + player.storage.haitu_yq_xiudun + ' 轮</span>';
                    }
                    if (player.hasSkill('haitu_yq_shuangdun') && player.storage.haitu_yq_shuangdun) {
                        var str = str + '<li><span class=\"lengque\" style=\"color:#C0C0C0\">〖双盾〗：还剩 ' + player.storage.haitu_yq_shuangdun + ' 轮</span>';
                    }
                    var skillnum = 0;
                    var str = str + '<br>——————<br>天赋加成：';
                    var list = lib.config.haituYuanqiList;
                    for (var i = 0; i < list.length; i++) {
                        if (player.hasSkill(list[i])) {
                            var str = str + '<br>◈' + get.translation(list[i]);
                            skillnum++;
                        }
                    }
                    if (skillnum == 0) {
                        var str = str + '<br>（尚未获得天赋）';
                    }
                    var str = str + '<br>——————<br>已获得（' + skillnum + '/6）';
                    return str;
                },
            },
            popup: false,
        },
        "haitu_yq_landun": {
            charlotte: true,
            subSkill: {
                detect: {
                    trigger: {
                        player: "damageBegin",
                    },
                    priority: 25,
                    forced: true,
                    mark: true,
                    marktext: "免伤",
                    intro: {
                        content: "<li>免疫下一次伤害",
                    },
                    content: function () {
                        trigger.cancel();
                        player.removeSkill('haitu_yq_landun_detect');
                    },
                    sub: true,
                },
            },
        },
        "haitu_yq_huodun": {
            charlotte: true,
            trigger: {
                player: "damageBegin",
            },
            priority: 25,
            filter: function (event) {
                return event.nature == 'fire';
            },
            forced: true,
            content: function () {
                trigger.num--;
            },
            ai: {
                nofire: true,
                effect: {
                    target: function (card, player, target, current) {
                        if (get.tag(card, 'fireDamage')) return 'zerotarget';
                    },
                },
            },
        },
        "haitu_yq_dudun": {
            charlotte: true,
            trigger: {
                player: "loseHpBefore",
            },
            priority: 25,
            filter: function (event, player) {
                return !player.hasHistory("useSkill", evt => evt.skill === "haitu_yq_dudun");
            },
            forced: true,
            content: function () {
                trigger.cancel();
            },
            ai: {
                nodu: true,
                effect: {
                    target: function (card, player, target, current) {
                        if (get.tag(card, 'loseHp')) return 'zerotarget';
                    },
                },
            },
        },
        "haitu_yq_cidun": {
            charlotte: true,
            trigger: {
                player: "damageBegin",
            },
            priority: 25,
            filter: function (event, player) {
                if (player.hasHistory("useSkill", evt => evt.skill === "haitu_yq_cidun")) return false;
                if (event.source != undefined) {
                    return get.distance(player, event.source) <= 1 && event.card.name != 'sha';
                } else return true;
            },
            logTarget: "source",
            forced: true,
            content: function () {
                trigger.cancel();
            },
            ai: {
                effect: {
                    target: function (card, player, target, current) {
                        if (get.tag(card, 'damage') && card.name != 'sha' && get.distance(target, player) <= 1) return 'zerotarget';
                    },
                },
            },
        },
        "haitu_yq_xuedun": {
            charlotte: true,
            init: function (player, skill) {
                player.gainMaxHp();
                player.recover();
                player.update();
            },
            onremove: function (player, skill) {
                if (player.maxHp > 1) {
                    player.loseMaxHp();
                }
            },
        },
        "haitu_yq_hudun": {
            charlotte: true,
            init: function (player, skill) {
                game.haituYuanqiAddShieldMax(player, 1);
                game.log(player, '增加了一点护盾上限');
                player.addMark('haitu_yq_shield', false);
                player.update();
                player.update();
            },
            onremove: function (player, skill) {
                game.haituYuanqiAddShieldMax(player, -1);
                game.log(player, '失去了一点护盾上限');
                if (player.storage.haitu_yq_shield_maxhujia < player.countMark('haitu_yq_shield')) {
                    player.removeMark('haitu_yq_shield', false);
                    player.update();
                }
            },
        },
        "haitu_yq_suidun": {
            charlotte: true,
            subSkill: {
                detect: {
                    trigger: {
                        player: "damageBegin",
                    },
                    priority: 25,
                    forced: true,
                    content: function () {
                        trigger.cancel();
                    },
                    sub: true,
                },
            },
        },
        "haitu_yq_zishou": {
            charlotte: true,
            trigger: {
                target: "useCardToTargeted",
            },
            priority: 3,
            forced: true,
            filter: function (event, player) {
                return event.card.name == 'sha';
            },
            content: function () {
                "step 0"
                var eff = get.effect(player, trigger.card, trigger.player, trigger.player);
                trigger.player.chooseCard('h', '弃置一张手牌，否则杀对' + get.translation(player.name) + '无效', function (card) {
                    return true;
                }).set('ai', function (card) {
                    if (_status.event.eff > 0) {
                        return 9 - get.value(card);
                    }
                    return 0;
                }).set('eff', eff);
                "step 1"
                if (result.bool == false) {
                    trigger.getParent().excluded.add(player);
                } else {
                    trigger.player.discard(result.cards);
                }
            },
            ai: {
                effect: {
                    target: function (card, player, target, current) {
                        if (card.name == 'sha' && get.attitude(player, target) < 0) {
                            if (_status.event.name == 'xiangle') return;
                            var bs = player.getCards('h');
                            if (bs.length < 2) return 0;
                            if (player.hasSkill('jiu') || player.hasSkill('tianxianjiu')) return;
                            if (bs.length <= 3 && player.countCards('h', 'sha') <= 1) {
                                for (var i = 0; i < bs.length; i++) {
                                    if (bs[i].name != 'sha' && get.value(bs[i]) < 7) {
                                        return [1, 0, 1, -0.5];
                                    }
                                }
                                return 0;
                            }
                            return [1, 0, 1, -0.5];
                        }
                    },
                },
            },
        },
        "haitu_yq_yaoshui": {
            charlotte: true,
            trigger: {
                global: "taoBegin",
            },
            forced: true,
            filter: function (event, player) {
                //if(event.player==player) return true;
                return event.target.isDying() && event.player == player;
            },
            content: function () {
                trigger.baseDamage++;
            },
        },
        "haitu_yq_xilan": {
            charlotte: true,
            trigger: {
                global: "dying",
            },
            forced: true,
            usable: 2,
            filter: function (event, player) {
                //return _status.currentPhase==player;
                return event.player != player;
            },
            content: function () {
                player.draw();
            },
        },
        "haitu_yq_xixue": {
            charlotte: true,
            trigger: {
                source: "damageSource",
            },
            filter: function (event, player) {
                return event.num > 0;
            },
            forced: true,
            content: function () {
                "step 0"
                event.num = trigger.num;
                'step 1'
                event.num--;
                player.judge(function (card) {
                    if (get.color(card) == 'red') return 2;
                    return -0.5;
                });
                "step 2"
                if (result.bool) {
                    player.recover();
                }
                if (event.num > 0) event.goto(1);
            },
        },
        "haitu_yq_xuli": {
            charlotte: true,
            trigger: {
                player: "phaseJieshuBegin",
            },
            priority: -1,
            forced: true,
            filter: function (event, player) {
                if (player.getHistory('skipped').contains('phaseUse')) return true;
                var history = player.getHistory('useCard').concat(player.getHistory('respond'));
                for (var i = 0; i < history.length; i++) {
                    if (history[i].card.name == 'sha' && history[i].isPhaseUsing()) return false;
                }
                return true;
            },
            content: function () {
                player.draw();
            },
        },
        "haitu_yq_xiandan": {
            charlotte: true,
            mod: {
                selectTarget: function (card, player, range) {
                    if (range[1] == -1) return;
                    if (card.name == 'sha') range[1] += 1;
                },
            },
        },
        "haitu_yq_miaozhun": {
            charlotte: true,
            forced: true,
            shaRelated: true,
            trigger: {
                player: "useCardToPlayered",
            },
            priority: 5,
            check: function (event, player) {
                return get.attitude(player, event.target) <= 0;
            },
            filter: function (event, player) {
                return event.card.name == 'sha';
            },
            logTarget: "target",
            content: function () {
                "step 0"
                player.judge(function (card) {
                    if (get.color(card) == 'black') return 2;
                    return -0.5;
                });
                "step 1"
                if (result.bool) {
                    trigger.getParent().directHit.add(trigger.target);
                }
            },
            ai: {
                "directHit_ai": true,
                skillTagFilter: function (player, tag, arg) {
                    if (get.attitude(player, arg.target) > 0 || arg.card.name != 'sha' || !ui.cardPile.firstChild || get.color(ui.cardPile.firstChild, player) != 'black') return false;
                },
            },
        },
        "haitu_yq_jiguang": {
            charlotte: true,
            trigger: {
                source: "damageBegin",
            },
            priority: -50,
            filter: function (event, player) {
                if (!event.card) return false;
                if (!['sha', 'juedou'].contains(event.card.name)) return false;
                //if(event.nature&&event.nature!='thunder') return false;
                return event.num > 0;
            },
            forced: true,
            content: function () {
                trigger.nature = 'thunder';
                trigger.player.chooseToDiscard(1, 'he', true);
            },
        },
        "haitu_yq_fanshe": {
            charlotte: true,
            usable: 1,
            trigger: {
                player: "shaMiss",
            },
            direct: true,
            filter: function (event, player) {
                return true;
                return player.canUse('sha', event.target, false) && (player.hasSha() || _status.connectMode && player.countCards('h'));
            },
            content: function () {
                "step 0"
                player.chooseTarget(get.prompt2('haitu_yq_fanshe'), '为此【杀】指定另外一个目标', 1, function (card, player, target) {
                    return player.canUse(trigger.card, target, false) && trigger.target != target;
                }, function (target) {
                    return -get.attitude(player, target);
                });
                'step 1'
                if (result.bool) {
                    player.useCard(trigger.card, result.targets[0], false);
                }
            },
        },
        "haitu_yq_yuansu": {
            charlotte: true,
            trigger: {
                source: "damageBegin",
            },
            usable: 1,
            filter: function (event, player) {
                return event.nature && event.num > 0;
            },
            forced: true,
            content: function () {
                /*"step 0"
                player.judge(function(card){
                        if(get.color(card)=='black') return 2;
                    return -0.5;
                });
                "step 1"
                if(result.bool){*/
                trigger.num++;
                //}
            },
        },
        "haitu_yq_chuantou": {
            charlotte: true,
            group: "qinggang_skill",
            ai: {
                "unequip_ai": true,
                skillTagFilter: function (player, tag, arg) {
                    if (arg && arg.name == 'sha') return true;
                    return false;
                },
            },
        },
        "haitu_yq_fangyu": {
            charlotte: true,
            trigger: {
                player: ["damageBegin", "loseHpBegin"],
            },
            priority: 25,
            forced: true,
            filter: function (event, player) {
                if (event.num <= 1) return false;
                return true;
            },
            content: function () {
                trigger.num = 1;
            },
            ai: {
                filterDamage: true,
            },
        },
        "haitu_yq_xiudun": {
            init: function (player, skill) {
                player.storage.haitu_yq_xiudun = 0;
            },
            charlotte: true,
        },
        "haitu_yq_gain": {
            trigger: {
                player: "phaseBefore",
            },
            priority: 5,
            silent: true,
            forced: true,
            filter: function (event, player) {
                if (player.hasSkill('jingcheng')) return false;
                var round = 2;
                var skillnum = 0;
                var roundNumber = Math.max(1, Number(game.roundNumber) || 1);
                event.list = lib.config.haituYuanqiList;
                for (var i = 0; i < event.list.length; i++) {
                    if (player.hasSkill(event.list[i])) skillnum++;
                }
                return skillnum < Math.ceil(roundNumber / round) && skillnum < 6;
            },
            content: function () {
                'step 0'
                event.dun = [];
                event.list = lib.config.haituYuanqiList;
                for (var i = 0; i < event.list.length; i++) {
                    if (!player.hasSkill(event.list[i])) event.dun.push(event.list[i]);
                }
                var num = 3;
                if (player.hasSkill('haitu_yq_xuanze')) var num = 5;
                event.skills = event.dun.randomGets(num);
                var info = '- 请选择一个天赋 -<br><br>';
                var tips = [];
                for (var i = 0; i < event.skills.length; i++) {
                    var info = info + '<li>〖' + get.translation(event.skills[i]) + '〗 ' + get.translation(event.skills[i] + '_info');
                    tips.push('<li>〖' + get.translation(event.skills[i]) + '〗 ' + get.translation(event.skills[i] + '_info'));
                }
                var info = info + '<br><br><br><br>';
                /*
                player.chooseControl().set('prompt','征建：请选择一种效果').set('choiceList',[
                    '令“出牌阶段内未使用过非基本牌”的其他角色受到惩罚',
                    '令“出牌阶段内未获得过牌”的其他角色受到惩罚',
                    ]).set('ai',()=>Math.random()<=0.5?0:1);
                player.chooseControl(event.skills,function(){
                    return event.skills.randomGet();
                }).set('prompt',info);
                */
                player.chooseControl(event.skills, function () {
                    return event.skills.randomGet();
                }).set('choiceList', tips);
                'step 1'
                player.addSkill(result.control);
                game.log(player, '获得了<span class=\"zuantext\" style=\"color: #00FFFF\">天赋〖' + get.translation(result.control) + '〗</span>');
                player.logSkill(result.control);
            },
            popup: false,
        },
        "haitu_yq_xuanze": {
            charlotte: true,
        },
        "haitu_yq_yiwang": {
            charlotte: true,
            trigger: {
                player: "phaseBefore",
            },
            priority: -20,
            forced: true,
            content: function () {
                'step 0'
                event.skills = [];
                event.list = lib.config.haituYuanqiList;
                for (var i = 0; i < event.list.length; i++) {
                    if (player.hasSkill(event.list[i]) && event.list[i] != 'haitu_yq_yiwang') event.skills.push(event.list[i]);
                }
                if (event.skills.length > 0) {
                    player.chooseControl(event.skills, function () {
                        return event.skills.randomGet();
                    }).set('prompt', '<li>〖遗忘天赋〗<br>请选择遗忘的天赋<br><br><br><br>');
                }
                'step 1'
                if (result.control) player.removeSkill(result.control);
                player.removeSkill('haitu_yq_yiwang');
            },
            popup: false,
        },
        "haitu_yq_shangdian": {
            charlotte: true,
            trigger: {
                player: "phaseDrawBegin2",
            },
            priority: 7,
            forced: true,
            filter: function (event, player) {
                return !event.numFixed;
            },
            content: function () {
                "step 0"
                player.judge(function (card) {
                    if (get.type(card) == 'basic') return 2;
                    return -0.5;
                }).judge2 = function (result) {
                    return result.bool;
                };
                "step 1"
                if (result.bool) {
                    trigger.num++;
                }
            },
        },
        "haitu_yq_bingdun": {
            charlotte: true,
            init: function (player, skill) {
                if (player.isTurnedOver()) player.turnOver();
                player.disableJudge();
            },
            onremove: function (player, skill) {
                player.enableJudge();
            },
            trigger: {
                player: ["turnOverBefore"],
            },
            priority: 20,
            forced: true,
            filter: function (event, player) {
                return !player.isTurnedOver();
            },
            content: function () {
                trigger.cancel();
                game.log(player, '取消了翻面');
            },
            ai: {
                noturn: true,
                effect: {
                    target: function (card, player, target) {
                        if (get.type(card) == 'delay') return -1;
                    },
                },
            },
        },
        "haitu_yq_jinzhan": {
            charlotte: true,
            mod: {
                globalFrom: function (from, to, distance) {
                    return distance - 1;
                },
            },
        },
        "haitu_yq_lengque": {
            charlotte: true,
            trigger: {
                player: "phaseBefore",
            },
            priority: -20,
            forced: true,
            filter: function (event, player) {
                //if(player.storage.zhuSkill_haitu_yq_lengque) return false;
                return true;
            },
            onremove: function (player, skill) {
                if (player.storage.zhuSkill_haitu_yq_lengque) {
                    var list = player.storage.zhuSkill_haitu_yq_lengque;
                    player.removeSkill(list);
                }
            },
            content: function () {
                'step 0'
                if (player.storage.zhuSkill_haitu_yq_lengque) {
                    var list = player.storage.zhuSkill_haitu_yq_lengque;
                    player.removeSkill(list);
                }
                'step 1'
                var list = [];
                var sks = lib.character[player.name][3];
                if (sks) {
                    for (var i = 0; i < sks.length; i++) {
                        if (lib.skill[sks[i]] && !lib.skill[sks[i]].juexingji && !lib.skill[sks[i]].limited && !lib.skill[sks[i]].zhuSkill && !lib.skill[sks[i]].charlotte) {
                            var add = 'haitu_yq_lengque_tmp_' + sks[i];
                            lib.skill[add] = lib.skill[sks[i]];
                            lib.skill[add].firstDo = true;
                            lib.skill[add].priority = 999;
                            lib.translate[add] = lib.translate[sks[i]];
                            lib.translate[add + '_info'] = '<li>来自〖冷却〗的克隆技能。<br>' + lib.translate[sks[i] + '_info'];
                            list.push(add);
                        }
                    }
                    var lists = [list.randomGet()];
                    player.addAdditionalSkill('haitu_yq_lengque', lists);
                    player.storage.zhuSkill_haitu_yq_lengque = lists;
                    game.broadcastAll(function (lists) {
                        game.expandSkills(lists);
                        for (var i of lists) {
                            var info = lib.skill[i];
                            if (!info) continue;
                        }
                    }, list);
                }
            },
            /*subSkill:{
                used:{
                    charlotte:true,
                    sub:true,
                },
            },
            charlotte:true,
            init:function (player,skill){
                player.storage.haitu_yq_lengque_usable=[];
                player.storage.haitu_yq_lengque_limited=[];
                if(!player.storage.haitu_yq_lengque_unlimited) player.storage.haitu_yq_lengque_unlimited=[];
                var skills=player.getSkills(true,false);
                for(var i=0;i<skills.length;i++){
                    var info=get.info(skills[i]);
                    if(skills[i].indexOf('haitu_yq_')!=-1) continue;
                    if(get.translation(skills[i]+'_info')=='') continue;
                    if(typeof info.usable=='number'){
                        player.storage.haitu_yq_lengque_usable[skills[i]]=info.usable;
                        info.usable++;
                    }
                    if(info.limited){
                        if(player.storage.haitu_yq_lengque_unlimited.contains(skills[i])) continue;
                        if(!player.storage[skills[i]]) {
                            player.storage.haitu_yq_lengque_limited.push(skills[i]);
                        }else {
                            player.restoreSkill(skills[i]);
                            player.storage.haitu_yq_lengque_unlimited.push(skills[i]);
                        }
                    }
                }
            },
            onremove:function (player,skill){
                var usable=player.storage.haitu_yq_lengque_usable;
                for(var i=0;i<usable.length;i++){
                    var info=get.info(usable[i]);
                    info.usable=player.storage.haitu_yq_lengque_usable[usable[i]];
                }
            },
            trigger:{
                global:["phaseUseBegin","phaseBefore"],
            },
            priority:7,
            filter:function (event,player){
                return !player.hasSkill('haitu_yq_lengque_used');
            },
            forced:true,
            content:function (){
                'step 0'
                player.addTempSkill('haitu_yq_lengque_used');
                var usable=player.storage.haitu_yq_lengque_usable;
                var limited=player.storage.haitu_yq_lengque_limited;
                var skills=player.getSkills(true,false);
                //加新的技能进去
                for(var i=0;i<skills.length;i++){
                    var info=get.info(skills[i]);
                    if(usable.contains(skills[i])) continue;
                    if(limited.contains(skills[i])) continue;
                    if(skills[i].indexOf('haitu_yq_')!=-1) continue;
                    if(get.translation(skills[i]+'_info')=='') continue;
                    if(typeof info.usable=='number'){
                        player.storage.haitu_yq_lengque_usable[skills[i]]=info.usable;
                    }
                    if(info.limited){
                        if(player.storage.haitu_yq_lengque_unlimited.contains(skills[i])) continue;
                        if(!player.storage[skills[i]]) {
                            player.storage.haitu_yq_lengque_limited.push(skills[i]);
                        }else {
                            player.restoreSkill(skills[i]);
                            player.storage.haitu_yq_lengque_unlimited.push(skills[i]);
                        }
                    }
                }
                'step 1'
                event.usableSkill=player.storage.haitu_yq_lengque_usable;
                event.limitedSkill=player.storage.haitu_yq_lengque_limited;
                //event.skills=player.getSkills(true,false);
                for(var i=0;i<event.usableSkill.length;i++) {
                    var skill=event.usableSkill[i];
                    if(!player.hasSkill(skill)) continue;
                    var info=get.info(skill);
                    info.usable=player.storage.haitu_yq_lengque_usable[skill]+1;
                }
                for(var i=0;i<event.limitedSkill.length;i++) {
                    var skill=event.limitedSkill[i];
                    //if(!player.hasSkill(skill)) continue;
                    //alert(player.storage[skill]);
                    if(player.storage.haitu_yq_lengque_unlimited.contains(skill)) continue;
                    if(player.storage[skill]&&player.storage.haitu_yq_lengque_limited.contains(skill)) {
                        player.restoreSkill(skill);
                        player.storage.haitu_yq_lengque_limited.remove(skill);
                        player.storage.haitu_yq_lengque_unlimited.push(skill);
                    }
                }
            },*/
        },
        "haitu_yq_nengliang": {
            charlotte: true,
            mod: {
                maxHandcardBase: function (player, num) {
                    return num + 2;
                },
            },
        },
        "haitu_yq_suji": {
            charlotte: true,
            mod: {
                cardUsable: function (card, player, num) {
                    if (card.name == 'sha') return num + 1;
                },
            },
        },
        "haitu_yq_leidun": {
            charlotte: true,
            trigger: {
                player: "damageBegin",
            },
            priority: 25,
            filter: function (event) {
                return event.nature == 'thunder';
            },
            forced: true,
            content: function () {
                trigger.num--;
            },
            ai: {
                nofire: true,
                effect: {
                    target: function (card, player, target, current) {
                        if (get.tag(card, 'thunderDamage')) return 'zerotarget';
                    },
                },
            },
        },
        "haitu_yq_zhenshang": {
            charlotte: true,
        },
        "haitu_yq_diaoxiang": {
            charlotte: true,
            //global:"haitu_yq_diaoxiang2",
            trigger: {
                player: "phaseBefore",
            },
            priority: -19,
            forced: true,
            filter: function (event, player) {
                if (player.storage.zhuSkill_haitu_yq_diaoxiang) return false;
                var mode = get.mode();
                return true;
                //return (mode=='identity'||(mode=='versus'&&_status.mode=='four'));
            },
            onremove: function (player, skill) {
                if (player.storage.zhuSkill_haitu_yq_diaoxiang) {
                    var list = player.storage.zhuSkill_haitu_yq_diaoxiang;
                    player.removeSkill(list);
                }
            },
            content: function () {
                "step 0"
                var characterslist = [];
                var skillslist = [];
                var lengthslist = [];

                {
                    for (var i in lib.skill) {
                        var info = get.info(i);

                        var info1 = lib.translate[i + '_info'];
                        if (!info1) { continue; }
                        if (info1 && info1.indexOf('限定技，') == -1) { continue; }

                        if (info.charlotte) continue;
                        if (info.zhuSkill) continue;
                        //没有这个技能
                        if (player.hasSkill(i)) continue;
                        //跟标记无关

                        if (info.filter) {
                            var filter = info.filter.toString();
                            if (filter.indexOf('countMark') != -1) continue;
                        }
                        //添加check使用
                        if (!info.check) {
                            if (info.filterCard) {
                                info.check = function (card) {
                                    return 15 - get.value(card);
                                };
                            } else {
                                info.check = function (event, player) {
                                    return true;
                                };
                            }
                        }
                        if (!get.translation(i, 'info') || get.translation(i + '_info').length === 0) continue;
                        if (get.translation(i + '_info').length === 0) continue;

                        if (info && info.limited) { skillslist.push(i); lengthslist.push(i); }
                    };
                }

                event.characterslist = characterslist;
                event.skillslist = skillslist;
                event.lengthslist = lengthslist;


                //luckynum.push(event.zhafu);

                event.skillpile = {};
                event.skills = [];
                var skills = [];
                var skill = skillslist.randomGet(1);
                skillslist.remove(skill);
                skills.push(skill);
                var skill1 = skillslist.randomGet(1);
                skillslist.remove(skill1);
                skills.push(skill1);
                var skill2 = skillslist.randomGet(1);
                skillslist.remove(skill2);
                skills.push(skill2);

                player.chooseControl(skills, function () {
                    return skills.randomGet();
                }).set('choiceList', skills.map(function (i) {
                    return '<div class="skill">【' + get.translation(lib.translate[i + '_ab'] || get.translation(i).slice(0, 2)) + '】</div><div>' + get.skillInfoTranslation(i, player) + '</div>';
                })).set('displayIndex', false).set('prompt', "选择获得一个限定技");
                "step 1"
                if (!player.storage.zhuSkill_ssr_shendao) {
                    player.storage.zhuSkill_ssr_shendao = [];
                }
                var skill = result.control;
                var character = event.skillpile[result.control];
                player.storage[skill] = false;
                var lists = [skill];
                player.addAdditionalSkill('haitu_yq_lengque', lists);
                player.storage.zhuSkill_haitu_yq_diaoxiang = lists;
                game.broadcastAll(function (lists) {
                    game.expandSkills(lists);
                    for (var i of lists) {
                        var info = lib.skill[i];
                        if (!info) continue;
                    }
                }, lists);
            },
            popup: false,
        },
        "haitu_yq_diaoxiang2": {
            charlotte: true,
            enable: "phaseUse",
            filterCard: true,
            selectCard: [1, Infinity],
            discard: false,
            lose: false,
            delay: 0,
            filter: function (card, player, target) {
                var mode = get.mode();
                if (mode == 'identity' || (mode == 'versus' && _status.mode == 'four')) return false;
                var num = 0;
                for (var i = 0; i < game.players.length; i++) {
                    if (game.players[i].hasSkill('haitu_yq_diaoxiang')) num++;
                }
                if (num == 0) return false;
                return player.countCards('h') > 0 && (num > 1 || !player.hasSkill('haitu_yq_diaoxiang'));
            },
            filterTarget: function (card, player, target, skill) {
                return player != target && target.hasSkill('haitu_yq_diaoxiang');
            },
            check: function (card) {
                if (ui.selected.cards.length > 1) return 0;
                var player = get.owner(card);
                if (player.needsToDiscard() > 0) {
                    if (ui.selected.cards.length) {
                        return -1;
                    }
                    if (player.needsToDiscard() > 0) return 10 - get.value(card);
                    var players = game.players;
                    for (var i = 0; i < players.length; i++) {
                        if (players[i].hasSkill('haitu_yq_diaoxiang') &&
                            (player.countCards('h') >= 2 || player.needsToDiscard() > 0) &&
                            get.attitude(player, players[i]) >= 1) {
                            if (get.attitude(player, target) > 0) {
                                return 9 - get.value(card);
                            } else {
                                return -1;
                            }
                        }
                    }
                    if (player.countCards('h') > 2) return 6 - get.value(card);
                    return -1;
                }
                if (player.countCards('h') > 2) return 5 - get.value(card);
                return -1;
            },
            content: function () {
                target.gain(cards, player, 'giveAuto');
            },
            ai: {
                order: 1,
                result: {
                    player: function (player, target) {
                        if (get.attitude(player, target) <= 0) return -1;
                        if (target.countCards('h') <= 1 && player.countCards('h') >= 3) return 5;
                        if (player.needsToDiscard() > 0) return 4;
                        return 1;
                    },
                },
            },
        },
        "haitu_yq_taoyi": {
            charlotte: true,
            mod: {
                globalTo: function (from, to, distance) {
                    return distance + 1;
                },
            },
        },
        "haitu_yq_fantan": {
            charlotte: true,
            forced: true,
            trigger: {
                global: "shaMiss",
            },
            priority: -5,
            filter: function (event, player) {
                return event.target == player && event.player != player;
            },
            check: function (event, player, source) {
                return get.attitude(player, event.player) < 0;
            },
            logTarget: "target",
            content: function () {
                player.useCard(trigger.player, trigger.card, { name: 'sha' });
            },
        },
        "haitu_yq_xuexiang": {
            charlotte: true,
            enable: "chooseToUse",
            viewAsFilter: function (player) {
                return player.countCards('hes', { suit: 'heart' }) > 0;
            },
            filterCard: function (card) {
                return get.suit(card) == 'heart';
            },
            position: "hes",
            viewAs: {
                name: "tao",
            },
            prompt: "将一张红桃牌当【桃】使用",
            check: function (card) { return 15 - get.value(card) },
            ai: {
                threaten: 1.5,
                basic: {
                    order: function (card, player) {
                        if (player.hasSkillTag('pretao')) return 5;
                        return 2;
                    },
                    useful: [8, 6.5, 5, 4],
                    value: [8, 6.5, 5, 4],
                },
                result: {
                    target: 2,
                    "target_use": function (player, target) {
                        // if(player==target&&player.hp<=0) return 2;
                        if (player.hasSkillTag('nokeep', true, null, true)) return 2;
                        var nd = player.needsToDiscard();
                        var keep = false;
                        if (nd <= 0) {
                            keep = true;
                        }
                        else if (nd == 1 && target.hp >= 2 && target.countCards('h', 'tao') <= 1) {
                            keep = true;
                        }
                        var mode = get.mode();
                        if (target.hp >= 2 && keep && target.hasFriend()) {
                            if (target.hp > 2 || nd == 0) return 0;
                            if (target.hp == 2) {
                                if (game.hasPlayer(function (current) {
                                    if (target != current && get.attitude(target, current) >= 3) {
                                        if (current.hp <= 1) return true;
                                        if ((mode == 'identity' || mode == 'versus' || mode == 'chess') && current.identity == 'zhu' && current.hp <= 2) return true;
                                    }
                                })) {
                                    return 0;
                                }
                            }
                        }
                        if (target.hp < 0 && target != player && target.identity != 'zhu') return 0;
                        var att = get.attitude(player, target);
                        if (att < 3 && att >= 0 && player != target) return 0;
                        var tri = _status.event.getTrigger();
                        if (mode == 'identity' && player.identity == 'fan' && target.identity == 'fan') {
                            if (tri && tri.name == 'dying' && tri.source && tri.source.identity == 'fan' && tri.source != target) {
                                var num = game.countPlayer(function (current) {
                                    if (current.identity == 'fan') {
                                        return current.countCards('h', 'tao');
                                    }
                                });
                                if (num > 1 && player == target) return 2;
                                return 0;
                            }
                        }
                        if (mode == 'identity' && player.identity == 'zhu' && target.identity == 'nei') {
                            if (tri && tri.name == 'dying' && tri.source && tri.source.identity == 'zhong') {
                                return 0;
                            }
                        }
                        if (mode == 'stone' && target.isMin() &&
                            player != target && tri && tri.name == 'dying' && player.side == target.side &&
                            tri.source != target.getEnemy()) {
                            return 0;
                        }
                        return 2;
                    },
                },
                tag: {
                    recover: 1,
                    save: 1,
                },
            },
        },
        "haitu_yq_qianghua": {
            group: 'haitu_yq_qianghua_equip',
            subSkill: {
                equip: {
                    trigger: {
                        player: "loseAfter",
                        global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
                    },
                    forced: true,
                    filter: function (event, player) {
                        var evt = event.getl(player);
                        if (!player.isEmpty(2)) return false;
                        if (evt && evt.player == player && evt.es && evt.es.length > 0) {
                            var sumcard = evt.es;
                            for (var i = 0; i < sumcard.length; i++) {
                                if (get.subtype(sumcard[i]) == 'equip2' && sumcard[i].name.indexOf('rewrite_') != -1) return true;
                            }
                        }
                        return false;
                    },
                    content: function () {
                        "step 0"
                        var evt = trigger.getl(player);
                        var glcard = evt.es;
                        event.revivecard = false;
                        for (var i = 0; i < glcard.length; i++) {
                            if (get.subtype(glcard[i]) == 'equip2' && glcard[i].name.indexOf('rewrite_') != -1) event.revivecard = glcard[i];
                        }
                        //alert(event.revivecard.name);
                        if (!event.revivecard) event.finish();
                        "step 1"
                        var card = event.revivecard;
                        var bool = (get.position(card) == 'e');
                        if (card.name.indexOf('rewrite_') != -1) {
                            game.addVideo('skill', player, ['haitu_yq_qianghua', [bool, get.cardInfo(card)]])
                            game.broadcastAll(function (card) {
                                card.init([card.suit, card.number, card.name.slice(8)]);
                            }, card);
                            if (bool) {
                                var info = get.info(card);
                                if (info && info.skills) {
                                    for (var i = 0; i < info.skills.length; i++) {
                                        player.addSkillTrigger(info.skills[i]);
                                    }
                                }
                            }
                        }
                        player.gain(card);
                        player.equip(card);
                    },
                    ai: {
                        noe: true,
                        reverseEquip: true,
                        effect: {
                            target: function (card, player, target, current) {
                                if (get.type(card) == 'equip' && !get.cardtag(card, 'gifts')) return [1, 3];
                            },
                        },
                    },
                    sub: true,
                },
            },
            charlotte: true,
            position: "e",
            enable: "phaseUse",
            filter: function (event, player) {
                // 没有强化装备牌时，此天赋不可用，避免 get.info 取不到牌信息
                if (!lib.card["rewrite_bagua"] || !lib.card["rewrite_baiyin"] || !lib.card["rewrite_lanyinjia"] || !lib.card["rewrite_renwang"] || !lib.card["rewrite_tengjia"]) return false;
                var he = player.getCards('e');
                for (var i = 0; i < he.length; i++) {
                    if (["bagua", "baiyin", "lanyinjia", "renwang", "tengjia"].contains(he[i].name)) return true;
                }
                return false;
            },
            filterCard: function (card) {
                return ["bagua", "baiyin", "lanyinjia", "renwang", "tengjia"].contains(card.name);
            },
            usable: 1,
            selectCard: -1,
            discard: false,
            lose: false,
            delay: false,
            check: function () {
                return 1;
            },
            content: function () {
                "step 0"
                player.showCards(cards);
                "step 1"
                var card = cards[0];
                var bool = (get.position(card) == 'e');
                if (bool) player.removeEquipTrigger(card);
                game.addVideo('skill', player, ['haitu_yq_qianghua', [bool, get.cardInfo(card)]])
                game.broadcastAll(function (card) {
                    card.init([card.suit, card.number, 'rewrite_' + card.name]);
                }, card);
                if (bool) {
                    var info = get.info(card);
                    if (info && info.skills) {
                        for (var i = 0; i < info.skills.length; i++) {
                            player.addSkillTrigger(info.skills[i]);
                        }
                    }
                }
            },
            ai: {
                basic: {
                    order: 10,
                },
                result: {
                    player: 1,
                },
            },
        },
        "haitu_yq_shuangwu": {
            charlotte: true,
            trigger: {
                player: "loseAfter",
                global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter"],
            },
            forced: true,
            priority: 7,
            filter: function (event, player) {
                var evt = event.getl(player);
                if (evt && evt.player == player) {
                    if (['useCard'].contains(event.getParent().name)) return false;
                    var sumcard = [];
                    if (evt.es && evt.es.length > 0) {
                        var sumcard = sumcard.concat(evt.es);
                    }
                    /*if(evt.hs&&evt.hs.length>0) {
                    var sumcard=sumcard.concat(evt.hs);
                    }*/
                    if (sumcard && sumcard.length > 0) {
                        for (var i = 0; i < sumcard.length; i++) {
                            if (get.subtype(sumcard[i]) == 'equip1') return true;
                        }
                    }
                }
            },
            onremove: function (player, skill) {
                if (player.storage.haitu_yq_shuangwu && player.hasSkill(player.storage.haitu_yq_shuangwu)) {
                    player.removeSkill(player.storage.haitu_yq_shuangwu);
                }
            },
            content: function () {
                'step 0'
                if (player.storage.haitu_yq_shuangwu && player.hasSkill(player.storage.haitu_yq_shuangwu)) {
                    player.removeSkill(player.storage.haitu_yq_shuangwu);
                }
                event.name = 'none';
                var evt = trigger.getl(player);
                var sumcard = [];
                if (evt.es && evt.es.length > 0) {
                    var sumcard = sumcard.concat(evt.es);
                }
                for (var i = 0; i < sumcard.length; i++) {
                    if (get.subtype(sumcard[i]) == 'equip1') event.name = sumcard[i].name + '_skill';
                }
                'step 1'
                if (event.name == 'none') event.finish();
                'step 2'
                if (!player.hasSkill('event.name')) player.storage.haitu_yq_shuangwu = event.name;
                'step 3'
                player.addTempSkill(event.name, { player: 'die' });
            },
            ai: {
                noe: true,
                reverseEquip: true,
            },
        },
        "haitu_yq_chongwu": {
            charlotte: true,
            forced: true,
            trigger: {
                player: "damageBegin",
            },
            priority: -35,
            filter: function (event, player) {
                return player.countCards('hes', function (card) {
                    return (get.subtype(card) == 'equip3' || get.subtype(card) == 'equip4');
                }) > 0 && event.num > 0;
            },
            content: function () {
                'step 0'
                event.cards = player.getCards('hes', function (card) {
                    return (get.subtype(card) == 'equip3' || get.subtype(card) == 'equip4');
                });
                'step 1'
                event.num = Math.min(trigger.num, event.cards.length);
                player.discard(event.cards.randomGets(event.num));
                game.log(player, '的坐骑承受了', get.cnNumber(event.num), '点伤害');
                trigger.num -= event.num;
            },
            mod: {
                canBeDiscarded: function (card) {
                    if (get.position(card) == 'e' && ['equip3', 'equip4'].contains(get.subtype(card))) return false;
                },
            },
            ai: {
                "maixie_defend": true,
            },
        },
        "haitu_yq_guidun": {
            charlotte: true,
        },
        "haitu_yq_shixue": {
            subSkill: {
                sha: {
                    charlotte: true,
                    shaRelated: true,
                    trigger: {
                        player: "useCardToPlayered",
                    },
                    filter: function (event, player) {
                        return event.card.name == 'sha';
                    },
                    mark: true,
                    marktext: "暴击",
                    intro: {
                        content: "<li>使用【杀】不可被闪避",
                    },
                    priority: 5,
                    forced: true,
                    logTarget: "target",
                    preHidden: true,
                    content: function () {
                        "step 0"
                        trigger.getParent().directHit.add(trigger.target);
                    },
                    ai: {
                        "directHit_ai": true,
                        skillTagFilter: function (player, tag, arg) {
                            return true;
                        },
                    },
                    sub: true,
                },
            },
            charlotte: true,
            forced: true,
            priority: -2,
            preHidden: true,
            trigger: {
                player: "damageEnd",
            },
            filter: function (event, player) {
                return true;
            },
            content: function () {
                player.addTempSkill('haitu_yq_shixue_sha', { player: ['phaseAfter', 'die'] });
            },
            ai: {
                maixie: true,
                "maixie_hp": true,
                effect: {
                    target: function (card, player, target) {
                        if (player.hasSkillTag('jueqing', false, target)) return [1, -1];
                        if (get.tag(card, 'damage')) return [1, 0.85];
                    },
                },
            },
        },
        "haitu_yq_kuangbao": {
            charlotte: true,
            forced: true,
            priority: -2,
            trigger: {
                source: "damageSource",
            },
            forced: true,
            filter: function (event, player) {
                return event.card && event.card.name == 'sha';
            },
            content: function () {
                player.draw(trigger.num);
            },
        },
        "haitu_yq_zhadan": {
            charlotte: true,
            forced: true,
            trigger: {
                global: "dieAfter",
            },
            content: function () {
                'step 0'
                player.chooseTarget(get.prompt2('haitu_yq_zhadan'), [1, 2], '令至多两名其他角色受到随机一至两点火焰伤害', function (card, player, target) {
                    return player != target;
                }).set('ai', function (target) {
                    var att = get.attitude(_status.event.player, target);
                    return -att;
                });
                'step 1'
                if (result.bool) {
                    for (var i = 0; i < result.targets.length; i++) {
                        var target = result.targets[i];
                        var num = [0, 1, 2].randomGet();
                        target.damage('fire', num, 'nosource');
                    }
                }
            },
        },
        "haitu_yq_jindun": {
            charlotte: true,
            forced: true,
            trigger: {
                player: "loseAfter",
                global: ["equipAfter", "addJudgeAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter"],
            },
            priority: 4,
            init: function (player, skill) {
                var num = Math.min(Math.floor(player.countCards('h') / 2), 3);
                player.storage.haitu_yq_jindun = num;
                game.haituYuanqiAddShieldMax(player, num);
                if (num > 0) game.log(player, '增加了', get.cnNumber(num) + '点护盾上限');
            },
            filter: function (event, player) {
                var num = Math.min(Math.floor(player.countCards('h') / 2), 3);
                return num != player.storage.haitu_yq_jindun;
            },
            onremove: function (player, skill) {
                var num = 0;
                game.haituYuanqiAddShieldMax(player, -(Number(player.storage.haitu_yq_jindun) || 0));
                player.storage.haitu_yq_jindun = 0;
                game.log(player, '失去了', get.cnNumber(num) + '点护盾上限');
                if (player.countMark('haitu_yq_shield') > player.storage.haitu_yq_shield_maxhujia) {
                    var decrease = player.countMark('haitu_yq_shield') - player.storage.haitu_yq_shield_maxhujia;
                    player.removeMark('haitu_yq_shield', decrease, false);
                    player.update();
                }
            },
            content: function () {
                var num = Math.min(Math.floor(player.countCards('h') / 2), 3);
                var change = num - player.storage.haitu_yq_jindun;
                player.storage.haitu_yq_jindun = num;
                game.haituYuanqiAddShieldMax(player, change);
                if (change > 0) {
                    game.log(player, '增加了', get.cnNumber(change) + '点护盾上限');
                } else {
                    game.log(player, '失去了', get.cnNumber(-change) + '点护盾上限');
                }
                if (player.countMark('haitu_yq_shield') > player.storage.haitu_yq_shield_maxhujia) {
                    var decrease = player.countMark('haitu_yq_shield') - player.storage.haitu_yq_shield_maxhujia;
                    player.removeMark('haitu_yq_shield', decrease, false);
                    player.update();
                }
            },
        },
        "haitu_yq_yidun": {
            subSkill: {
                used: {
                    charlotte: true,
                    sub: true,
                },
            },
            charlotte: true,
            forced: true,
            trigger: {
                player: ["useCard", "respond"],
            },
            filter: function (event, player) {
                if (player.hasSkill('haitu_yq_yidun_used')) return false;
                return event.card.name == 'shan' && player.countMark('haitu_yq_shield') < player.storage.haitu_yq_shield_maxhujia;
            },
            priority: 4,
            preHidden: true,
            content: function () {
                "step 0"
                player.addMark('haitu_yq_shield', false);
                player.update();
                player.addTempSkill('haitu_yq_yidun_used', { player: 'phaseBefore' });
            },
            ai: {
                useShan: true,
            },
        },
        "haitu_yq_fazhang": {
            charlotte: true,
            mod: {
                selectTarget: function (card, player, range) {
                    if (range[1] == -1) return;
                    if (get.type(card) == 'trick' && card.name != 'shengdong') range[1] += 1;
                },
            },
        },
        "haitu_yq_xingyun": {
            charlotte: true,
            shaRelated: true,
            forced: true,
            trigger: {
                player: "judgeBefore",
            },
            forced: true,
            priority: 4,
            filter: function (event, player) {
                return true;
            },
            content: function () {
                "step 0"
                event.cards = get.cards(3);
                player.showCards(event.cards, '牌堆顶的三张牌');
                var cho = 0;
                event.is = 0;
                if (get.attitude(player, trigger.player) > 0) {
                    for (var i = 0; i < event.cards.length; i++) {
                        var val = 1 + trigger.judge(event.cards[i]);
                        //player.chooseControl('ok').set('dialog',[val,event.cards[i]]);
                        if (cho < val) {
                            cho = val;
                            event.is = i;
                        }
                    }
                } else if (get.attitude(player, trigger.player) < 0) {
                    for (var i = 0; i < event.cards.length; i++) {
                        var val = 1 - trigger.judge(event.cards[i]);
                        if (cho > val) {
                            cho = val;
                            event.is = i;
                        }
                    }
                } else {
                    event.is = 0;
                }
                //event.finish();
                "step 1"
                event.links = event.cards[event.is];
                //event.cards.remove(event.links);
                "step 2"
                //event.cards=[event.links].concat(event.cards);
                var first = ui.cardPile.firstChild;
                var cards = event.cards;
                for (var i = 0; i < cards.length; i++) {
                    if (i != event.is) ui.cardPile.insertBefore(cards[i], first);
                }
                "step 3"
                var first = ui.cardPile.firstChild;
                ui.cardPile.insertBefore(event.links, first);
            },
        },
        "haitu_yq_lianfa": {
            subSkill: {
                using: {
                    charlotte: true,
                    sub: true,
                },
            },
            charlotte: true,
            shaRelated: true,
            forced: true,
            trigger: {
                player: "shaEnd",
            },
            filter: function (event, player) {
                return event.card.name == 'sha' && event.target && get.distance(player, event.target) > 1 && !player.hasSkill('haitu_yq_lianfa_using');
            },
            priority: 6,
            logTarget: "target",
            content: function () {
                "step 0"
                player.addTempSkill('haitu_yq_lianfa_using');
                'step 1'
                player.useCard(trigger.card, trigger.target, false);
                'step 2'
                player.removeSkill('haitu_yq_lianfa_using');
            },
        },
        "haitu_yq_shuangdun": {
            charlotte: true,
            init: function (player, skill) {
                player.storage.haitu_yq_shuangdun = 0;
                game.haituYuanqiAddShieldMax(player, 2);
                game.log(player, '增加了两点护盾上限');
                //player.addMark('haitu_yq_shield',false);
                player.update();
                player.update();
            },
            onremove: function (player, skill) {
                game.haituYuanqiAddShieldMax(player, -2);
                game.log(player, '失去了两点护盾上限');
                if (player.storage.haitu_yq_shield_maxhujia < player.countMark('haitu_yq_shield')) {
                    player.removeMark('haitu_yq_shield', player.countMark('haitu_yq_shield') - player.storage.haitu_yq_shield_maxhujia, false);
                    player.update();
                }
            },
            forced: true,
            trigger: {
                player: "damageBegin3",
            },
            filter: function (event, player) {
                if (event.nature) return false;
                return true;
            },
            priority: -6,
            content: function () {
                trigger.num++;
            },
        },
        "haitu_yq_yisu": {
            charlotte: true,
            shaRelated: true,
            forced: true,
            trigger: {
                source: "damageBegin2",
            },
            filter: function (event, player) {
                if (player.storage.haitu_yq_yisu) {
                    if (player.storage.haitu_yq_yisu == event.card) return false;
                }
                return event.card && event.card.name == 'sha' && event.notLink();
            },
            priority: 4,
            logTarget: "target",
            content: function () {
                "step 0"
                player.storage.haitu_yq_yisu = trigger.card;
                player.draw();
            },
        }
    };
    const haituYuanqiTranslate = {
        "haitu_yq_shield": "元气",
        "haitu_yq_shield_info": "当你的护盾即将承受伤害或体力流失时，你可以选择是否发动；若不发动，则按正常规则承受此伤害或体力流失。",
        "haitu_yq_landun_detect": "免伤",
        "haitu_yq_landun": "蓝盾",
        "haitu_yq_landun_info": "你的护盾消失后，你免疫多余的伤害，并且直到下回合开始，你免疫一次伤害。",
        "haitu_yq_huodun": "火盾",
        "haitu_yq_huodun_info": "当你即将受到火属性的伤害时，你令此伤害减一。",
        "haitu_yq_dudun": "毒盾",
        "haitu_yq_dudun_info": "每回合限一次，当你即将受到【毒】影响或流失体力时，你免疫此【毒】或体力流失。",
        "haitu_yq_cidun": "刺盾",
        "haitu_yq_cidun_info": "每回合限一次，当你受到与你距离不大于一的角色除【杀】外造成的卡牌伤害，或没有来源的伤害时，你防止此伤害。",
        "haitu_yq_xuedun": "血盾",
        "haitu_yq_xuedun_info": "你获得一点体力上限，并回复一点体力。（当你失去此天赋时，你减少一点体力上限）",
        "haitu_yq_hudun": "护盾",
        "haitu_yq_hudun_info": "你获得一点护盾上限，并恢复一点护盾。（当你失去此天赋时，你减少一点护盾上限）",
        "haitu_yq_suidun": "碎盾",
        "haitu_yq_suidun_info": "当你的护盾受到攻击后，伤害来源弃一张牌，本回合内你不能再受到伤害。",
        "haitu_yq_zishou": "紫手",
        "haitu_yq_zishou_info": "当一名其他角色使用【杀】指定你为目标时，其需弃置一张手牌，否则此【杀】对你无效。",
        "haitu_yq_yaoshui": "药水",
        "haitu_yq_yaoshui_info": "当你对濒死的角色使用【桃】恢复体力时，你令此【桃】能额外回复一点体力。",
        "haitu_yq_xilan": "吸蓝",
        "haitu_yq_xilan_info": "每回合限两次，当有一名其他角色进入濒死状态时，你摸一张牌。",
        "haitu_yq_xixue": "吸血",
        "haitu_yq_xixue_info": "每当你造成一点伤害后，你可进行一次判定：若为红色，你回复一点体力。",
        "haitu_yq_xuli": "蓄力",
        "haitu_yq_xuli_info": "回合结束阶段，若你于本回合的出牌阶段内没有过使用或打出过【杀】，则你摸一张牌。",
        "haitu_yq_xiandan": "霰弹",
        "haitu_yq_xiandan_info": "当你使用一张【杀】指定一名角色作为目标后，你可为此【杀】额外指定一个目标。",
        "haitu_yq_miaozhun": "瞄准",
        "haitu_yq_miaozhun_info": "每当你使用【杀】指定目标后，你进行判定：若为黑色，则此【杀】不可被闪避。",
        "haitu_yq_jiguang": "激光",
        "haitu_yq_jiguang_info": "当你即将使用【杀】或【决斗】造成伤害时，你令此伤害变为雷属性并令目标弃一张牌。",
        "haitu_yq_fanshe": "折射",
        "haitu_yq_fanshe_info": "每回合限一次，当你的【杀】被闪避后，你可为此【杀】指定另一个目标。",
        "haitu_yq_yuansu": "元素",
        "haitu_yq_yuansu_info": "每回合限一次，当你造成属性伤害时，你令此伤害加一。",
        "haitu_yq_chuantou": "穿透",
        "haitu_yq_chuantou_info": "你无视场上所有其他角色的防具，所有其他角色的防具对你无法产生效果。",
        "haitu_yq_fangyu": "防御",
        "haitu_yq_fangyu_info": "你最多只能受到一点伤害，你最多只能流失一点体力。",
        "haitu_yq_xiudun": "修盾",
        "haitu_yq_xiudun_info": "你的回合开始时，你恢复护盾可以不受到恢复的条件限制。（冷却时间：2轮）",
        "haitu_yq_gain": "天赋",
        "haitu_yq_gain_info": "",
        "haitu_yq_xuanze": "选择",
        "haitu_yq_xuanze_info": "当你在选择天赋的过程中，你可额外增加两个可选择的选项。",
        "haitu_yq_yiwang": "遗忘",
        "haitu_yq_yiwang_info": "你选择遗忘并且删除一个天赋，你的下个回合开始时你可重新选择一次天赋。",
        "haitu_yq_shangdian": "商店",
        "haitu_yq_shangdian_info": "你的摸牌阶段开始时进行一次判定：若为基本牌，则你令摸牌数增加一。",
        "haitu_yq_bingdun": "冰盾",
        "haitu_yq_bingdun_info": "你的武将牌始终正面向上，你移除你的判定区。（失去此天赋后你恢复判定区）",
        "haitu_yq_jinzhan": "近战",
        "haitu_yq_jinzhan_info": "当你与其他角色计算距离时，你令你与该角色计算的距离减少一。",
        "haitu_yq_lengque": "冷却",
        "haitu_yq_lengque_info": "每回合更新一次，你将你原武将牌上除限定技、觉醒技和主公技以外的随机一个技能克隆。",
        "haitu_yq_nengliang": "能量",
        "haitu_yq_nengliang_info": "你的弃牌阶段时，你的手牌上限始终视为增加两张。",
        "haitu_yq_suji": "速击",
        "haitu_yq_suji_info": "你的出牌阶段内，你可使用【杀】的次数上限加一。",
        "haitu_yq_leidun": "雷盾",
        "haitu_yq_leidun_info": "当你即将受到雷属性的伤害时，你令此伤害减一。",
        "haitu_yq_zhenshang": "真伤",
        "haitu_yq_zhenshang_info": "你即将造成伤害时，你令你造成的伤害无视伤害目标的护盾。",
        "haitu_yq_diaoxiang": "雕像",
        "haitu_yq_diaoxiang_info": "你随机展示三个未拥有的限定技，然后选择获得其中一个。",
        "haitu_yq_diaoxiang2": "雕像",
        "haitu_yq_diaoxiang2_info": "你可以将手牌交给拥有〖雕像〗天赋的角色。",
        "haitu_yq_taoyi": "逃逸",
        "haitu_yq_taoyi_info": "当你与其他角色计算距离时，你令该角色与你计算的距离增加一。",
        "haitu_yq_fantan": "反弹",
        "haitu_yq_fantan_info": "当你使用【闪】闪避了一名角色对你使用的【杀】后，你视为对其使用此【杀】。",
        "haitu_yq_xuexiang": "血箱",
        "haitu_yq_xuexiang_info": "当你的手牌或装备牌中存在红桃牌时，你可以将其当做【桃】使用。",
        "haitu_yq_qianghua": "强化",
        "haitu_yq_qianghua_info": "每回合你可以强化一次装备区的标准/军争/SP包防具，当你失去强化的防具时，你将其重置并重新装备。",
        "haitu_yq_shuangwu": "双武",
        "haitu_yq_shuangwu_info": "当你失去装备区的武器牌时，你保留该武器的技能直到你失去下一张武器牌。",
        "haitu_yq_chongwu": "宠物",
        "haitu_yq_chongwu_info": "你装备区内的坐骑牌不能够被弃置，当你即将受到伤害时，你区域内的坐骑牌会替你抵挡等量的伤害。",
        "haitu_yq_guidun": "归盾",
        "haitu_yq_guidun_info": "当你的护盾受到伤害后，你获得等伤害的量的牌。",
        "haitu_yq_shixue": "嗜血",
        "haitu_yq_shixue_info": "当你受到伤害后，直到你的下回合结束，你的【杀】不可被闪避。",
        "haitu_yq_kuangbao": "狂暴",
        "haitu_yq_kuangbao_info": "每当你的【杀】造成一点伤害后，你摸一张牌。",
        "haitu_yq_zhadan": "炸弹",
        "haitu_yq_zhadan_info": "当一名角色死亡时，你可以立即令至多两名其他角色受到随机〇至两点火焰伤害。",
        "haitu_yq_jindun": "金盾",
        "haitu_yq_jindun_info": "你每有两张手牌时，你的护盾上限增加一。（最多增加三点）",
        "haitu_yq_yidun": "移盾",
        "haitu_yq_yidun_info": "每轮限一次，当你使用或打出一张【闪】时，你回复一点护盾。",
        "haitu_yq_fazhang": "法杖",
        "haitu_yq_fazhang_info": "你使用单体非延时锦囊牌时可以额外指定一名角色作为目标。",
        "haitu_yq_xingyun": "幸运",
        "haitu_yq_xingyun_info": "在你进行判定前，你将牌堆顶的三张牌中对你判定结果最有利的一张牌置于牌堆顶。",
        "haitu_yq_lianfa": "连发",
        "haitu_yq_lianfa_info": "你使用【杀】对一名距离大于一的角色结算完毕后，你视为对该角色再使用一张【杀】。",
        "haitu_yq_shuangdun": "双盾",
        "haitu_yq_shuangdun_info": "你受到的无属性伤害加一，当你的护盾消失后，你将护盾恢复至满。（冷却时间：3轮）",
        "haitu_yq_yisu": "移速",
        "haitu_yq_yisu_info": "每张卡限一次，当你使用的【杀】命中角色目标后，你摸一张牌。"
    };

    const installHaituSkinSubstitutes = () => {
        if (!lib.characterSubstitute || typeof lib.characterSubstitute !== "object") lib.characterSubstitute = {};
        lib.characterSubstitute["haitu_firefly"] = [
            ["原画", ["ext:美元杀/image/character/haitu_firefly.jpg"]],
            ["星海蝶烬", ["ext:美元杀/firefly-dynamic/HD.png"]],
            ["流虹劫明", ["ext:美元杀/skin/standard/haitu_firefly/流虹劫明__4.jpg"]],
            ["星风血雨", ["ext:美元杀/skin/standard/haitu_firefly/星风血雨__4.jpg"]],

            ["春日手信", ["ext:美元杀/skin/standard/haitu_firefly/春日手信__4.jpg"]],

        ]
        lib.characterSubstitute["haitu_Elis"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Elis.jpg"]],


        ]
        lib.characterSubstitute["haitu_kafuka"] = [
            ["原画", ["ext:美元杀/image/character/haitu_kafuka.jpg"]],

            ["镜花水月", ["ext:美元杀/skin/standard/haitu_kafuka/镜花水月.jpg"]],

            ["星夜言灵", ["ext:美元杀/kafka-dynamic/images/pose_sword_ready.png"]],

        ]
        lib.characterSubstitute["haitu_David"] = [
            ["原画", ["ext:美元杀/image/character/haitu_David.jpg"]],


        ]
        lib.characterSubstitute["haitu_chaotianjiang"] = [
            ["原画", ["ext:美元杀/image/character/haitu_chaotianjiang.jpg"]],


        ]
        lib.characterSubstitute["haitu_rechaotianjiang"] = [
            ["原画", ["ext:美元杀/image/character/haitu_rechaotianjiang.jpg"]],


        ]
        lib.characterSubstitute["haitu_Walter_white"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Walter_white.jpg"]],


        ]
        lib.characterSubstitute["haitu_bobo"] = [
            ["原画", ["ext:美元杀/image/character/haitu_bobo.jpg"]],

            ["滨水屠杀", ["ext:美元杀/skin/standard/haitu_bobo/滨水屠杀__2.jpg"]],


        ]
        lib.characterSubstitute["haitu_Bowling"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Bowling.jpg"]],

            ["虹火蟒天", ["ext:美元杀/skin/standard/haitu_Bowling/虹火蟒天__3.jpg"]],


        ]
        lib.characterSubstitute["haitu_Carol"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Carol.jpg"]],

            ["怀旧", ["ext:美元杀/skin/standard/haitu_Carol/怀旧__3.jpg"]],

            ["金芒游侠", ["ext:美元杀/skin/standard/haitu_Carol/金芒游侠__3.jpg"]],

            ["酌光兔影", ["ext:美元杀/skin/standard/haitu_Carol/酌光兔影__3.jpg"]],

            ["金芒游侠（动)", ["ext:美元杀/skin/standard/haitu_Carol/金芒游侠(动态)__3.jpg"]],

        ]
        lib.characterSubstitute["haitu_Cleopatra"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Cleopatra.jpg"]],

            ["法老雅侍", ["ext:美元杀/skin/standard/haitu_Cleopatra/法老雅侍__2.jpg"]],

            ["复生艳后", ["ext:美元杀/skin/standard/haitu_Cleopatra/复生艳后__1.jpg"]],

            ["无上法老", ["ext:美元杀/skin/standard/haitu_Cleopatra/无上法老__1.jpg"]],

            ["艳后魅卫", ["ext:美元杀/skin/standard/haitu_Cleopatra/艳后魅卫__3.jpg"]],

            ["荧月女神", ["ext:美元杀/skin/standard/haitu_Cleopatra/荧月女神__4.jpg"]],

            ["幽夜女神", ["ext:美元杀/skin/standard/haitu_Cleopatra/幽夜女神__4.jpg"]],


        ]
        lib.characterSubstitute["haitu_Cobb"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Cobb.jpg"]],

            ["沉沦", ["ext:美元杀/skin/standard/haitu_Cobb/沉沦__2.jpg"]],

            ["梦境崩坏", ["ext:美元杀/skin/standard/haitu_Cobb/梦境崩坏__3.jpg"]],

        ]

        lib.characterSubstitute["haitu_Elizabeth_afton"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Elizabeth_afton.jpg"]],

            ["马戏宝贝", ["ext:美元杀/skin/standard/haitu_Elizabeth_afton/马戏宝贝__4.jpg"]],

            ["像素童工", ["ext:美元杀/skin/standard/haitu_Elizabeth_afton/像素童工__2.jpg"]],

        ]

        lib.characterSubstitute["haitu_Kawasaki_Linglong"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Kawasaki_Linglong.jpg"]],

            ["刺身之夜", ["ext:美元杀/skin/standard/haitu_Kawasaki_Linglong/刺身之夜__4.jpg"]],

            ["怀旧", ["ext:美元杀/skin/standard/haitu_Kawasaki_Linglong/怀旧__2.jpg"]],

            ["劫后余生", ["ext:美元杀/skin/standard/haitu_Kawasaki_Linglong/劫后余生__2.jpg"]],

        ]

        lib.characterSubstitute["haitu_malcolmrivers"] = [
            ["原画", ["ext:美元杀/image/character/haitu_malcolmrivers.jpg"]],

            ["滨水屠杀", ["ext:美元杀/skin/standard/haitu_malcolmrivers/滨水屠杀__2.jpg"]],


        ]

        lib.characterSubstitute["haitu_Marvel_gwen_stacy"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Marvel_gwen_stacy.jpg"]],

            ["幽灵蜘蛛", ["ext:美元杀/skin/standard/haitu_Marvel_gwen_stacy/幽灵蜘蛛__2.jpg"]],


        ]
        lib.characterSubstitute["haitu_Marvel_Quicksilver"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Marvel_Quicksilver.jpg"]],

            ["诸行无常", ["ext:美元杀/skin/standard/haitu_Marvel_Quicksilver/诸行无常__3.jpg"]],


        ]

        lib.characterSubstitute["haitu_Max"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Max.jpg"]],

            ["桃之夭夭", ["ext:美元杀/skin/standard/haitu_Max/桃之夭夭__3.jpg"]],


        ]

        lib.characterSubstitute["haitu_Michael_Afton"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Michael_Afton.jpg"]],

            ["痛失手足", ["ext:美元杀/skin/standard/haitu_Michael_Afton/痛失手足__3.jpg"]],


        ]

        lib.characterSubstitute["haitu_neo"] = [
            ["原画", ["ext:美元杀/image/character/haitu_neo.jpg"]],

            ["矩阵再现", ["ext:美元杀/skin/standard/haitu_neo/矩阵再现__4.jpg"]],


        ]

        lib.characterSubstitute["haitu_rainCandy"] = [
            ["原画", ["ext:美元杀/image/character/haitu_rainCandy.jpg"]],

            ["地雷少女", ["ext:美元杀/skin/standard/haitu_rainCandy/地雷少女__2.jpg"]],

            ["蝴蝶效应", ["ext:美元杀/skin/standard/haitu_rainCandy/蝴蝶效应__4.jpg"]],

            ["旅行糖糖", ["ext:美元杀/skin/standard/haitu_rainCandy/旅行糖糖__3.jpg"]],

            ["荼毒攻心", ["ext:美元杀/skin/standard/haitu_rainCandy/荼毒攻心__3.jpg"]],

            ["以牌会友", ["ext:美元杀/skin/standard/haitu_rainCandy/以牌会友__1.jpg"]],

            ["亦真亦幻", ["ext:美元杀/skin/standard/haitu_rainCandy/亦真亦幻__4.jpg"]],


        ]
        lib.characterSubstitute["haitu_rerainCandy"] = [
            ["原画", ["ext:美元杀/image/character/haitu_rerainCandy.jpg"]],

            ["地雷少女", ["ext:美元杀/skin/standard/haitu_rainCandy/地雷少女__2.jpg"]],

            ["蝴蝶效应", ["ext:美元杀/skin/standard/haitu_rainCandy/蝴蝶效应__4.jpg"]],

            ["旅行糖糖", ["ext:美元杀/skin/standard/haitu_rainCandy/旅行糖糖__3.jpg"]],

            ["荼毒攻心", ["ext:美元杀/skin/standard/haitu_rainCandy/荼毒攻心__3.jpg"]],

            ["以牌会友", ["ext:美元杀/skin/standard/haitu_rainCandy/以牌会友__1.jpg"]],

            ["亦真亦幻", ["ext:美元杀/skin/standard/haitu_rainCandy/亦真亦幻__4.jpg"]],


        ]

        lib.characterSubstitute["haitu_re_hs_finley"] = [
            ["原画", ["ext:美元杀/image/character/haitu_re_hs_finley.jpg"]],

            ["假扮瞎子", ["ext:美元杀/skin/standard/haitu_re_hs_finley/假扮瞎子__3.jpg"]],

            ["螃蟹骑士", ["ext:美元杀/skin/standard/haitu_re_hs_finley/螃蟹骑士__2.jpg"]],

            ["有惊无险", ["ext:美元杀/skin/standard/haitu_re_hs_finley/有惊无险__4.jpg"]],



        ]


        lib.characterSubstitute["haitu_scp053"] = [
            ["原画", ["ext:美元杀/image/character/haitu_scp053.jpg"]],

            ["收容少女", ["ext:美元杀/skin/standard/haitu_scp053/收容少女__2.jpg"]],

            ["天真浪漫", ["ext:美元杀/skin/standard/haitu_scp053/天真浪漫__2.jpg"]],

            ["小小孽蜥", ["ext:美元杀/skin/standard/haitu_scp053/小小孽蜥__2.jpg"]],



        ]

        lib.characterSubstitute["haitu_verting"] = [
            ["原画", ["ext:美元杀/image/character/haitu_verting.jpg"]],

            ["动物之友", ["ext:美元杀/skin/standard/haitu_verting/动物之友__2.jpg"]],

            ["霓虹之路", ["ext:美元杀/skin/standard/haitu_verting/霓虹之路__4.jpg"]],

            ["汀上武士", ["ext:美元杀/skin/standard/haitu_verting/汀上武士__3.jpg"]],

            ["箱中司辰", ["ext:美元杀/skin/standard/haitu_verting/箱中司辰__2.jpg"]],

            ["弈者无言", ["ext:美元杀/skin/standard/haitu_verting/弈者无言__4.jpg"]],

            ["英伦女仆", ["ext:美元杀/skin/standard/haitu_verting/英伦女仆__3.jpg"]],

            ["幼年助手", ["ext:美元杀/skin/standard/haitu_verting/幼年助手__1.png"]],

            ["重返赛博", ["ext:美元杀/skin/standard/haitu_verting/重返赛博__4.jpg"]],

            ["孜孜不倦", ["ext:美元杀/skin/standard/haitu_verting/孜孜不倦__2.jpg"]],



        ]

        lib.characterSubstitute["haitu_White"] = [
            ["原画", ["ext:美元杀/image/character/haitu_White.jpg"]],

            ["天象有异", ["ext:美元杀/skin/standard/haitu_White/天象有异__3.jpg"]],

            ["雪林迷途", ["ext:美元杀/skin/standard/haitu_White/雪林迷途__3.jpg"]],

            ["御典浮阁", ["ext:美元杀/skin/standard/haitu_White/御典浮阁__4.jpg"]],

            ["仲夜星观", ["ext:美元杀/skin/standard/haitu_White/仲夜星观__3.jpg"]],

            ["子在川上", ["ext:美元杀/skin/standard/haitu_White/子在川上__3.jpg"]],


        ]

        lib.characterSubstitute["haitu_William_Shakespeare"] = [
            ["原画", ["ext:美元杀/image/character/haitu_William_Shakespeare.jpg"]],

            ["出神入化", ["ext:美元杀/skin/standard/haitu_William_Shakespeare/出神入化__1.jpg"]],

            ["戏剧大师", ["ext:美元杀/skin/standard/haitu_William_Shakespeare/戏剧大师__2.jpg"]],



        ]

        lib.characterSubstitute["haitu_Zlvini"] = [
            ["原画", ["ext:美元杀/image/character/haitu_Zlvini.jpg"]],

            ["怀旧", ["ext:美元杀/skin/standard/haitu_Zlvini/怀旧__2.jpg"]],



        ]
        // 补齐缺失/错误的本体原画路径；已经有合法 ext/img 路径的武将必须保留，不能统一覆盖成猜测路径。
        try {
            const isBadHaituImage = value => {
                const path = String(value || "").replace(/^img:/, "").replace(/^ext:/, "extension/").replace(/\\/g, "/");
                return !path || /^extension\/美元杀\/[^/]+\.jpg$/i.test(path) || /^image\/character\/haitu_/i.test(path);
            };
            for (const id of Object.keys(lib.character || {})) {
                if (typeof id !== "string" || !id.startsWith("haitu_")) continue;
                const info = lib.character[id];
                const tags = Array.isArray(info) ? (Array.isArray(info[4]) ? info[4] : []) : (info && Array.isArray(info.trashBin) ? info.trashBin : []);
                const candidates = [];
                if (info && typeof info === "object" && typeof info.img === "string") candidates.push(info.img);
                for (const tag of tags) if (typeof tag === "string") candidates.push(tag);
                let resolved = "";
                for (const value of candidates) {
                    if (typeof value !== "string") continue;
                    let path = value.trim();
                    if (!path) continue;
                    if (path.startsWith("img:")) path = path.slice(4);
                    else if (path.startsWith("ext:")) path = "extension/" + path.slice(4);
                    else if (path.startsWith("db:") || path.startsWith("character:")) continue;
                    path = path.replace(/\\/g, "/");
                    if (!/\.(jpe?g|png|webp|gif)$/i.test(path) || isBadHaituImage(path)) continue;
                    resolved = path;
                    break;
                }
                if (!resolved) resolved = "extension/美元杀/image/character/" + id + ".jpg";
                if (Array.isArray(info)) {
                    if (!Array.isArray(info[4])) info[4] = [];
                    if (!info[4].some(value => typeof value === "string" && value.startsWith("img:") && value.slice(4) === resolved)) {
                        info[4].push("img:" + resolved);
                    }
                } else if (info && typeof info === "object") {
                    info.img = resolved;
                }
                try {
                    const converted = get.character(id);
                    if (converted && typeof converted === "object") converted.img = resolved;
                } catch (error) {}
                if (!lib.characterSubstitute[id]) lib.characterSubstitute[id] = [];
                if (!lib.characterSubstitute[id].some(entry => Array.isArray(entry) && ["原画", "原皮", "经典形象"].includes(entry[0]))) {
                    lib.characterSubstitute[id].unshift(["原画", ["img:" + resolved]]);
                }
            }
        } catch (error) {}

        // 对其他扩展和本体武将做非破坏性校正：只修正明显是自动生成但已有更具体 ext/img 标签的路径。
        try {
            for (const id of Object.keys(lib.character || {})) {
                const info = lib.character[id];
                if (!info) continue;
                const escapeId = String(id).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                const autoExtension = new RegExp("^extension/[^/]+/" + escapeId + "\\.jpg$", "i");
                const autoBase = new RegExp("^image/character/" + escapeId + "\\.jpg$", "i");
                const tags = Array.isArray(info) ? (Array.isArray(info[4]) ? info[4] : []) : (Array.isArray(info.trashBin) ? info.trashBin : []);
                const explicit = [];
                const addPath = value => {
                    let path = String(value || "").trim();
                    if (!path) return;
                    if (path.startsWith("img:")) path = path.slice(4);
                    else if (path.startsWith("ext:")) path = "extension/" + path.slice(4);
                    else if (path.startsWith("image:")) path = path.slice(6);
                    else if (path.startsWith("db:") || path.startsWith("character:")) return;
                    path = path.replace(/\\/g, "/");
                    if (!/\.(jpe?g|png|webp|gif)$/i.test(path)) return;
                    if (!explicit.includes(path)) explicit.push(path);
                };
                if (typeof info.img === "string") addPath(info.img);
                for (const tag of tags) if (typeof tag === "string") addPath(tag);
                let current = "";
                if (typeof info.img === "string") current = info.img.replace(/\\/g, "/");
                const currentIsAuto = !current || autoExtension.test(current) || autoBase.test(current);
                const preferred = explicit.find(path => path !== current);
                if (!preferred) continue;
                if (!current || (currentIsAuto && (autoExtension.test(current) || autoBase.test(current)))) {
                    if (Array.isArray(info)) {
                        if (!Array.isArray(info[4])) info[4] = [];
                        if (!info[4].some(value => typeof value === "string" && value.startsWith("img:") && value.slice(4) === preferred)) {
                            info[4].push("img:" + preferred);
                        }
                    } else if (typeof info === "object") {
                        info.img = preferred;
                    }
                    try {
                        const converted = get.character(id);
                        if (converted && typeof converted === "object") converted.img = preferred;
                    } catch (error) {}
                }
            }
        } catch (error) {}
    };

    const installHaituYuanqiSystem = () => {
        if (lib.haituYuanqiInstalled) {
            return;
        }
        lib.config.haituYuanqiList = ["haitu_yq_xuexiang", "haitu_yq_qianghua", "haitu_yq_fantan", "haitu_yq_taoyi", "haitu_yq_diaoxiang", "haitu_yq_zhenshang", "haitu_yq_suji", "haitu_yq_nengliang", "haitu_yq_lengque", "haitu_yq_jinzhan", "haitu_yq_bingdun", "haitu_yq_yiwang", "haitu_yq_shangdian", "haitu_yq_xuanze", "haitu_yq_landun", "haitu_yq_huodun", "haitu_yq_dudun", "haitu_yq_cidun", "haitu_yq_xuedun", "haitu_yq_hudun", "haitu_yq_suidun", "haitu_yq_zishou", "haitu_yq_yaoshui", "haitu_yq_xilan", "haitu_yq_xixue", "haitu_yq_xuli", "haitu_yq_xiandan", "haitu_yq_miaozhun", "haitu_yq_jiguang", "haitu_yq_fanshe", "haitu_yq_yuansu", "haitu_yq_chuantou", "haitu_yq_fangyu", "haitu_yq_xiudun", "haitu_yq_leidun", "haitu_yq_shuangwu", "haitu_yq_chongwu", "haitu_yq_guidun", "haitu_yq_shixue", "haitu_yq_kuangbao", "haitu_yq_zhadan", "haitu_yq_jindun", "haitu_yq_yidun", "haitu_yq_fazhang", "haitu_yq_xingyun", "haitu_yq_lianfa", "haitu_yq_shuangdun", "haitu_yq_yisu"];
        Object.assign(lib.translate, haituYuanqiTranslate);
        Object.assign(lib.skill, haituYuanqiSkillDefs);
        // 手动注册 subSkill：直接写 lib.skill 不会经过扩展包的 subSkill 展开
        for (const [skillId, info] of Object.entries(haituYuanqiSkillDefs)) {
            if (!info || !info.subSkill) {
                continue;
            }
            for (const [key, sub] of Object.entries(info.subSkill)) {
                const subId = `${skillId}_${key}`;
                lib.skill[subId] = sub;
                lib.skill[subId].sub = true;
                if (lib.skill[subId].sourceSkill === undefined) {
                    lib.skill[subId].sourceSkill = skillId;
                }
                lib.translate[subId] = lib.translate[subId] || lib.translate[skillId];
                if (sub && sub.name) {
                    lib.translate[subId] = sub.name;
                }
            }
        }
        lib.skill.haitu_yuanqi_init = {
            trigger: { player: "enterGame", global: "gameDrawAfter" },
            forced: true,
            silent: true,
            popup: false,
            charlotte: true,
            ruleSkill: true,
            filter(event, player) {
                return game.scene === "本源星河" && !player.hasSkill("haitu_yq_shield");
            },
            async content(event, trigger, player) {
                lib.haituInitYuanqiPlayer(player);
            },
        };
        lib.haituYuanqiInstalled = true;
    };

    const initHaituYuanqiPlayer = player => {
        if (!player || player.hasSkill("haitu_yq_shield")) {
            return;
        }
        haituYuanqiInitShieldBase(player);
        player.addSkill("haitu_yq_shield");
        player.addMark("haitu_yq_shield", 1, false);
        player.markSkill("haitu_yq_shield");
        player.update();
    };
    game.haituInitYuanqiPlayer = lib.haituInitYuanqiPlayer = initHaituYuanqiPlayer;


    const haituStockFactionMap = {
        wei: { ticker: "NVDA", name: "英伟达" },
        shu: { ticker: "TSLA", name: "特斯拉" },
        wu: { ticker: "AAPL", name: "苹果" },
        qun: { ticker: "DIS", name: "迪士尼" },
        jin: { ticker: "XOM", name: "埃克森美孚" },
        shen: { ticker: "MSFT", name: "微软" },
        ye: { ticker: "META", name: "Meta" },
        western: { ticker: "AMZN", name: "亚马逊" },
    };
    const haituStockFallbackPool = [
        { ticker: "JPM", name: "摩根大通" },
        { ticker: "BRK.B", name: "伯克希尔" },
        { ticker: "UNH", name: "联合健康" },
        { ticker: "JNJ", name: "强生" },
        { ticker: "WMT", name: "沃尔玛" },
        { ticker: "PG", name: "宝洁" },
    ];
    const haituStockToolkit = () => lib.haituGalleryDraw || game.haituGalleryDraw;
    const haituStockPid = player => String(player && (player.playerid ?? player.name) || "player");
    const haituStockWallet = player => {
        if (player === game.me) {
            const toolkit = haituStockToolkit();
            const economy = toolkit && typeof toolkit.getEconomyData === "function" ? toolkit.getEconomyData() : null;
            return Math.max(0, Math.floor(Number(economy && economy.money) || 0));
        }
        const manager = lib.virtualAccManager;
        const runtime = manager && typeof manager.getRuntimeVirtualAccountByPlayer === "function" ? manager.getRuntimeVirtualAccountByPlayer(player) : null;
        return runtime ? Math.max(0, Math.floor(Number(runtime.money) || 0)) : 500;
    };
    const haituStockChangeWallet = (player, amount) => {
        if (player === game.me) {
            const toolkit = haituStockToolkit();
            if (!toolkit || typeof toolkit.changeMoney !== "function") return 0;
            const before = haituStockWallet(player);
            toolkit.changeMoney(amount, "华尔街交易", false, false);
            const after = haituStockWallet(player);
            return after - before;
        }
        const manager = lib.virtualAccManager;
        if (!manager) {
            return 0;
        }
        const runtime = typeof manager.getRuntimeVirtualAccountByPlayer === "function" ? manager.getRuntimeVirtualAccountByPlayer(player) : null;
        if (!runtime) {
            return 0;
        }
        if (amount < 0 && typeof manager.deductAccountMoneyById === "function") {
            manager.deductAccountMoneyById(runtime.accountId, -amount, { showToast: false });
            return amount;
        } else if (amount > 0 && typeof manager.addAccountMoneyById === "function") {
            manager.addAccountMoneyById(runtime.accountId, amount, { showToast: false });
            return amount;
        }
        return 0;
    };
    const haituStockFind = (market, id) => market.factions[id] || market.cards[id];
    const HAITU_STOCK_MOVE_SCALE = 1;
    const haituStockNotifyChange = (stock, before, after, reason, recordLog = false) => {
        if (!stock || before === after) return;
        const oldPrice = Math.max(0, Math.floor(Number(before) || 0));
        const newPrice = Math.max(0, Math.floor(Number(after) || 0));
        const market = game.stockMarket;
        const why = reason || (market && market._stockReason) || "市场波动";
        const percent = oldPrice > 0 ? Math.round((newPrice - oldPrice) / oldPrice * 100) : 0;
        if (recordLog) {
            try {
                game.log("【黑天鹅】[" + stock.ticker + "] " + haituStockPlainText(stock.name) + (newPrice > oldPrice ? " 上涨：" : " 下跌：") + oldPrice + " → " + newPrice + "（" + why + "）");
            } catch (error) {
                // 记录失败不影响股价
            }
        }
        if (!Number.isFinite(market._historySeq)) market._historySeq = 0;
        const seq = ++market._historySeq;
        if (!Array.isArray(stock.history)) stock.history = [];
        stock.history.push({
            seq,
            round: Math.max(0, Number(game.roundNumber) || 0),
            oldPrice,
            newPrice,
            reason: why,
            percent,
            at: Date.now(),
        });
        if (stock.history.length > 60) stock.history.shift();
    };
    const haituStockApplyDelta = (stock, delta, reason, recordLog = false) => {
        if (!stock) return;
        const before = Number(stock.price || 0);
        const downScale = Math.max(1, Number(stock.downScale) || 1);
        const effectiveDelta = Number(delta || 0) < 0 ? Number(delta || 0) * downScale : Number(delta || 0);
        const after = Math.max(5, Math.floor(before + effectiveDelta * HAITU_STOCK_MOVE_SCALE));
        stock.price = after;
        haituStockNotifyChange(stock, before, after, reason, recordLog);
    };
    const haituStockApplyRate = (stock, rate, reason, recordLog = false, ignoreDownScale = false) => {
        if (!stock) return;
        const before = Number(stock.price || 0);
        let effectiveRate = Number(rate);
        if (!ignoreDownScale && effectiveRate < 1) {
            const downScale = Math.max(1, Number(stock.downScale) || 1);
            effectiveRate = 1 - Math.min(0.9, (1 - effectiveRate) * downScale);
        }
        const multiplier = 1 + (effectiveRate - 1) * HAITU_STOCK_MOVE_SCALE;
        const after = Math.max(5, Math.floor(before * multiplier + 1e-9));
        stock.price = after;
        haituStockNotifyChange(stock, before, after, reason, recordLog);
    };
    const haituStockPlainText = value => {
        let text = Array.isArray(value) ? value.join("") : String(value ?? "");
        if (typeof get.plainText === "function") {
            try {
                const plain = get.plainText(text);
                if (typeof plain === "string") text = plain;
            } catch (error) {
                // ignore
            }
        }
        return text.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').trim();
    };
    // 按“上涨容易度”配置下跌倍率和黑天鹅权重：越容易上涨的股票，下跌和黑天鹅越重。
    const HAITU_STOCK_TUNING = {
        tao: { downScale: 1.8, swanWeight: 1.7 },
        wanjian: { downScale: 1.8, swanWeight: 2.2 },
        nanman: { downScale: 1.9, swanWeight: 2.0 },
        animal: { downScale: 1.7, swanWeight: 1.8 },
        sha: { downScale: 1.0, swanWeight: 0.9 },
        shan: { downScale: 1.0, swanWeight: 0.9 },
        jiu: { downScale: 1.2, swanWeight: 1.1 },
        wuxie: { downScale: 2.5, swanWeight: 2.5 },
        tiesuo: { downScale: 1.15, swanWeight: 1.0 },
        huogong: { downScale: 1.8, swanWeight: 1.9 },
        juedou: { downScale: 1.7, swanWeight: 1.8 },
        equip: { downScale: 1.6, swanWeight: 1.8 },
        trick: { downScale: 2.2, swanWeight: 2.2 },
        goka: { downScale: 1.35, swanWeight: 1.3 },
    };
    const initStockMarket = () => {
        const market = {
            factions: {},
            cards: {
                tao: { ticker: "PFE", name: "辉瑞制药 (桃·医药股)", price: 100, totalShares: 1200, desc: "使用桃+10；角色阵亡-25" },
                wanjian: { ticker: "LMT", name: "洛克希德马丁 (万箭·军火股)", price: 100, totalShares: 900, desc: "杀/武器/万箭上涨；使用桃-20，桃园结义-15" },
                nanman: { ticker: "CAT", name: "卡特彼勒 (南蛮·重工股)", price: 100, totalShares: 800, desc: "使用南蛮+20；使用闪-5" },
                animal: { ticker: "WWF", name: "世界自然基金会 (动物保护股)", price: 100, totalShares: 600, desc: "每轮稳定上涨；坐骑-15%，南蛮-35%" },
                sha: { ticker: "UAL", name: "联合航空 (杀·航空股)", price: 100, totalShares: 1000, desc: "使用杀+2；使用闪-4" },
                shan: { ticker: "AXP", name: "美国运通 (闪·金融股)", price: 100, totalShares: 1000, desc: "使用闪+2；杀造成伤害-5" },
                jiu: { ticker: "DEO", name: "帝亚吉欧 (酒·消费股)", price: 100, totalShares: 700, desc: "使用酒+5；角色阵亡-15" },
                wuxie: { ticker: "SYMC", name: "赛门铁克 (无懈·网络安全股)", price: 100, totalShares: 800, desc: "使用无懈+10；其他锦囊-1" },
                tiesuo: { ticker: "X", name: "美国钢铁 (铁索·钢铁股)", price: 100, totalShares: 900, desc: "使用铁索+10；被无懈-8" },
                huogong: { ticker: "CVX", name: "雪佛龙 (火攻·能源股)", price: 100, totalShares: 700, desc: "使用火攻+15；使用闪-3" },
                juedou: { ticker: "PARA", name: "派拉蒙 (决斗·传媒股)", price: 100, totalShares: 800, desc: "使用决斗+12；使用桃-4" },
                equip: { ticker: "BA", name: "波音 (装备·制造股)", price: 100, totalShares: 1000, desc: "装备牌+3；角色阵亡-15" },
                trick: { ticker: "GOOG", name: "谷歌 (锦囊·科技股)", price: 100, totalShares: 1100, desc: "使用锦囊+2；使用杀-2" },
                goka: { ticker: "GOKA", name: "狗卡桌游 (桌游·消费股)", price: 100, totalShares: 800, desc: "使用坐骑+5；麒麟弓效果发动-20" },
            },
            holdings: {},
            tradeQuantities: {},
            tradeHistory: [],
            roundDeaths: {},
            recordTrade(player, stockId, action, shares, amount) {
                const stock = haituStockFind(this, stockId);
                if (!stock) return;
                if (!Array.isArray(this.tradeHistory)) this.tradeHistory = [];
                let playerName = "";
                try {
                    if (typeof get.translation === "function") playerName = haituStockPlainText(get.translation(player.name || player.name1 || ""));
                } catch (error) {
                    // ignore
                }
                if (!playerName) playerName = haituStockPlainText(player.name || player.name1 || "AI") || "AI";
                this.tradeHistory.push({
                    at: Date.now(),
                    round: Math.max(1, Number(game.roundNumber) || 1),
                    playerId: haituStockPid(player),
                    playerName,
                    action,
                    stockId,
                    ticker: stock.ticker,
                    name: stock.name,
                    shares,
                    amount,
                    price: stock.price,
                });
                if (this.tradeHistory.length > 80) this.tradeHistory.shift();
            },
            sellAllForPlayer(player) {
                const pid = haituStockPid(player);
                const holdings = this.holdings[pid];
                const result = { shares: 0, revenue: 0, stocks: 0 };
                if (!holdings) return result;
                for (const stockId of Object.keys(holdings)) {
                    const shares = Math.max(0, Math.floor(Number(holdings[stockId]) || 0));
                    if (!shares) {
                        delete holdings[stockId];
                        continue;
                    }
                    const stock = haituStockFind(this, stockId);
                    if (!stock) continue;
                    const revenue = Math.floor(stock.price * shares * 0.99);
                    holdings[stockId] -= shares;
                    if (holdings[stockId] <= 0) delete holdings[stockId];
                    const credited = Number(haituStockChangeWallet(player, revenue)) || 0;
                    const actualRevenue = credited > 0 ? credited : revenue;
                    this.recordTrade(player, stockId, "sell", shares, actualRevenue);
                    result.shares += shares;
                    result.revenue += actualRevenue;
                    result.stocks += 1;

                }
                if (!Object.keys(holdings).length) delete this.holdings[pid];
                return result;
            },
            totalHeld(stockId) {
                let total = 0;
                for (const pid of Object.keys(this.holdings)) {
                    total += Math.max(0, Math.floor(Number(this.holdings[pid][stockId]) || 0));
                }
                return total;
            },
            buy(player, stockId, shares) {
                const stock = haituStockFind(this, stockId);
                shares = Math.max(0, Math.floor(Number(shares) || 0));
                if (!stock || shares <= 0) return false;
                const totalShares = Math.max(1, Math.floor(Number(stock.totalShares) || 1000));
                const available = Math.max(0, totalShares - this.totalHeld(stockId));
                if (available <= 0) {
                    if (player === game.me) {
                        const toolkit = haituStockToolkit();
                        if (toolkit && typeof toolkit.showToast === "function") toolkit.showToast("该股票已售罄！", "", null, "error");
                    }
                    return false;
                }
                shares = Math.min(shares, available);
                const cost = Math.ceil(stock.price * shares * 1.01);
                if (haituStockWallet(player) < cost) {
                    if (player === game.me) {
                        const toolkit = haituStockToolkit();
                        if (toolkit && typeof toolkit.showToast === "function") toolkit.showToast("美元不足，无法买入！", "", null, "error");
                    }
                    return false;
                }
                haituStockChangeWallet(player, -cost);
                const pid = haituStockPid(player);
                if (!this.holdings[pid]) this.holdings[pid] = {};
                this.holdings[pid][stockId] = (this.holdings[pid][stockId] || 0) + shares;
                this.recordTrade(player, stockId, "buy", shares, cost);

                if (player === game.me) {
                    const toolkit = haituStockToolkit();
                    if (toolkit && typeof toolkit.showToast === "function") toolkit.showToast("买入成功: " + stock.ticker, "", null, "gain");
                }
                return true;
            },
            sell(player, stockId, shares) {
                const pid = haituStockPid(player);
                shares = Math.max(0, Math.floor(Number(shares) || 0));
                if (!this.holdings[pid] || !this.holdings[pid][stockId] || this.holdings[pid][stockId] < shares) {
                    if (player === game.me) {
                        const toolkit = haituStockToolkit();
                        if (toolkit && typeof toolkit.showToast === "function") toolkit.showToast("持仓不足，无法卖出！", "", null, "error");
                    }
                    return false;
                }
                const stock = haituStockFind(this, stockId);
                if (!stock) return false;
                const revenue = Math.floor(stock.price * shares * 0.99);
                this.holdings[pid][stockId] -= shares;
                if (this.holdings[pid][stockId] <= 0) delete this.holdings[pid][stockId];
                this.recordTrade(player, stockId, "sell", shares, revenue);
                haituStockChangeWallet(player, revenue);

                if (player === game.me) {
                    const toolkit = haituStockToolkit();
                    if (toolkit && typeof toolkit.showToast === "function") toolkit.showToast("套现成功: $" + revenue, "", null, "gain");
                }
                return true;
            },
        };
        const groups = new Set();
        for (const player of (game.players || []).concat(game.dead || [])) {
            if (player && player.group && player.group !== "unknown") groups.add(player.group);
        }
        let fallbackIndex = 0;
        for (const group of groups) {
            const mapping = haituStockFactionMap[group] || haituStockFallbackPool[fallbackIndex++] || { ticker: "UNK", name: "未知概念" };
            const groupName = haituStockPlainText(get.translation(group)) || haituStockPlainText(group) || "未知";
            market.factions[group] = {
                ticker: mapping.ticker,
                name: mapping.name + " (" + groupName + "势力股)",
                price: 100,
                base: 100,
                totalShares: 1000,
                downScale: 1.8,
                swanWeight: 1.5,
                desc: "每轮开始：存活+5/人，上轮阵亡-10/人；受到伤害-2/次",
            };
        }
        for (const [id, tuning] of Object.entries(HAITU_STOCK_TUNING)) {
            if (market.cards[id]) Object.assign(market.cards[id], tuning);
        }
        game.stockMarket = market;

        return market;
    };
    const haituStockSettle = () => {
        const market = game.stockMarket;
        if (!market) return;
        haituStockApplyRate(market.cards.animal, 1.08, "盘前结算：动物保护股上涨");

    };
    const haituStockFactionRoundEnd = () => {
        const market = game.stockMarket;
        if (!market) return;
        const aliveByGroup = {};
        for (const current of game.players || []) {
            if (!current || !current.isAlive || !current.isAlive()) continue;
            const group = current.group;
            if (group && market.factions[group]) aliveByGroup[group] = (aliveByGroup[group] || 0) + 1;
        }
        for (const key of Object.keys(market.factions)) {
            const stock = market.factions[key];
            const alive = aliveByGroup[key] || 0;
            const deaths = Math.max(0, Math.floor(Number(market.roundDeaths && market.roundDeaths[key]) || 0));
            if (!alive && !deaths) continue;
            const delta = alive * 5 - deaths * 10;
            if (delta) haituStockApplyDelta(stock, delta, "势力结算");

        }
        market.roundDeaths = {};
    };

    // 每支股票至少两个“损失 >= 40%”的严重黑天鹅事件。
    // [事件描述, 结算倍率]；倍率越低，跌幅越大。
    const haituStockSevereStockReasons = {
        tao: [["PFE疫苗致死事件", 0.55], ["PFE遭全球禁售", 0.45]],
        wanjian: [["LMT导弹试射失败", 0.55], ["五角大楼取消全部订单", 0.45]],
        nanman: [["CAT矿山坍塌", 0.55], ["CAT遭反垄断拆分", 0.45]],
        animal: [["WWF保护区大火", 0.55], ["WWF捐款挪用丑闻", 0.45]],
        sha: [["UAL客机坠毁", 0.55], ["UAL飞行员大罢工", 0.45]],
        shan: [["AXP信用卡数据泄露", 0.55], ["AXP遭美联储巨额罚单", 0.45]],
        jiu: [["DEO假酒中毒事件", 0.55], ["全球禁酒令通过", 0.45]],
        wuxie: [["SYMC杀毒软件误删全球系统", 0.55], ["SYMC被黑客反向收购", 0.45]],
        tiesuo: [["X高炉爆炸", 0.55], ["钢铁关税全面加征", 0.45]],
        huogong: [["CVX炼油厂爆炸", 0.55], ["CVX环保诉讼败诉", 0.45]],
        juedou: [["PARA年度大片票房惨败", 0.55], ["PARA导演丑闻封杀", 0.45]],
        equip: [["BA客机坠毁", 0.55], ["BA全球订单取消", 0.45]],
        trick: [["GOOG遭反垄断拆分", 0.55], ["GOOG人工智能失控", 0.45]],
        goka: [["策划yrn出车祸", 0.5], ["陨石摧毁狗卡总部", 0.4]],
    };
    const haituStockSevereFactionReasons = {
        wei: [["许昌宫变", 0.55], ["魏军粮道被断", 0.45]],
        shu: [["成都大火", 0.55], ["蜀军全线溃败", 0.45]],
        wu: [["建业瘟疫", 0.55], ["水军覆灭", 0.45]],
        qun: [["诸侯联盟崩裂", 0.55], ["洛阳被焚", 0.45]],
    };
    const haituStockBlackSwanEffect = roll => {
        const market = game.stockMarket;
        if (!market) return;
        if (roll === 0) {
            const entries = Object.entries(market.factions).sort((a, b) => b[1].price - a[1].price);
            if (entries.length) haituStockApplyRate(entries[0][1], 0.82, "黑天鹅：反垄断调查", true);
        } else if (roll === 1) {
            haituStockApplyRate(market.cards.tao, 0.75, "黑天鹅：假药风波", true);
        } else if (roll === 2) {
            haituStockApplyRate(market.cards.wanjian, 1.5, "黑天鹅：地缘冲突", true);
            const entries = Object.entries(market.factions);
            if (entries.length) {
                const picked = entries[Math.floor(Math.random() * entries.length)][1];
                haituStockApplyRate(picked, 0.8, "黑天鹅：地缘冲突", true);
            }
        } else if (roll === 3) {
            haituStockApplyRate(market.cards.wanjian, 0.7, "黑天鹅：军火订单取消", true);
        } else if (roll === 4) {
            haituStockApplyRate(market.cards.wanjian, 0.75, "黑天鹅：和平谈判", true);
        } else if (roll === 5) {
            haituStockApplyRate(market.cards.wanjian, 0.65, "黑天鹅：武器出口禁令", true);
        } else if (roll === 6) {
            haituStockApplyRate(market.cards.goka, 0.5, "黑天鹅：策划yrn出车祸", true);
        } else if (roll === 7) {
            haituStockApplyRate(market.cards.goka, 1.2, "黑天鹅：江山入魔上线", true);
        } else if (roll === 8) {
            haituStockApplyRate(market.cards.goka, 0.4, "黑天鹅：陨石摧毁狗卡总部", true);
        } else if (roll === 9) {
            for (const stock of [...Object.values(market.cards), ...Object.values(market.factions)]) {
                haituStockApplyRate(stock, 0.1, "黑天鹅：经济大危机", true, true);
            }
        } else if (roll === 10) {
            const held = new Set();
            for (const bag of Object.values(market.holdings || {})) {
                for (const [id, shares] of Object.entries(bag || {})) {
                    if (Number(shares) > 0) held.add(id);
                }
            }
            for (const [id, stock] of Object.entries(market.cards)) {
                if (!held.has(id)) haituStockApplyRate(stock, 10, "黑天鹅：通货膨胀", true);
            }
            for (const [id, stock] of Object.entries(market.factions)) {
                if (!held.has(id)) haituStockApplyRate(stock, 10, "黑天鹅：通货膨胀", true);
            }
        }
    };
    const haituStockSeverePool = () => {
        const market = game.stockMarket;
        if (!market) return [];
        const pool = [];
        for (const [key, reasons] of Object.entries(haituStockSevereStockReasons)) {
            const stock = market.cards[key];
            if (!stock) continue;
            for (const [reason, rate] of reasons) pool.push({ stockId: key, stock, rate, reason: "黑天鹅：" + reason, weight: Math.max(0.5, Number(stock.swanWeight) || 1) });
        }
        for (const [group, stock] of Object.entries(market.factions)) {
            const reasons = haituStockSevereFactionReasons[group] || [["势力首府陷落", 0.55], ["主力被围歼", 0.45]];
            for (const [reason, rate] of reasons) pool.push({ stockId: group, stock, rate, reason: "黑天鹅：" + reason, weight: Math.max(0.5, Number(stock.swanWeight) || 1) });
        }
        return pool;
    };
    const haituStockPct = rate => (rate > 1 ? "+" : "") + Math.round((rate - 1) * 100) + "%";
    const haituStockSwanImpact = (stock, rate) => stock ? stock.name + "（" + stock.ticker + "）" + haituStockPct(rate) : "全市场 " + haituStockPct(rate);
    const haituStockLegacySwanEvents = () => {
        const market = game.stockMarket;
        if (!market) return [];
        const events = [];
        const add = event => { if (event) events.push(event); };
        const topFaction = () => {
            const entries = Object.entries(market.factions).sort((a, b) => b[1].price - a[1].price);
            return entries.length ? entries[0] : null;
        };

        const top = topFaction();
        if (top) {
            const stock = top[1];
            add({ key: "legacy-0", category: "监管", direction: "利空", headline: "监管重锤：" + stock.name + "遭反垄断调查", body: "监管机构宣布对最大势力股启动反垄断调查，市场担忧其核心业务被强制拆分，资金正在加速撤离。", impact: haituStockSwanImpact(stock, 0.82), apply: () => haituStockApplyRate(stock, 0.82, "黑天鹅：反垄断调查", true) });
        }
        add({ key: "legacy-1", category: "医药", direction: "利空", headline: "PFE 深陷假药风波，医药板块集体跳水", body: "辉瑞制药被曝出疫苗批次问题，多地监管部门宣布紧急停用相关产品，医药股遭遇恐慌性抛售。", impact: haituStockSwanImpact(market.cards.tao, 0.75), apply: () => haituStockApplyRate(market.cards.tao, 0.75, "黑天鹅：假药风波", true) });
        add((() => {
            const factions = Object.entries(market.factions);
            const picked = factions.length ? factions[Math.floor(Math.random() * factions.length)] : null;
            const faction = picked ? picked[1] : null;
            const impact = haituStockSwanImpact(market.cards.wanjian, 1.5) + (faction ? "；" + haituStockSwanImpact(faction, 0.8) : "");
            return {
                key: "legacy-2" + (picked ? "-" + picked[0] : ""), category: "地缘", direction: "利多", headline: "地缘冲突骤然升级，军工股逆势暴涨", body: "多地爆发武装冲突，五角大楼紧急追加军备订单，军工板块成为全场唯一避险方向，部分势力股则因局势恶化承压。", impact, apply: () => {
                    haituStockApplyRate(market.cards.wanjian, 1.5, "黑天鹅：地缘冲突", true);
                    if (faction) haituStockApplyRate(faction, 0.8, "黑天鹅：地缘冲突", true);
                }
            };
        })());
        add({ key: "legacy-3", category: "军工", direction: "利空", headline: "五角大楼取消全部订单，军工股承压", body: "国防预算案意外搁浅，洛克希德马丁的现役订单被全部取消，军工股盘前大幅下挫。", impact: haituStockSwanImpact(market.cards.wanjian, 0.7), apply: () => haituStockApplyRate(market.cards.wanjian, 0.7, "黑天鹅：军火订单取消", true) });
        add({ key: "legacy-4", category: "军工", direction: "利空", headline: "和平谈判重启，军工股应声回落", body: "多方在日内瓦达成临时停火框架，市场预期军费开支将明显下降，军工股回吐此前涨幅。", impact: haituStockSwanImpact(market.cards.wanjian, 0.75), apply: () => haituStockApplyRate(market.cards.wanjian, 0.75, "黑天鹅：和平谈判", true) });
        add({ key: "legacy-5", category: "军工", direction: "利空", headline: "武器出口禁令落地，军工股遭重创", body: "新一轮武器出口禁令正式生效，海外订单被冻结，军工板块出现踩踏式下跌。", impact: haituStockSwanImpact(market.cards.wanjian, 0.65), apply: () => haituStockApplyRate(market.cards.wanjian, 0.65, "黑天鹅：武器出口禁令", true) });
        add({ key: "legacy-6", category: "公司", direction: "利空", headline: "狗卡策划突发车祸，GOKA 股价闪崩", body: "狗卡桌游核心策划遭遇交通事故，市场担忧后续版本延期，GOKA 盘前出现巨额卖单。", impact: haituStockSwanImpact(market.cards.goka, 0.5), apply: () => haituStockApplyRate(market.cards.goka, 0.5, "黑天鹅：策划yrn出车祸", true) });
        add({ key: "legacy-7", category: "公司", direction: "利多", headline: "《江山入魔》上线，狗卡股价一夜飙升", body: "狗卡桌游年度资料片上线首日流水破纪录，市场重新评估其盈利能力，GOKA 获资金疯狂追捧。", impact: haituStockSwanImpact(market.cards.goka, 1.2), apply: () => haituStockApplyRate(market.cards.goka, 1.2, "黑天鹅：江山入魔上线", true) });
        add({ key: "legacy-8", category: "公司", direction: "利空", headline: "陨石击中狗卡总部，GOKA 盘中崩盘", body: "一颗小型陨石意外击中狗卡总部大楼，服务器与生产线全面停摆，GOKA 遭遇毁灭性打击。", impact: haituStockSwanImpact(market.cards.goka, 0.4), apply: () => haituStockApplyRate(market.cards.goka, 0.4, "黑天鹅：陨石摧毁狗卡总部", true) });
        add({ key: "legacy-9", category: "宏观", direction: "利空", headline: "全球流动性枯竭，全市场遭遇黑色星期三", body: "主要央行同时收紧流动性，风险资产被无差别抛售，所有股票集体跌停，市场进入极度恐慌。", impact: "全部股票 -90%", apply: () => { for (const stock of [...Object.values(market.cards), ...Object.values(market.factions)]) haituStockApplyRate(stock, 0.1, "黑天鹅：经济大危机", true, true); } });
        add({
            key: "legacy-10", category: "宏观", direction: "利多", headline: "通胀彻底失控，资金疯狂涌向未持仓股票", body: "通胀数据远超预期，资金从已持仓资产中出逃，转而扫货所有未被持有的股票，市场出现荒诞的普涨。", impact: "未持仓股票 +900%", apply: () => {
                const held = new Set();
                for (const bag of Object.values(market.holdings || {})) for (const [id, shares] of Object.entries(bag || {})) if (Number(shares) > 0) held.add(id);
                for (const [id, stock] of Object.entries(market.cards)) if (!held.has(id)) haituStockApplyRate(stock, 10, "黑天鹅：通货膨胀", true);
                for (const [id, stock] of Object.entries(market.factions)) if (!held.has(id)) haituStockApplyRate(stock, 10, "黑天鹅：通货膨胀", true);
            }
        });
        return events;
    };
    const haituStockSevereSwanEvents = () => {
        const events = [];
        for (const entry of haituStockSeverePool()) {
            const reason = String(entry.reason || "").replace(/^黑天鹅：/, "");
            const stock = entry.stock;
            if (!stock) continue;
            events.push({
                key: "severe-" + (entry.stockId || stock.ticker) + "-" + reason,
                category: "个股",
                direction: entry.rate > 1 ? "利多" : "利空",
                headline: reason,
                body: stock.name + "（" + stock.ticker + "）突发重大事件，盘面出现剧烈波动，持有该股的投资者需要立即做出判断。",
                impact: haituStockSwanImpact(stock, entry.rate),
                weight: Math.max(0.5, Number(entry.weight) || 1),
                apply: () => haituStockApplyRate(stock, entry.rate, entry.reason, true),
            });
        }
        return events;
    };
    const haituStockPickBlackSwans = () => {
        const pool = haituStockLegacySwanEvents().concat(haituStockSevereSwanEvents());
        const picked = [];
        while (picked.length < 4 && pool.length) {
            const total = pool.reduce((sum, event) => sum + (Number(event.weight) || 1), 0);
            let cursor = Math.random() * total;
            let index = 0;
            for (; index < pool.length; index++) {
                cursor -= Number(pool[index].weight) || 1;
                if (cursor < 0) break;
            }
            picked.push(pool.splice(Math.min(index, pool.length - 1), 1)[0]);
        }
        return picked;
    };
    const haituStockShowBlackSwanPaper = (events, round) => new Promise(resolve => {
        if (typeof document === "undefined" || !document.body || _status.video || _status.connectMode) {
            resolve(false);
            return;
        }
        const ownsPause = typeof game.pause2 === "function" && !_status.paused2;
        if (ownsPause) game.pause2();
        const overlay = document.createElement("div");
        overlay.className = "haitu-swan-overlay";
        const paper = document.createElement("div");
        paper.className = "haitu-swan-paper";
        const masthead = document.createElement("div");
        masthead.className = "haitu-swan-masthead";
        const brand = document.createElement("div");
        brand.className = "haitu-swan-brand";
        const brandCn = document.createElement("div");
        brandCn.className = "haitu-swan-brand-cn";
        brandCn.textContent = "华尔街日报";
        const brandEn = document.createElement("div");
        brandEn.className = "haitu-swan-brand-en";
        brandEn.textContent = "THE WALL STREET JOURNAL";
        brand.append(brandCn, brandEn);
        const edition = document.createElement("div");
        edition.className = "haitu-swan-edition";
        edition.textContent = "黑天鹅特刊 · 第 " + round + " 轮";
        masthead.append(brand, edition);
        const rule = document.createElement("div");
        rule.className = "haitu-swan-rule";
        const kicker = document.createElement("div");
        kicker.className = "haitu-swan-kicker";
        kicker.textContent = "BREAKING NEWS · 市场停牌 · 四则突发消息";
        const buildCard = (event, lead) => {
            const card = document.createElement("article");
            card.className = "haitu-swan-event" + (lead ? " haitu-swan-lead" : "");
            const tagRow = document.createElement("div");
            tagRow.className = "haitu-swan-tag-row";
            const category = document.createElement("span");
            category.className = "haitu-swan-category";
            category.textContent = event.category;
            const direction = document.createElement("span");
            direction.className = "haitu-swan-direction " + (event.direction === "利多" ? "is-up" : "is-down");
            direction.textContent = event.direction;
            tagRow.append(category, direction);
            const headline = document.createElement("h2");
            headline.className = "haitu-swan-headline";
            headline.textContent = event.headline;
            const body = document.createElement("p");
            body.className = "haitu-swan-body";
            body.textContent = event.body;
            const impact = document.createElement("div");
            impact.className = "haitu-swan-impact";
            impact.textContent = "市场影响：" + event.impact;
            card.append(tagRow, headline, body, impact);
            return card;
        };
        paper.append(masthead, rule, kicker);
        const grid = document.createElement("div");
        grid.className = "haitu-swan-grid";
        for (const event of events) grid.appendChild(buildCard(event, false));
        paper.appendChild(grid);
        const footer = document.createElement("div");
        footer.className = "haitu-swan-footer";
        const note = document.createElement("span");
        note.textContent = "以上四则黑天鹅消息将同时冲击市场。请确认后开盘。";
        const confirm = document.createElement("button");
        confirm.type = "button";
        confirm.className = "haitu-swan-confirm";
        confirm.textContent = "确认并开盘";
        footer.append(note, confirm);
        paper.appendChild(footer);
        overlay.appendChild(paper);
        document.body.appendChild(overlay);
        confirm.focus();
        const finish = () => {
            overlay.remove();
            if (ownsPause && typeof game.resume2 === "function") game.resume2();
            resolve(true);
        };
        confirm.addEventListener("click", finish);
    });
    const haituStockBlackSwan = async () => {
        if (!game.stockMarket) return;
        const events = haituStockPickBlackSwans();
        if (!events.length) return;
        const canShowPaper = typeof document !== "undefined" && document.body && !_status.video && !_status.connectMode;
        if (canShowPaper) await haituStockShowBlackSwanPaper(events, Number(game.roundNumber) || 0);
        for (const event of events) {
            try { event.apply(); } catch (error) { console.warn("美元杀：黑天鹅事件结算失败", event.key, error); }
        }
    };

    const aiTradeStocks = async ai => {
        const market = game.stockMarket;
        if (!market) return;
        let wallet = haituStockWallet(ai);
        const holdings = market.holdings[haituStockPid(ai)] || {};
        const hasNanman = ai.countCards("h", "nanman") > 0;
        const hasWanjian = ai.countCards("h", "wanjian") > 0;
        const hasTao = ai.countCards("h", "tao") > 1;
        const hasMounts = ai.countCards("e", { subtype: ["equip3", "equip4"] }) > 0;
        const hasSha = ai.countCards("h", "sha") > 0;
        const hasShan = ai.countCards("h", "shan") > 0;
        const hasJiu = ai.countCards("h", "jiu") > 0;
        const hasWuxie = ai.countCards("h", "wuxie") > 0;
        const hasTiesuo = ai.countCards("h", "tiesuo") > 0;
        const hasHuogong = ai.countCards("h", "huogong") > 0;
        const hasJuedou = ai.countCards("h", "juedou") > 0;
        const hasTrick = ai.countCards("h", { type: "trick" }) > 0;
        const hasEquip = ai.countCards("h") > 0 && ai.countCards("he", { type: "equip" }) > 0;
        for (const id of Object.keys(holdings)) {
            const stock = haituStockFind(market, id);
            if (!stock) continue;
            let shouldSell = stock.price > 130;
            if (id === "nanman" && !hasNanman && stock.price > 100) shouldSell = true;
            if (id === "wanjian" && !hasWanjian && stock.price > 100) shouldSell = true;
            if (market.factions[id] && game.countPlayer(player => player.group === id && player.isAlive()) <= 1) shouldSell = true;
            if (shouldSell) {
                market.sell(ai, id, holdings[id]);
                wallet = haituStockWallet(ai);
            }
        }
        const buyCandidates = [];
        if (hasNanman) buyCandidates.push({ id: "nanman", weight: 10 });
        if (hasWanjian) buyCandidates.push({ id: "wanjian", weight: 10 });
        if (hasTao) buyCandidates.push({ id: "tao", weight: 8 });
        if (hasMounts) buyCandidates.push({ id: "animal", weight: -10 });
        if (hasSha) buyCandidates.push({ id: "sha", weight: 4 });
        if (hasShan) buyCandidates.push({ id: "shan", weight: 4 });
        if (hasJiu) buyCandidates.push({ id: "jiu", weight: 7 });
        if (hasWuxie) buyCandidates.push({ id: "wuxie", weight: 5 });
        if (hasTiesuo) buyCandidates.push({ id: "tiesuo", weight: 6 });
        if (hasHuogong) buyCandidates.push({ id: "huogong", weight: 8 });
        if (hasJuedou) buyCandidates.push({ id: "juedou", weight: 5 });
        if (hasTrick) buyCandidates.push({ id: "trick", weight: 3 });
        if (hasEquip) buyCandidates.push({ id: "equip", weight: 3 });
        for (const id of Object.keys(market.factions)) {
            const stock = market.factions[id];
            const alive = game.countPlayer(player => player.group === id && player.isAlive());
            if (alive >= 2 && stock.price < 80) buyCandidates.push({ id, weight: 5 });
        }
        if (market.cards.animal.price < 60) buyCandidates.push({ id: "animal", weight: 6 });
        buyCandidates.sort((a, b) => b.weight - a.weight);
        for (const candidate of buyCandidates) {
            if (wallet < 200) break;
            const stock = haituStockFind(market, candidate.id);
            if (!stock) continue;
            const invest = Math.min(wallet * 0.3, 1000);
            const shares = Math.floor(invest / stock.price);
            if (shares > 0 && market.buy(ai, candidate.id, shares)) {
                wallet = haituStockWallet(ai);

            }
        }
    };
    const removeStockFloatButton = () => {
        if (game.haituStockFloatButton && typeof game.haituStockFloatButton.remove === "function") {
            game.haituStockFloatButton.remove();
        }
        game.haituStockFloatButton = null;
    };
    const showStockFloatButton = () => {
        removeStockFloatButton();
        if (!game.stockMarket || typeof document === "undefined" || !document.body || typeof document.createElement !== "function") return;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "haitu-stock-float-button";
        button.textContent = "股";
        button.title = "查看股市";
        button.style.cssText = "position:fixed;right:22px;bottom:120px;z-index:100050;width:46px;height:46px;border-radius:50%;border:1px solid #c6aa69;background:linear-gradient(#5c4934,#3d3025);color:#f4d98a;font:700 20px/1 'Microsoft YaHei',serif;cursor:pointer;box-shadow:0 5px 16px rgba(0,0,0,.5);";
        button.addEventListener("click", () => {
            if (game.stockMarket) lib.haituShowStockMarketUI({ trading: false });
        });
        document.body.appendChild(button);
        game.haituStockFloatButton = button;
    };
    game.haituShowStockFloatButton = showStockFloatButton;
    game.haituRemoveStockFloatButton = removeStockFloatButton;

    const showStockMarketUI = (options = {}) => new Promise(resolve => {
        const market = game.stockMarket;
        const player = game.me;
        const trading = Boolean(options && options.trading === true);
        if (!market || !player) {
            resolve();
            return;
        }
        if (market) market.trading = trading;
        const ownsPause = typeof game.pause2 === "function" && !_status.paused2;
        if (ownsPause) game.pause2();
        const overlay = document.createElement("div");
        overlay.className = "haitu-stock-overlay";
        overlay.style.cssText = "position:fixed;top:0;right:0;bottom:0;left:0;z-index:100060;display:block;padding:0;background:rgba(3,5,4,.88);overflow:hidden;";
        const panel = document.createElement("div");
        panel.className = "haitu-stock-panel";
        panel.style.cssText = "writing-mode:horizontal-tb;direction:ltr;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:block;width:min(94vw,900px);height:min(86vh,760px);min-height:420px;border:2px solid #b99a5a;border-radius:12px;background:#171a15;box-shadow:0 24px 70px rgba(0,0,0,.8);color:#eee8da;overflow:hidden;box-sizing:border-box;";
        const title = document.createElement("div");
        title.className = "haitu-stock-title";
        title.textContent = "📈 华尔街交易终端";
        title.style.cssText = "position:absolute;left:20px;top:12px;color:#f2d49c;font-size:20px;font-weight:700;letter-spacing:1px;z-index:2;";
        const subtitle = document.createElement("div");
        subtitle.className = "haitu-stock-subtitle";
        subtitle.textContent = (trading ? "盘前结算 · AI 后台交易中 · 收盘后继续游戏" : "盘后查看 · 当前不可交易") + " · 下滑查看 AI 动态";
        subtitle.style.cssText = "position:absolute;left:20px;top:40px;color:#a99d87;font-size:11px;z-index:2;";
        const wallet = document.createElement("div");
        wallet.className = "haitu-stock-wallet";
        wallet.style.cssText = "position:absolute;right:20px;top:18px;padding:7px 14px;border:1px solid rgba(199,164,92,.65);border-radius:999px;background:#141712;color:#f4d98a;font-size:14px;font-weight:700;white-space:nowrap;z-index:2;";
        const scroll = document.createElement("div");
        scroll.className = "haitu-stock-table-scroll";
        scroll.style.cssText = "writing-mode:horizontal-tb;direction:ltr;position:absolute;top:96px;left:0;right:0;bottom:60px;overflow-y:auto;padding:8px 14px 12px;background:#0f130e;box-sizing:border-box;";
        const marketView = document.createElement("div");
        marketView.className = "haitu-stock-market-view";
        marketView.style.cssText = "display:block;";
        const historyView = document.createElement("div");
        historyView.className = "haitu-stock-history-view";
        historyView.style.cssText = "display:none;background:#0f130e !important;width:100% !important;max-width:none !important;min-width:0 !important;flex:1 1 100% !important;align-self:stretch !important;box-sizing:border-box !important;";
        const table = document.createElement("table");
        table.style.cssText = "writing-mode:horizontal-tb;direction:ltr;width:100%;border-collapse:collapse;table-layout:fixed;color:#eee8da;";
        table.style.setProperty("display", "table", "important");
        const colgroup = document.createElement("colgroup");
        for (const width of ["46%", "14%", "16%", "24%"]) {
            const col = document.createElement("col");
            col.style.width = width;
            colgroup.appendChild(col);
        }
        const thead = document.createElement("thead");
        thead.style.setProperty("display", "table-header-group", "important");
        const headRow = document.createElement("tr");
        for (const [index, text] of ["股票", "价格", "持仓", "操作"].entries()) {
            const th = document.createElement("th");
            th.textContent = text;
            th.style.cssText = "padding:8px 6px;border-bottom:1px solid #75613b;color:#d8c49a;font-size:13px;font-weight:700;text-align:center;background:#2a2e24;";
            th.style.setProperty("display", "table-cell", "important");
            if (index === 0) th.style.textAlign = "left";
            headRow.appendChild(th);
        }
        thead.appendChild(headRow);
        const tbody = document.createElement("tbody");
        tbody.style.setProperty("display", "table-row-group", "important");
        table.append(colgroup, thead, tbody);
        marketView.appendChild(table);
        const aiWrap = document.createElement("div");
        aiWrap.className = "haitu-stock-ai-wrap";
        aiWrap.style.cssText = "margin-top:14px;padding-top:12px;border-top:1px solid rgba(122,99,59,.5);";
        const aiHoldingsTitle = document.createElement("div");
        aiHoldingsTitle.textContent = "AI 持仓";
        aiHoldingsTitle.style.cssText = "margin-bottom:12px;color:#bfa66d;font-size:13px;font-weight:700;letter-spacing:1px;";
        const aiHoldingsTable = document.createElement("table");
        aiHoldingsTable.className = "haitu-stock-ai-holdings-table";
        aiHoldingsTable.style.cssText = "width:100%;border-collapse:collapse;table-layout:fixed;margin-bottom:16px;color:#eee8da;";
        aiHoldingsTable.style.setProperty("display", "table", "important");
        const aiHoldingsHead = document.createElement("thead");
        const aiHoldingsHeadRow = document.createElement("tr");
        for (const [text, align] of [["", "left"], ["持股", "left"], ["市值", "right"]]) {
            const th = document.createElement("th");
            th.textContent = text;
            th.style.cssText = "padding:6px 8px;border-bottom:1px solid rgba(122,99,59,.5);color:#d8c49a;font-size:12px;text-align:" + align + ";background:rgba(42,46,36,.85);";
            aiHoldingsHeadRow.appendChild(th);
        }
        aiHoldingsHead.appendChild(aiHoldingsHeadRow);
        const aiHoldingsBody = document.createElement("tbody");
        aiHoldingsTable.append(aiHoldingsHead, aiHoldingsBody);
        const aiTradesTitle = document.createElement("div");
        aiTradesTitle.textContent = "AI 最近交易";
        aiTradesTitle.style.cssText = "margin-bottom:8px;color:#bfa66d;font-size:13px;font-weight:700;letter-spacing:1px;";
        const aiTradesTable = document.createElement("table");
        aiTradesTable.className = "haitu-stock-ai-trades-table";
        aiTradesTable.style.cssText = "width:100%;border-collapse:collapse;table-layout:fixed;color:#eee8da;";
        aiTradesTable.style.setProperty("display", "table", "important");
        const aiTradesHead = document.createElement("thead");
        const aiTradesHeadRow = document.createElement("tr");
        for (const [text, align] of [["轮次", "center"], ["AI 账号", "left"], ["操作", "center"], ["股票", "left"], ["数量", "right"], ["成交价", "right"]]) {
            const th = document.createElement("th");
            th.textContent = text;
            th.style.cssText = "padding:6px 5px;border-bottom:1px solid rgba(122,99,59,.5);color:#d8c49a;font-size:11px;text-align:" + align + ";background:rgba(42,46,36,.85);";
            aiTradesHeadRow.appendChild(th);
        }
        aiTradesHead.appendChild(aiTradesHeadRow);
        const aiTradesBody = document.createElement("tbody");
        aiTradesTable.append(aiTradesHead, aiTradesBody);
        aiWrap.append(aiHoldingsTitle, aiHoldingsTable, aiTradesTitle, aiTradesTable);
        marketView.appendChild(aiWrap);

        const historyWrap = document.createElement("div");
        historyWrap.className = "haitu-stock-history-wrap";
        historyWrap.style.cssText = "display:block !important;background:#0f130e !important;width:100% !important;max-width:none !important;min-width:0 !important;flex:1 1 100% !important;align-self:stretch !important;box-sizing:border-box !important;margin-top:18px;padding-top:14px;border-top:1px solid rgba(185,154,90,.45);";
        const historyTitle = document.createElement("div");
        historyTitle.className = "haitu-stock-history-title";
        historyTitle.textContent = "股票涨跌历史";
        historyTitle.style.cssText = "margin-bottom:4px;color:#e6c77e;font-size:16px;font-weight:700;letter-spacing:1px;";
        const historySubtitle = document.createElement("div");
        historySubtitle.className = "haitu-stock-history-subtitle";
        historySubtitle.textContent = "每支股票独立记录本局全部涨跌：轮次、原因、旧价 → 新价。";
        historySubtitle.style.cssText = "margin-bottom:12px;color:#8d8576;font-size:11px;";
        const stockList = Object.entries(market.factions).concat(Object.entries(market.cards));
        const colors = ["#ff6b6b", "#4dabf7", "#51cf66", "#fcc419", "#cc5de8", "#ff922b", "#20c997", "#f06595", "#94d82d", "#22b8cf", "#845ef7", "#ffd43b", "#ff8787", "#38d9a9", "#5c7cfa", "#e599f7", "#a9e34b", "#66d9e8", "#ffa94d", "#d0bfff", "#bcaaa4"];
        const dashPatterns = ["", "8 4", "2 4", "12 4 2 4", "5 4", "10 4"];
        const chartData = stockList.map(([, stock], index) => ({
            stock,
            color: colors[index % colors.length],
            dash: dashPatterns[index % dashPatterns.length],
            records: Array.isArray(stock.history) ? stock.history.slice().sort((a, b) => (a.seq || 0) - (b.seq || 0)) : [],
        }));
        const changedData = chartData.filter(item => item.records.length);
        const chartShell = document.createElement("div");
        chartShell.className = "haitu-stock-chart-shell";
        chartShell.style.cssText = "width:100% !important;max-width:none !important;box-sizing:border-box !important;padding:14px;border:1px solid rgba(122,99,59,.5);border-radius:7px;background:#111610;";
        if (!changedData.length) {
            const empty = document.createElement("div");
            empty.className = "haitu-stock-chart-empty";
            empty.textContent = "本局还没有股票涨跌数据，发生涨跌后将在这里生成走势图。";
            empty.style.cssText = "padding:80px 20px;text-align:center;color:#8d8576;font-size:13px;";
            chartShell.appendChild(empty);
        } else {
            const allRecords = [];
            chartData.forEach(item => item.records.forEach(record => allRecords.push({ ...record, stock: item.stock, color: item.color })));
            const maxSeq = Math.max(1, ...allRecords.map(record => Math.max(1, Number(record.seq) || 1)));
            const allPrices = [];
            changedData.forEach(item => {
                const first = item.records[0];
                allPrices.push(Number(first.oldPrice) || 0);
                item.records.forEach(record => allPrices.push(Number(record.newPrice) || 0));
            });
            let minPrice = Math.max(0, Math.floor(Math.min(...allPrices) - 8));
            let maxPrice = Math.max(minPrice + 20, Math.ceil(Math.max(...allPrices) + 8));
            const width = 1000, height = Math.max(420, Math.min(760, 150 + changedData.length * 24)), padLeft = 230, padRight = 24, padTop = 24, padBottom = 48;
            const plotW = width - padLeft - padRight, plotH = height - padTop - padBottom;
            const xOf = seq => padLeft + (Math.max(0, Number(seq) || 0) / maxSeq) * plotW;
            const yOf = price => padTop + (1 - (Number(price) - minPrice) / Math.max(1, maxPrice - minPrice)) * plotH;
            const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("viewBox", "0 0 " + width + " " + height);
            svg.setAttribute("preserveAspectRatio", "none");
            svg.style.cssText = "display:block;width:100%;height:" + height + "px;overflow:visible;";
            const grid = document.createElementNS("http://www.w3.org/2000/svg", "g");
            for (let i = 0; i <= 4; i++) {
                const y = padTop + plotH * i / 4;
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", padLeft); line.setAttribute("x2", width - padRight);
                line.setAttribute("y1", y); line.setAttribute("y2", y);
                line.setAttribute("stroke", "rgba(185,154,90,.25)"); line.setAttribute("stroke-width", "1");
                grid.appendChild(line);
                const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
                label.setAttribute("x", padLeft - 10); label.setAttribute("y", y + 4); label.setAttribute("text-anchor", "end");
                label.setAttribute("fill", "#a99d87"); label.setAttribute("font-size", "11");
                label.textContent = "$" + Math.round(maxPrice - (maxPrice - minPrice) * i / 4);
                grid.appendChild(label);
            }
            const roundForSeq = seq => {
                let round = 0;
                for (const record of allRecords) if ((record.seq || 0) <= seq) round = Math.max(round, Number(record.round) || 0);
                return round;
            };
            for (let i = 0; i <= 5; i++) {
                const seq = Math.round(maxSeq * i / 5);
                const x = xOf(seq);
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", x); line.setAttribute("x2", x);
                line.setAttribute("y1", padTop); line.setAttribute("y2", height - padBottom);
                line.setAttribute("stroke", "rgba(185,154,90,.12)"); line.setAttribute("stroke-width", "1");
                grid.appendChild(line);
                const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
                label.setAttribute("x", x); label.setAttribute("y", height - padBottom + 20); label.setAttribute("text-anchor", "middle");
                label.setAttribute("fill", "#a99d87"); label.setAttribute("font-size", "11");
                label.textContent = "第" + roundForSeq(seq) + "轮";
                grid.appendChild(label);
            }
            svg.appendChild(grid);
            const lineLabels = [];
            const lineGroups = [];
            for (const item of changedData) {
                const first = item.records[0];
                const points = [{ seq: 0, price: Number(first.oldPrice) || Number(item.stock.price) || 0 }]
                    .concat(item.records.map(record => ({ seq: Math.max(1, Number(record.seq) || 1), price: Number(record.newPrice) || 0 })));
                const lineGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
                lineGroup.setAttribute("class", "haitu-stock-line-group");
                lineGroups.push(lineGroup);
                lineLabels.push({ item, y: yOf(points[0].price), group: lineGroup });
                const polyline = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
                polyline.setAttribute("fill", "none");
                polyline.setAttribute("stroke", item.color);
                polyline.setAttribute("stroke-width", "2");
                polyline.setAttribute("stroke-linejoin", "round");
                polyline.setAttribute("points", points.map(point => xOf(point.seq) + "," + yOf(point.price)).join(" "));
                if (item.dash) polyline.setAttribute("stroke-dasharray", item.dash);
                lineGroup.appendChild(polyline);
                for (const record of item.records) {
                    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                    circle.setAttribute("cx", xOf(Math.max(1, Number(record.seq) || 1)));
                    circle.setAttribute("cy", yOf(Number(record.newPrice) || 0));
                    circle.setAttribute("r", "3.2");
                    circle.setAttribute("fill", item.color);
                    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
                    title.textContent = "[" + item.stock.ticker + "] 第" + (record.round || 0) + "轮 " + record.oldPrice + " → " + record.newPrice + "（" + (record.reason || "市场波动") + "）";
                    circle.appendChild(title);
                    circle.style.cursor = "pointer";
                    circle.setAttribute("stroke", "transparent");
                    circle.setAttribute("stroke-width", "4");
                    circle.addEventListener("click", () => {
                        const pointDetail = chartShell.querySelector(".haitu-stock-point-detail");
                        if (pointDetail) {
                            pointDetail.textContent = "[" + item.stock.ticker + "] " + haituStockPlainText(item.stock.name) + " · 第" + (record.round || 0) + "轮：" + record.oldPrice + " → " + record.newPrice + "（" + (record.reason || "市场波动") + "，" + (record.percent > 0 ? "+" : "") + (record.percent || 0) + "%）";
                            pointDetail.style.borderLeftColor = item.color;
                            pointDetail.style.color = "#f0e4c8";
                        }
                        for (const node of svg.querySelectorAll("circle")) node.setAttribute("stroke", "transparent");
                        circle.setAttribute("stroke", "#ffffff");
                    });
                    lineGroup.appendChild(circle);
                }
                svg.appendChild(lineGroup);
            }
            lineLabels.sort((a, b) => a.y - b.y);
            let labelLast = -Infinity;
            for (const entry of lineLabels) {
                const labelGap = Math.min(24, Math.max(16, plotH / Math.max(1, lineLabels.length)));
                entry.labelY = Math.max(entry.y, labelLast + labelGap);
                labelLast = entry.labelY;
            }
            const labelBottom = height - padBottom - 2;
            if (lineLabels.length && labelLast > labelBottom) {
                const shift = labelLast - labelBottom;
                for (const entry of lineLabels) entry.labelY = Math.max(padTop + 10, entry.labelY - shift);
            }
            for (const entry of lineLabels) {
                const textLabel = document.createElementNS("http://www.w3.org/2000/svg", "text");
                textLabel.setAttribute("x", "36");
                textLabel.setAttribute("y", entry.labelY + 4);
                textLabel.setAttribute("fill", entry.item.color);
                textLabel.setAttribute("font-size", "11");
                textLabel.setAttribute("font-weight", "700");
                textLabel.setAttribute("paint-order", "stroke");
                textLabel.setAttribute("stroke", "#0f130e");
                textLabel.setAttribute("stroke-width", "3");
                textLabel.setAttribute("stroke-linejoin", "round");
                textLabel.setAttribute("class", "haitu-stock-line-label");
                const shortName = haituStockPlainText(entry.item.stock.name).split(" (")[0].split("（")[0];
                textLabel.textContent = "[" + entry.item.stock.ticker + "] " + (shortName.length > 10 ? shortName.slice(0, 10) + "…" : shortName);
                const fullTitle = document.createElementNS("http://www.w3.org/2000/svg", "title");
                fullTitle.textContent = "[" + entry.item.stock.ticker + "] " + haituStockPlainText(entry.item.stock.name);
                textLabel.appendChild(fullTitle);
                svg.appendChild(textLabel);
                const sample = document.createElementNS("http://www.w3.org/2000/svg", "line");
                sample.setAttribute("x1", "6"); sample.setAttribute("x2", "30");
                sample.setAttribute("y1", String(entry.labelY)); sample.setAttribute("y2", String(entry.labelY));
                sample.setAttribute("stroke", entry.item.color); sample.setAttribute("stroke-width", "3");
                if (entry.item.dash) sample.setAttribute("stroke-dasharray", entry.item.dash);
                textLabel.addEventListener("mouseenter", () => {
                    for (const group of lineGroups) group.setAttribute("opacity", group === entry.group ? "1" : "0.16");
                });
                textLabel.addEventListener("mouseleave", () => {
                    for (const group of lineGroups) group.setAttribute("opacity", "1");
                });
                svg.appendChild(sample);
                const leader = document.createElementNS("http://www.w3.org/2000/svg", "line");
                leader.setAttribute("x1", String(padLeft - 30)); leader.setAttribute("x2", String(padLeft));
                leader.setAttribute("y1", entry.labelY); leader.setAttribute("y2", entry.y);
                leader.setAttribute("stroke", entry.item.color); leader.setAttribute("stroke-width", "2"); leader.setAttribute("opacity", "0.65");
                if (entry.item.dash) leader.setAttribute("stroke-dasharray", entry.item.dash);
                svg.insertBefore(leader, svg.firstChild);
            }
            chartShell.appendChild(svg);
            const pointDetail = document.createElement("div");
            pointDetail.className = "haitu-stock-point-detail";
            pointDetail.textContent = "点击折线上的任意节点，查看该次涨跌的原因、轮次和价格变化。";
            pointDetail.style.cssText = "margin-top:10px;padding:10px 12px;border:1px solid rgba(122,99,59,.4);border-left:4px solid #bfa66d;border-radius:4px;background:rgba(20,24,18,.8);color:#c9bea6;font-size:12px;line-height:1.7;min-height:42px;box-sizing:border-box;";
            chartShell.appendChild(pointDetail);
        }
        const recentTitle = document.createElement("div");
        recentTitle.textContent = "最近涨跌明细";
        recentTitle.style.cssText = "margin-top:16px;margin-bottom:8px;color:#e6c77e;font-size:13px;font-weight:700;letter-spacing:1px;";
        const recentTable = document.createElement("table");
        recentTable.className = "haitu-stock-history-table";
        recentTable.style.cssText = "width:100%;border-collapse:collapse;table-layout:fixed;color:#c9bea6;font-size:11px;";
        const recentHead = document.createElement("thead");
        const recentHeadRow = document.createElement("tr");
        [["轮次", "70px"], ["股票", "24%"], ["涨跌", "150px"], ["原因", "auto"], ["幅度", "60px"]].forEach(([text, width]) => {
            const th = document.createElement("th");
            th.textContent = text;
            th.style.cssText = "padding:6px 8px;border-bottom:1px solid rgba(122,99,59,.45);text-align:left;color:#d8c49a;font-weight:700;" + (width !== "auto" ? "width:" + width + ";" : "");
            recentHeadRow.appendChild(th);
        });
        recentHead.appendChild(recentHeadRow);
        recentTable.appendChild(recentHead);
        const recentBody = document.createElement("tbody");
        const allRecent = [];
        chartData.forEach(item => item.records.forEach(record => allRecent.push({ ...record, stock: item.stock, color: item.color })));
        allRecent.sort((a, b) => (b.seq || 0) - (a.seq || 0));
        if (!allRecent.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5; cell.textContent = "暂无涨跌记录"; cell.style.cssText = "padding:10px;color:#8d8576;text-align:center;";
            row.appendChild(cell); recentBody.appendChild(row);
        } else {
            for (const record of allRecent.slice(0, 24)) {
                const row = document.createElement("tr");
                const values = [
                    ["第" + (record.round || 0) + "轮", "#8d8576"],
                    ["[" + record.stock.ticker + "] " + haituStockPlainText(record.stock.name), "#f0e4c8"],
                    [record.oldPrice + " → " + record.newPrice, record.newPrice > record.oldPrice ? "#9ecfa8" : "#e28d82"],
                    [record.reason || "市场波动", "#b9b09d"],
                    [(record.percent > 0 ? "+" : "") + (record.percent || 0) + "%", record.newPrice > record.oldPrice ? "#9ecfa8" : "#e28d82"],
                ];
                values.forEach(([text, color], index) => {
                    const cell = document.createElement("td");
                    cell.textContent = text;
                    cell.style.cssText = "padding:5px 8px;border-bottom:1px solid rgba(122,99,59,.22);color:" + color + ";word-break:break-word;vertical-align:top;";
                    row.appendChild(cell);
                });
                recentBody.appendChild(row);
            }
        }
        recentTable.appendChild(recentBody);
        historyWrap.append(historyTitle, historySubtitle, chartShell, recentTitle, recentTable);

        historyView.appendChild(historyWrap);
        scroll.append(marketView, historyView);

        const footerTip = document.createElement("div");
        footerTip.className = "haitu-stock-footer-tip";
        footerTip.textContent = trading ? "买入收取 1% 手续费（向上取整），卖出扣除 1% 手续费（向下取整）" : "当前为盘后查看，交易时段请等待每轮开盘";
        footerTip.style.cssText = "position:absolute;left:20px;bottom:22px;color:#948a77;font-size:11px;";
        const closeButton = document.createElement("button");
        closeButton.type = "button";
        closeButton.className = "haitu-stock-close";
        closeButton.textContent = trading ? "完成交易，收盘！" : "关闭查看";
        closeButton.style.cssText = "position:absolute;right:20px;bottom:10px;padding:9px 24px;border:1px solid #d7bd76;border-radius:6px;background:linear-gradient(#d8b760,#a98435);color:#1a160d;font:inherit;font-size:14px;font-weight:700;cursor:pointer;";
        const viewTabs = document.createElement("div");
        viewTabs.className = "haitu-stock-view-tabs";
        viewTabs.style.cssText = "position:absolute;left:20px;top:62px;display:flex;gap:8px;z-index:3;";
        const marketTab = document.createElement("button");
        marketTab.type = "button";
        marketTab.className = "haitu-stock-view-tab";
        marketTab.textContent = "股票行情";
        const historyTab = document.createElement("button");
        historyTab.type = "button";
        historyTab.className = "haitu-stock-view-tab";
        historyTab.textContent = "涨跌历史";
        const setStockView = showHistory => {
            marketView.style.display = showHistory ? "none" : "block";
            historyView.style.display = showHistory ? "block" : "none";
            marketView.classList.toggle("haitu-stock-view-hidden", showHistory);
            historyView.classList.toggle("haitu-stock-view-hidden", !showHistory);
            marketTab.style.cssText = "padding:4px 12px;border:1px solid " + (showHistory ? "rgba(122,99,59,.5)" : "#d7bd76") + ";border-radius:4px;background:" + (showHistory ? "rgba(20,24,18,.65)" : "rgba(87,67,35,.95)") + ";color:" + (showHistory ? "#a99d87" : "#ffe6a0") + ";font:inherit;font-size:12px;cursor:pointer;";
            historyTab.style.cssText = "padding:4px 12px;border:1px solid " + (showHistory ? "#d7bd76" : "rgba(122,99,59,.5)") + ";border-radius:4px;background:" + (showHistory ? "rgba(87,67,35,.95)" : "rgba(20,24,18,.65)") + ";color:" + (showHistory ? "#ffe6a0" : "#a99d87") + ";font:inherit;font-size:12px;cursor:pointer;";
            scroll.scrollTop = 0;
        };
        marketTab.addEventListener("click", () => setStockView(false));
        historyTab.addEventListener("click", () => setStockView(true));
        viewTabs.append(marketTab, historyTab);
        setStockView(false);

        panel.append(title, subtitle, wallet, viewTabs, scroll, footerTip, closeButton);
        overlay.appendChild(panel);
        document.body.appendChild(overlay);
        let settled = false;
        const finish = () => {
            if (settled) return;
            settled = true;
            document.removeEventListener("keydown", onKeydown, true);
            overlay.remove();
            if (ownsPause && typeof game.resume2 === "function") game.resume2();
            if (game.stockMarket) game.stockMarket.trading = false;

            resolve();
        };
        const onKeydown = event => {
            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                finish();
            }
        };
        const makeCell = (text, style) => {
            const cell = document.createElement("td");
            cell.textContent = text;
            cell.style.cssText = "padding:8px 6px;border-bottom:1px solid rgba(122,99,59,.4);font-size:12px;vertical-align:middle;box-sizing:border-box;" + (style || "");
            cell.style.setProperty("display", "table-cell", "important");
            return cell;
        };
        const makeSectionRow = label => {
            const row = document.createElement("tr");
            row.style.setProperty("display", "table-row", "important");
            const cell = document.createElement("td");
            cell.colSpan = 4;
            cell.textContent = label;
            cell.style.cssText = "padding:10px 6px 6px;color:#bfa66d;font-size:12px;letter-spacing:2px;text-align:left;border-bottom:1px solid rgba(122,99,59,.35);";
            cell.style.setProperty("display", "table-cell", "important");
            row.appendChild(cell);
            return row;
        };
        const makeStockRow = (id, stock) => {
            const holdings = (market.holdings[haituStockPid(player)] || {})[id] || 0;
            const totalShares = Math.max(1, Math.floor(Number(stock.totalShares) || 1000));
            const remaining = Math.max(0, totalShares - market.totalHeld(id));
            const row = document.createElement("tr");
            row.className = "haitu-stock-table-row";
            row.style.cssText = "background:rgba(40,43,34,.55);";
            row.style.setProperty("display", "table-row", "important");
            const nameCell = document.createElement("td");
            nameCell.style.cssText = "padding:8px 6px;border-bottom:1px solid rgba(122,99,59,.4);text-align:left;vertical-align:middle;";
            nameCell.style.setProperty("display", "table-cell", "important");
            const ticker = document.createElement("span");
            ticker.className = "haitu-stock-ticker";
            ticker.textContent = stock.ticker;
            ticker.style.cssText = "display:inline-block;margin-right:6px;padding:0 6px;border:1px solid rgba(126,200,227,.55);border-radius:4px;color:#7ec8e3;font-family:Consolas,monospace;font-size:11px;font-weight:700;";
            const name = document.createElement("span");
            name.className = "haitu-stock-name";
            name.textContent = haituStockPlainText(stock.name);
            name.style.cssText = "color:#efe4cc;font-size:13px;font-weight:700;";
            const desc = document.createElement("div");
            desc.className = "haitu-stock-desc";
            desc.textContent = haituStockPlainText(stock.desc);
            desc.style.cssText = "margin-top:3px;color:#988d79;font-size:10px;line-height:1.4;";
            nameCell.append(ticker, name, desc);
            const priceCell = makeCell("$" + stock.price, "color:#f4d98a;font-size:16px;font-weight:700;text-align:center;");
            const heldCell = makeCell("持仓 " + holdings + " 股\n余 " + remaining + "/" + totalShares, "color:#a9b7a0;text-align:center;white-space:pre-line;line-height:1.35;");
            const actionCell = document.createElement("td");
            actionCell.style.cssText = "padding:6px 4px;border-bottom:1px solid rgba(122,99,59,.4);text-align:center;vertical-align:middle;white-space:nowrap;";
            actionCell.style.setProperty("display", "table-cell", "important");
            if (trading) {
                const quantity = document.createElement("input");
                quantity.type = "number";
                quantity.min = "1";
                quantity.step = "1";
                quantity.className = "haitu-stock-quantity-input";
                quantity.title = "交易数量";
                quantity.value = String(Math.max(1, Math.floor(Number(market.tradeQuantities[id]) || 10)));
                quantity.style.cssText = "width:42px;height:24px;margin-right:3px;padding:1px 3px;border:1px solid rgba(185,154,90,.55);border-radius:3px;background:#0e120f;color:#eee8da;font:inherit;font-size:11px;text-align:center;box-sizing:border-box;";
                quantity.addEventListener("change", () => {
                    const value = Math.max(1, Math.floor(Number(quantity.value) || 1));
                    quantity.value = String(value);
                    market.tradeQuantities[id] = value;
                });
                const buy = document.createElement("button");
                buy.type = "button";
                buy.className = "haitu-stock-btn haitu-stock-buy";
                buy.textContent = remaining > 0 ? "买入" : "已售罄";
                buy.disabled = remaining <= 0;
                buy.style.cssText = "margin:1px;padding:5px 5px;border:1px solid #4ba8e8;border-radius:4px;background:#1c5f92;color:#fff;font:inherit;font-size:11px;cursor:pointer;";
                buy.addEventListener("click", () => {
                    const value = Math.max(1, Math.floor(Number(quantity.value) || 1));
                    market.tradeQuantities[id] = value;
                    if (market.buy(player, id, value)) render();
                });
                const sell = document.createElement("button");
                sell.type = "button";
                sell.className = "haitu-stock-btn haitu-stock-sell";
                sell.textContent = holdings > 0 ? "卖出" : "无持仓";
                sell.disabled = holdings <= 0;
                sell.style.cssText = "margin:1px;padding:5px 5px;border:1px solid #e06a5c;border-radius:4px;background:#8f2f28;color:#fff;font:inherit;font-size:11px;cursor:pointer;";
                sell.addEventListener("click", () => {
                    const value = Math.max(1, Math.floor(Number(quantity.value) || 1));
                    market.tradeQuantities[id] = value;
                    if (market.sell(player, id, value)) render();
                });
                actionCell.append(quantity, buy, sell);
            } else {
                const note = document.createElement("span");
                note.className = "haitu-stock-view-note";
                note.textContent = "非交易时段";
                note.style.cssText = "color:#8d8576;font-size:11px;";
                actionCell.appendChild(note);
            }
            row.append(nameCell, priceCell, heldCell, actionCell);
            return row;
        };

        const renderAI = () => {
            const localPid = haituStockPid(player);
            const seen = new Set();
            const ais = [];
            for (const current of (game.players || []).concat(game.dead || [])) {
                if (!current || current === game.me) continue;
                const pid = haituStockPid(current);
                if (seen.has(pid)) continue;
                seen.add(pid);
                const holdings = market.holdings[pid] || {};
                const positions = Object.keys(holdings).filter(id => Number(holdings[id]) > 0).map(id => {
                    const stock = haituStockFind(market, id);
                    return stock ? { stock, shares: Number(holdings[id]) } : null;
                }).filter(Boolean);
                if (!positions.length) continue;
                let name = "";
                try {
                    if (typeof get.translation === "function") name = haituStockPlainText(get.translation(current.name || current.name1 || ""));
                } catch (error) {
                    // ignore
                }
                if (!name) name = haituStockPlainText(current.name || current.name1 || "AI") || "AI";
                const totalValue = positions.reduce((total, position) => total + Math.floor(position.stock.price * position.shares), 0);
                ais.push({ name, positions, totalValue });
            }
            aiHoldingsBody.innerHTML = "";
            if (!ais.length) {
                const row = document.createElement("tr");
                const cell = document.createElement("td");
                cell.colSpan = 3;
                cell.textContent = "AI 暂未持仓";
                cell.style.cssText = "padding:10px 8px;color:#8d8576;font-size:12px;text-align:center;";
                row.appendChild(cell);
                aiHoldingsBody.appendChild(row);
            } else {
                for (const ai of ais) {
                    const row = document.createElement("tr");
                    row.style.cssText = "border-bottom:1px solid rgba(122,99,59,.28);";
                    const nameCell = document.createElement("td");
                    nameCell.textContent = ai.name;
                    nameCell.style.cssText = "padding:7px 8px;color:#f0e4c8;font-size:12px;font-weight:700;vertical-align:top;";
                    const positionCell = document.createElement("td");
                    positionCell.textContent = ai.positions.map(position => position.stock.ticker + " ×" + position.shares + "（$" + Math.floor(position.stock.price * position.shares) + "）").join("，");
                    positionCell.style.cssText = "padding:7px 8px;color:#a9b7a0;font-size:12px;line-height:1.5;vertical-align:top;word-break:break-word;";
                    const valueCell = document.createElement("td");
                    valueCell.textContent = "$" + ai.totalValue;
                    valueCell.style.cssText = "padding:7px 8px;color:#f4d98a;font-size:12px;font-weight:700;text-align:right;vertical-align:top;";
                    row.append(nameCell, positionCell, valueCell);
                    aiHoldingsBody.appendChild(row);
                }
            }
            const trades = (Array.isArray(market.tradeHistory) ? market.tradeHistory : [])
                .filter(trade => trade.playerId !== localPid)
                .slice(-20)
                .reverse();
            aiTradesBody.innerHTML = "";
            if (!trades.length) {
                const row = document.createElement("tr");
                const cell = document.createElement("td");
                cell.colSpan = 6;
                cell.textContent = "暂无 AI 交易记录";
                cell.style.cssText = "padding:10px 8px;color:#8d8576;font-size:12px;text-align:center;";
                row.appendChild(cell);
                aiTradesBody.appendChild(row);
            } else {
                for (const trade of trades) {
                    const row = document.createElement("tr");
                    row.className = "haitu-stock-ai-trade";
                    row.style.cssText = "border-bottom:1px solid rgba(122,99,59,.22);";
                    const action = trade.action === "sell" ? "卖出" : "买入";
                    const values = [
                        ["第" + trade.round + "轮", "center", "#c9bea6"],
                        [trade.playerName, "left", "#f0e4c8"],
                        [action, "center", trade.action === "sell" ? "#d98b7d" : "#9ecfa8"],
                        [trade.ticker, "left", "#7ec8e3"],
                        [String(trade.shares), "right", "#c9bea6"],
                        ["$" + trade.price, "right", "#f4d98a"],
                    ];
                    for (const [text, align, color] of values) {
                        const cell = document.createElement("td");
                        cell.textContent = text;
                        cell.style.cssText = "padding:6px 5px;color:" + color + ";font-size:12px;text-align:" + align + ";vertical-align:middle;overflow:hidden;text-overflow:ellipsis;";
                        row.appendChild(cell);
                    }
                    aiTradesBody.appendChild(row);
                }
            }
        };

        const render = () => {
            const scrollTop = scroll.scrollTop;
            wallet.textContent = "💰 可用余额  $" + haituStockWallet(player);
            tbody.innerHTML = "";
            tbody.appendChild(makeSectionRow("势力股 · 动态上市"));
            for (const id of Object.keys(market.factions)) {
                tbody.appendChild(makeStockRow(id, market.factions[id]));
            }
            tbody.appendChild(makeSectionRow("概念股 · 卡牌联动"));
            for (const id of Object.keys(market.cards)) {
                tbody.appendChild(makeStockRow(id, market.cards[id]));
            }
            renderAI();
            scroll.scrollTop = scrollTop;
            if (!trading) {
                tbody.querySelectorAll(".haitu-stock-buy, .haitu-stock-sell").forEach(button => button.remove());
            }
        };
        closeButton.addEventListener("click", finish);
        document.addEventListener("keydown", onKeydown, true);
        render();
    });

    const haituStockBeginRound = async () => {
        const market = game.stockMarket;
        if (!market) return;
        const round = Number(game.roundNumber) || 0;
        // 第 0 轮尚未正式开盘：不触发黑天鹅，也不打开交易终端。
        if (round < 1) return;
        if (market.lastRoundHandled === round) {
            if (market.lastRoundOpened !== round && game.me && game.me.isAlive()) {
                market.lastRoundOpened = round;
                await showStockMarketUI({ trading: true });
            }
            return;
        }
        market.lastRoundHandled = round;

        haituStockFactionRoundEnd();
        await haituStockBlackSwan();
        haituStockSettle();
        for (const current of game.players || []) {
            if (current !== game.me && current.isAlive()) {
                try {
                    await aiTradeStocks(current);
                } catch (error) {
                    console.warn("美元杀：AI 股票交易失败", error);
                }
            }
        }
        if (game.me && game.me.isAlive()) {
            market.lastRoundOpened = round;
            await showStockMarketUI({ trading: true });
        }
    };

    lib.haituStockBeginRound = haituStockBeginRound;
    game.haituStockBeginRound = haituStockBeginRound;

    const haituStockWatcher = async (trigger, player) => {
        const market = game.stockMarket;
        if (!market) return;
        const name = trigger.name;
        if (name === "useCard" && trigger.card) {
            market._stockReason = "使用" + (typeof get.translation === "function" ? get.translation(trigger.card.name) : trigger.card.name);
            const cardName = trigger.card.name;
            if (cardName === "tao") {
                haituStockApplyDelta(market.cards.tao, 10);
                haituStockApplyDelta(market.cards.wanjian, -20);
                haituStockApplyDelta(market.cards.juedou, -4);

            } else if (cardName === "taoyuan") {
                haituStockApplyDelta(market.cards.wanjian, -15);

            } else if (cardName === "wanjian") {
                haituStockApplyDelta(market.cards.wanjian, 20);

            } else if (cardName === "nanman") {
                haituStockApplyDelta(market.cards.nanman, 20);
                haituStockApplyRate(market.cards.animal, 0.65);

            } else if (cardName === "sha") {
                haituStockApplyDelta(market.cards.wanjian, 3);
                haituStockApplyDelta(market.cards.sha, 2);
                haituStockApplyDelta(market.cards.trick, -2);
            } else if (cardName === "shan") {
                haituStockApplyDelta(market.cards.shan, 2);
                haituStockApplyDelta(market.cards.nanman, -5);
                haituStockApplyDelta(market.cards.sha, -4);
                haituStockApplyDelta(market.cards.huogong, -3);
            } else if (cardName === "jiu") {
                haituStockApplyDelta(market.cards.jiu, 5);
            } else if (cardName === "wuxie") {
                haituStockApplyDelta(market.cards.wuxie, 10);
                haituStockApplyDelta(market.cards.tiesuo, -8);
            } else if (cardName === "tiesuo") {
                haituStockApplyDelta(market.cards.tiesuo, 10);
            } else if (cardName === "huogong") {
                haituStockApplyDelta(market.cards.huogong, 15);
            } else if (cardName === "juedou") {
                haituStockApplyDelta(market.cards.juedou, 12);
            }
            if (typeof get.type === "function" && get.type(trigger.card) === "trick") {
                haituStockApplyDelta(market.cards.trick, 2);
                if (cardName !== "wuxie") haituStockApplyDelta(market.cards.wuxie, -1);
            }
        } else if ((name === "equip" || name === "equipAfter") && (trigger.card || (trigger.cards && trigger.cards.length) || (trigger.vcards && trigger.vcards.length))) {
            const equipCard = trigger.card || (trigger.cards && trigger.cards[0]) || (trigger.vcards && trigger.vcards[0]);
            market._stockReason = "装备" + (typeof get.translation === "function" ? get.translation(equipCard.name) : equipCard.name);
            let subtype = "";
            try {
                subtype = (typeof get.subtype === "function" ? get.subtype(equipCard) : "") || equipCard.subtype || "";
            } catch (error) {
                subtype = equipCard.subtype || "";
            }
            haituStockApplyDelta(market.cards.equip, 3);
            if (subtype === "equip1") {
                haituStockApplyDelta(market.cards.wanjian, 12);
            } else if (subtype === "equip3" || subtype === "equip4" || subtype === "equip6") {
                haituStockApplyDelta(market.cards.goka, 5);
                haituStockApplyRate(market.cards.animal, 0.85);

            }
        } else if (name === "damageEnd") {
            market._stockReason = "伤害结算";
            const victim = trigger.player;
            if (victim && victim.group && market.factions[victim.group]) {
                haituStockApplyDelta(market.factions[victim.group], -2);

            }
            if (trigger.card) {
                const cardName = trigger.card.name;
                if (cardName === "wanjian") haituStockApplyDelta(market.cards.wanjian, 8);
                else if (cardName === "nanman") haituStockApplyDelta(market.cards.nanman, 8);
                if (cardName === "sha") haituStockApplyDelta(market.cards.shan, -5);
            }
        } else if (name === "dieAfter") {
            market._stockReason = "角色阵亡";
            const deadGroup = trigger.player && trigger.player.group;
            if (deadGroup && market.factions[deadGroup]) {
                if (!market.roundDeaths) market.roundDeaths = {};
                market.roundDeaths[deadGroup] = Math.max(0, Math.floor(Number(market.roundDeaths[deadGroup]) || 0)) + 1;
            }
            haituStockApplyDelta(market.cards.tao, -25);
            haituStockApplyDelta(market.cards.jiu, -15);
            haituStockApplyDelta(market.cards.equip, -15);

        } else if (name === "roundStart") {
            market._stockReason = "盘前结算";
            await haituStockBeginRound();
        } else if (name === "phaseBefore") {
            market._stockReason = "盘前结算";
            await haituStockBeginRound();
        }
    };
    game.haituInitStockMarket = initStockMarket;
    game.haituShowStockMarketUI = showStockMarketUI;
    lib.haituInitStockMarket = initStockMarket;
    lib.haituAiTradeStocks = aiTradeStocks;
    lib.haituShowStockMarketUI = showStockMarketUI;
    lib.haituStockWatcher = haituStockWatcher;
    const installGokaQilinHook = () => {
        if (lib.haituGokaQilinPatched) return;
        const qilin = lib.skill && lib.skill.qilin_skill;
        if (!qilin || typeof qilin.content !== "function") return;
        lib.haituGokaQilinPatched = true;
        const originalContent = qilin.content;
        qilin.content = async function (...args) {
            const target = args[1] && args[1].player;
            const mountFilter = { subtype: ["equip3", "equip4", "equip6"] };
            const before = target && typeof target.countCards === "function" ? target.countCards("e", mountFilter) : 0;
            let applied = false;
            const applyGokaDown = () => {
                if (applied || !game.stockMarket || !game.stockMarket.cards || !game.stockMarket.cards.goka) return;
                const after = target && typeof target.countCards === "function" ? target.countCards("e", mountFilter) : 0;
                if (after < before) {
                    applied = true;
                    haituStockApplyDelta(game.stockMarket.cards.goka, -20, "麒麟弓发动");

                }
            };
            const result = await originalContent.apply(this, args);
            applyGokaDown();
            setTimeout(applyGokaDown, 180);
            return result;
        };
    };

    const forceRegisterStockWatcher = () => {
        const skill = "haitu_stock_watcher";
        if (!lib.skill || !lib.skill[skill]) return false;
        let added = false;
        try {
            if (typeof game.addGlobalSkill === "function") added = Boolean(game.addGlobalSkill(skill));
        } catch (error) {
            console.warn("美元杀：game.addGlobalSkill 注册股票监听器失败", error);
        }
        try {
            if (lib.skill.global && typeof lib.skill.global.add === "function") lib.skill.global.add(skill);
            if (!lib.hook.globalskill) lib.hook.globalskill = {};
            for (const evt of ["useCard", "damageEnd", "equip", "equipAfter", "dieAfter", "roundStart"]) {
                const key = "global_" + evt;
                if (!lib.hook.globalskill[key]) lib.hook.globalskill[key] = [];
                if (!lib.hook.globalskill[key].includes(skill)) lib.hook.globalskill[key].push(skill);
                if (lib.hookmap) lib.hookmap[evt] = true;
            }
            const phaseKey = "player_phaseBefore";
            if (!lib.hook.globalskill[phaseKey]) lib.hook.globalskill[phaseKey] = [];
            if (!lib.hook.globalskill[phaseKey].includes(skill)) lib.hook.globalskill[phaseKey].push(skill);
            if (lib.hookmap) lib.hookmap.phaseBefore = true;
            added = true;
        } catch (error) {
            console.warn("美元杀：手动注册股票监听器失败", error);
        }
        return added;
    };
    lib.haituForceRegisterStockWatcher = forceRegisterStockWatcher;
    lib.haituStockFactionSettle = haituStockFactionRoundEnd;
    lib.haituStockSettle = haituStockSettle;
    lib.haituStockBlackSwanEffect = haituStockBlackSwanEffect;
    lib.haituStockBlackSwan = haituStockBlackSwan;
    lib.haituStockSevereStockReasons = haituStockSevereStockReasons;
    lib.haituStockSevereFactionReasons = haituStockSevereFactionReasons;
    lib.haituStockTuning = HAITU_STOCK_TUNING;
    game.haituForceRegisterStockWatcher = forceRegisterStockWatcher;

    const installHaituStockSystem = () => {
        if (lib.haituStockInstalled) return;
        lib.haituStockInstalled = true;
        installGokaQilinHook();
        lib.haituInstallGokaQilinHook = installGokaQilinHook;
        lib.skill.haitu_stock_watcher = {
            trigger: { global: ["useCard", "damageEnd", "equip", "equipAfter", "dieAfter", "roundStart"], player: ["phaseBefore"] },
            forced: true,
            silent: true,
            charlotte: true,
            ruleSkill: true,
            filter(event, player) {
                return Boolean(game.stockMarket);
            },
            async content(event, trigger, player) {
                const market = game.stockMarket;
                if (!market || !trigger) return;
                if (market._stockLastTrigger === trigger) return;
                market._stockLastTrigger = trigger;
                if (!market._stockEventSeen) {
                    market._stockEventSeen = true;

                }
                try {
                    await lib.haituStockWatcher(trigger, player);
                } catch (error) {
                    console.warn("美元杀：股票事件处理失败", error);
                }
            },
        };
        try {
            forceRegisterStockWatcher();
        } catch (error) {
            console.warn("美元杀：股票监听器预注册失败", error);
        }
    };

    const haituSceneValue = () => {
        const raw = lib.config.extension_美元杀_scene;
        if (raw === "本源星河") return 3;
        if (raw === "华尔街风云") return 4;
        if (raw === "剧院") return 5;
        if (raw === "赏金猎人") return 2;
        if (raw === "随机") return 1;
        return Number(raw) || 0;
    };

    const installHaituSceneSystem = () => {
        game.haituInitYuanqiPlayer = lib.haituInitYuanqiPlayer = initHaituYuanqiPlayer;
        lib.translate.haitu_theater = "剧院";
        lib.translate.haitu_theater_info = "场景技，锁定技，每轮开始时，所有角色：若未因此选择武将，需要从五张武将牌中挑选一张备用武将牌。否则用当前武将交换之。木乃伊禁止上台!!! 剧院变化的武将可获得幻岩粉。";
        lib.skill.haitu_theater = {
            trigger: { global: ["roundStart"] },
            filter(event, player) { return game.scene === "剧院"; },
            firstDo: true, locked: true, fixed: true, charlotte: true, supercharlotte: true,
            direct: true, preHidden: true,
            content() {
                "step 0"
                if (player.storage.haitu_real_name && player.storage.haitu_unreal_name &&
                    player.name1 != "haitu_mummy" && player.name2 != "haitu_mummy" &&
                    player.name1 != "haitu_fmummy" && player.name2 != "haitu_fmummy") {
                    if (player.name1 == player.storage.haitu_real_name) {
                        const beforeMaxHp = player.maxHp;
                        const beforeHp = player.hp;
                        player.reinit(player.name1, player.storage.haitu_unreal_name, false);
                        if (Number.isFinite(beforeMaxHp) && player.maxHp < beforeMaxHp) {
                            player.maxHp = beforeMaxHp;
                            if (Number.isFinite(beforeHp)) player.hp = Math.min(beforeHp, player.maxHp);
                        }
                        player.storage.haitu_theater_changed = true;
                        player.storage.haitu_theater_is_unreal = true;
                        if (player.hasSkill("haitu_dy_benglie")) player.markSkill("haitu_dy_benglie");
                        player.update();
                    } else if (player.name1 == player.storage.haitu_unreal_name) {
                        const beforeMaxHp = player.maxHp;
                        const beforeHp = player.hp;
                        player.reinit(player.name1, player.storage.haitu_real_name, false);
                        if (Number.isFinite(beforeMaxHp) && player.maxHp < beforeMaxHp) {
                            player.maxHp = beforeMaxHp;
                            if (Number.isFinite(beforeHp)) player.hp = Math.min(beforeHp, player.maxHp);
                        }
                        player.storage.haitu_theater_changed = true;
                        player.storage.haitu_theater_is_unreal = false;
                        if (player.hasSkill("haitu_dy_benglie")) player.markSkill("haitu_dy_benglie");
                        player.update();
                    }
                    event.finish();
                } else {
                    if (!player.storage.haitu_real_name) player.storage.haitu_real_name = player.name1;
                    if (!player.storage.haitu_unreal_name) {
                        var list = [];
                        if (_status.characterlist) {
                            for (var i = 0; i < _status.characterlist.length; i++) list.push(_status.characterlist[i]);
                        } else if (_status.connectMode) {
                            list = get.charactersOL(function () { return true; });
                        } else {
                            list = get.gainableCharacters(function () { return true; });
                        }
                        var players = game.players.concat(game.dead);
                        for (var i = 0; i < players.length; i++) {
                            if (players[i].storage.haitu_real_name) list.remove(players[i].storage.haitu_real_name);
                            if (players[i].storage.haitu_unreal_name) list.remove(players[i].storage.haitu_unreal_name);
                            list.remove(players[i].name);
                            list.remove(players[i].name1);
                            list.remove(players[i].name2);
                        }
                        player.chooseButton(true)
                            .set("ai", function (button) { return get.rank(button.link, true) - lib.character[button.link][2]; })
                            .set("createDialog", ["选择一名角色作为备用武将", [list.randomGets(5), "character"]]);
                    } else event.finish();
                }
                "step 1"
                player.storage.haitu_unreal_name = result.links[0];
            },
        };
        lib.skill.haitu_theater_reward = {
            trigger: { global: ["phaseBegin", "logSkill", "dieAfter"] },
            forced: true, silent: true, charlotte: true, supercharlotte: true,
            filter(event, player) {
                if (player !== game.me || game.scene !== "剧院" || !game.me) return false;
                if (event && event.__haituTheaterRewardHandled) return false;
                const storage = game.me.storage || {};
                const realName = storage.haitu_real_name;
                const unrealName = storage.haitu_unreal_name;
                const currentName = game.me.name1 || game.me.name;
                if (!realName || !unrealName) return false;
                if (storage.haitu_theater_is_unreal !== true) return false;
                const triggerName = String(event.name || event.triggername || "");
                if (triggerName.includes("logSkill")) {
                    if (event.player !== game.me || !event.skill) return false;
                    const skillId = String(event.skill);
                    if (skillId.indexOf("haitu_theater") === 0) return false;
                    let skillInfo = null;
                    try {
                        skillInfo = (lib.skill && lib.skill[skillId]) || (typeof get.info === "function" ? get.info(skillId) : null);
                    } catch (error) { }
                    if (!skillInfo || skillInfo.silent === true || skillInfo.equipSkill === true) return false;
                    const rawInfo = lib.translate && lib.translate[skillId + "_info"];
                    let description = "";
                    try {
                        description = typeof get.plainText === "function" ? get.plainText(rawInfo || "") : String(rawInfo || "").replace(/<[^>]+>/g, "");
                    } catch (error) {
                        description = String(rawInfo || "").replace(/<[^>]+>/g, "");
                    }
                    return !!String(description || "").replace(/\s+/g, "");
                }
                if (triggerName.includes("die")) return event.source === game.me && event.player !== game.me;
                return (triggerName.includes("phaseBegin") || triggerName === "phase") && event.player === game.me;
            },
            content() {
                if (trigger) {
                    if (trigger.__haituTheaterRewardHandled) return;
                    trigger.__haituTheaterRewardHandled = true;
                }
                const triggerName = String((event && (event.triggername || event.name)) || (trigger && (trigger.triggername || trigger.name)) || "");
                const change = game.haituChangeHuanyanfen || lib.haituChangeHuanyanfen;
                if (typeof change !== "function") return;
                if (triggerName.includes("logSkill")) change(1, "剧院·使用技能", true);
                else if (triggerName.includes("die")) change(15, "剧院·击杀角色", true);
                else if (triggerName.includes("phaseBegin") || triggerName === "phase") change(5, "剧院·进入回合", true);
            },
        };
        lib.skill._changjing = {
            trigger: { global: "phaseBefore" },
            forced: true,
            locked: false,
            direct: true,
            filter: function (event, player2) {
                if (game.changjing) { return false; }
                return haituSceneValue() > 0;
            },
            async content(event, trigger, player) {
                game.changjing = true;
                _status.haituYuanqiActive = false;
                _status.haituYuanqiSettlementAwarded = false;
                _status.haituXingheshaSettlementAwarded = false;
                _status.haituTheaterWinAwarded = false;
                game.stockMarket = null;
                removeStockFloatButton();
                const scene = haituSceneValue();
                let selected = "";
                if (scene === 1) {
                    selected = ["赏金猎人", "本源星河", "华尔街风云", "剧院"].randomGet();
                } else if (scene === 2) {
                    selected = "赏金猎人";
                } else if (scene === 3) {
                    selected = "本源星河";
                } else if (scene === 4) {
                    selected = "华尔街风云";
                } else if (scene === 5) {
                    selected = "剧院";
                }
                game.scene = selected;
                if (selected === "赏金猎人") {
                    delete game.haituXuanshangRefreshedRound;
                    delete game.haitu_dy_xuanshang;
                    delete game.shangjin;
                    game.addGlobalSkill("haitu_dy_xuanshang");
                    game.addGlobalSkill("haitu_dy_xuanshang_gets");
                    game.addGlobalSkill("haitu_dy_xuanshang_ing");
                    game.addGlobalSkill("haitu_dy_xuanshang_kill");
                    game.addGlobalSkill("haitu_dy_xuanshang_damage");
                    game.broadcastAll(function () {
                        ui.background.setBackgroundImage('extension/美元杀/festival/赏金猎人.jpg');
                    });
                } else if (selected === "本源星河") {
                    game.broadcastAll(function () {
                        ui.background.setBackgroundImage('extension/美元杀/festival/universe.jpg');
                    });
                    _status.haituYuanqiActive = true;
                    for (const current of game.players || []) {
                        if (current.hasSkill("haitu_yq_shield")) continue;
                        haituYuanqiInitShieldBase(current);
                        current.addSkill("haitu_yq_shield");
                        current.addMark("haitu_yq_shield", 1, false);
                        current.markSkill("haitu_yq_shield");
                        current.update();
                    }
                    game.log("【本源星河】元气护盾已展开……");
                } else if (selected === "剧院") {
                    game.addGlobalSkill("haitu_theater");
                    game.broadcastAll(function () {
                        ui.background.setBackgroundImage('extension/美元杀/festival/theater.jpg');
                    });
                    game.log("【剧院】好戏开场，演员轮换登场……");
                } else if (selected === "华尔街风云") {
                    _status.haituStockAutoSellDone = false;
                    lib.haituInitStockMarket();
                    if (typeof lib.haituInstallGokaQilinHook === "function") lib.haituInstallGokaQilinHook();
                    const stockWatcherRegistered = typeof lib.haituForceRegisterStockWatcher === "function" ? lib.haituForceRegisterStockWatcher() : game.addGlobalSkill("haitu_stock_watcher");

                    showStockFloatButton();

                    game.broadcastAll(function () {
                        ui.background.setBackgroundImage('extension/美元杀/festival/wallStreet.jpg');
                    });
                    if (game.stockMarket) {
                        game.stockMarket.lastRoundHandled = -1;
                        game.stockMarket.lastRoundOpened = -1;
                    }
                    if (game.haituStockMonitor) clearInterval(game.haituStockMonitor);
                    game.haituStockMonitor = setInterval(() => {
                        const market = game.stockMarket;
                        if (!market || !game.me || !game.me.isAlive()) return;
                        const round = Number(game.roundNumber) || 0;
                        if (market.lastRoundHandled === round) return;
                        if (typeof lib.haituStockBeginRound === "function") {
                            Promise.resolve(lib.haituStockBeginRound()).catch(error => console.warn("美元杀：股票开盘监控失败", error));
                        }
                    }, 900);
                }
            },
        };
        if (typeof game.addGlobalSkill === "function") {
            game.addGlobalSkill("_changjing");
            if (!lib.haituTheaterRewardRegistered) {
                // 提前注册奖励监听，避免一号位首个 phaseBegin 在场景初始化后才挂钩而漏发。
                game.addGlobalSkill("haitu_theater_reward");
                lib.haituTheaterRewardRegistered = true;
            }
        }
    };

    return {
        name: "美元杀", editable: true, connect: false,
        content: function (config, pack) {
            if (lib.config.extension_美元杀_haitu_hideUnownedCharacter) injectkaiheibinglinPool();
            const installFx = function () {
                try {
                    installHaituSkillEffectSystem();
                } catch (error) {
                    console.warn("美元杀：技能特效系统初始化失败", error);
                }
            };
            if (lib.arenaReady) lib.arenaReady.push(installFx);
            else installFx();
        },
        prepare: function () {

        },
        precontent: function (config) {
            try { installFireflySkin(lib, game, ui, get); } catch (error) { console.warn("美元杀：流萤动皮初始化失败", error); }
            try { installKafkaDynamicSkin(lib, game, ui, get); }
            catch (error) { console.warn("美元杀：卡芙卡动皮初始化失败", error); }
            try {
                installHaituSkinSubstitutes();
                try { game.haituApplyExtraSkins?.(); } catch (error) { }
            } catch (error) {
                console.error("美元杀：皮肤数据安装失败", error);
            }
            try {
                installHaituYuanqiSystem();
            } catch (error) {
                console.error("美元杀：本源星河技能安装失败", error);
            }
            try {
                installHaituStockSystem();
            } catch (error) {
                console.error("美元杀：华尔街系统安装失败", error);
            }
            try {
                installHaituSceneSystem();
            } catch (error) {
                console.error("美元杀：场景系统安装失败", error);
            }
            gelinPack('美元杀');
            const enabled = lib.config.extension_美元杀_haitu_hideUnownedCharacter;
            if (enabled) ensureStandardCharacterPackEnabled();
            lib.init.css(lib.assetURL + "extension/美元杀", "extension");
            try { installCharacterBackgroundFallback(); } catch (error) {}
            installHaituCardTextStyle();
            ensureVirtualAccStyleLoaded();
            if (enabled) lib.init.css(lib.assetURL + "extension/美元杀", "choose-character");
            if (enabled) installDollarChooseCharacter();
            installDollarBanSystem();
            const toolkit = createDrawToolkit();
            lib.haituGalleryDraw = toolkit;
            game.haituGalleryDraw = toolkit;
            game.haituChangePrestige = toolkit.changePrestige;
            lib.haituChangePrestige = toolkit.changePrestige;
            game.haituChangeXinghesha = toolkit.changeXinghesha;
            lib.haituChangeXinghesha = toolkit.changeXinghesha;
            if (toolkit && typeof toolkit.installSkinSwitchGuard === "function") toolkit.installSkinSwitchGuard();
            if (toolkit && typeof toolkit.guardSkinSwitch === "function") lib.haituGuardSkinSwitch = toolkit.guardSkinSwitch;
            game.haituDebugDraw = function (count, options) {
                const drawToolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                if (!drawToolkit || typeof drawToolkit.debugDrawMany !== "function") {
                    return { success: false, reason: "toolkit_unavailable" };
                }
                const result = drawToolkit.debugDrawMany(count, options);
                console.log("美元杀 批量抽卡调试结果", result);
                return result;
            };
            installStarSkills();
            installDollarSystemHooks(toolkit);
            if (toolkit && typeof toolkit.loadItemCatalog === "function") {
                toolkit.loadItemCatalog();
            }
            if (toolkit && typeof toolkit.loadRoleDataFile === "function") {
                toolkit.loadRoleDataFile();
            }
            toolkit.ready = Promise.all([toolkit.loadItemCatalog(), toolkit.loadRoleDataFile()]).then(() => toolkit.taskSystem.enter());
            xiulianManager.loadData();
            virtualAccManager.loadData();

            // install character and card data

        },
        arenaReady: function () {
            installLihun();
            try { installCharacterBackgroundFallback(); } catch (error) {}
            try {
                // 多个扩展都定义了同名 haitu_jixing，且加载顺序会覆盖旧版本。
                // 在竞技场就绪后统一覆盖为可靠实现，确保地牢等模式中也能触发。
                lib.skill.haitu_jixing = {
                    trigger: { player: "gainAfter" },
                    filter(event, player) {
                        return Boolean(event.cards && event.cards.length > 0);
                    },
                    direct: true,
                    content() {
                        "step 0"
                        const cards = trigger.cards ? Array.prototype.slice.call(trigger.cards) : [];
                        if (!cards.length) {
                            event.finish();
                            return;
                        };
                        player.chooseToUse({
                            prompt: "是否使用" + get.translation(cards) + "其中一张？",
                            filterCard(cardx) {
                                return cards.indexOf(cardx) !== -1;
                            },
                        });
                        "step 1"
                        if (result && result.bool) player.logSkill('haitu_jixing');
                    },
                };
            } catch (error) {
                // ignore
            }
            try {
                if (typeof lib.haituInstallGokaQilinHook === "function") lib.haituInstallGokaQilinHook();
                if (typeof lib.haituForceRegisterStockWatcher === "function") lib.haituForceRegisterStockWatcher();
            } catch (error) {
                console.warn("美元杀：股票监听器/麒麟弓钩子安装失败", error);
            }
            try {
                installHaituSkinSubstitutes();
                try { game.haituApplyExtraSkins?.(); } catch (error) { }
            } catch (error) {
                console.error("美元杀：皮肤数据安装失败", error);
            }
            game.changjing = false;
            game.scene = "";
            _status.haituYuanqiActive = false;
            _status.haituYuanqiSettlementAwarded = false;
            installHaituYuanqiSystem();
            installHaituStockSystem();
            game.addGlobalSkill("haitu_shown");
            game.addGlobalSkill("haitu_huanhua");
            game.addGlobalSkill("g_du");
            //蓄势
            lib.skill._g_haitu_special_training = {
                trigger: {
                    global: "phaseBefore",
                    player: "enterGame",
                },
                silent: true,
                charlotte: true,
                filter(event, player) {
                    return (event.name != "phase" || game.phaseNumber == 0);
                },
                async content(event, trigger, player) {

                    const getSkills = player => {
                        const skills = game.expandSkills(player.getSkills(null, false, false));
                        return skills;
                    };
                    /**洛神特训
                     * 游戏开始时，若你的武将达到二星且拥有“界 洛神”，可失去之获得“真 洛神”。
                     * 真 洛神：准备阶段，你可以进行一次判定。你的黑色判定牌生效后，你可以获得之并进行一次判定。此法获得的牌不计入手牌上限直至你的回合结束。
                     * */
                    if (game.hasMinStar(player, 2) && player.hasSkill("reluoshen", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("reluoshen")}特训：你可以失去${get.poptip("reluoshen")}，获得真${get.poptip("haitu_sp_luoshen")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_luoshen"], ["reluoshen"]);
                        }
                    }
                    /**倾国特训
                     * 游戏开始时，若你的武将达到一星且拥有“倾国”，可失去之获得“真 倾国”。
                     * 真 倾国：你可以将黑色牌当【闪】或【闪电】使用、打出。
                     * */
                    if (game.hasMinStar(player, 1) && player.hasSkill("qingguo", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("qingguo")}特训：你可以失去${get.poptip("qingguo")}，获得真${get.poptip("haitu_sp_qingguo")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_qingguo"], ["qingguo"]);
                        }
                    }
                    /**观星特训
                     * 游戏开始时，若你的武将达到二星且拥有“界 观星”，可失去之获得“真 观星”。
                     * 真 观星：准备阶段，你可以摸X张牌并以任意顺序将共计等量牌置于牌堆顶或底。若你将其全部置入牌堆一端，结束阶段你可以再次发动本技能。（X为游戏人数且至少为3）
                     * */
                    if (game.hasMinStar(player, 2) && player.hasSkill("reguanxing", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("reguanxing")}特训：你可以失去${get.poptip("reguanxing")}，获得真${get.poptip("haitu_sp_guanxing")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_guanxing"], ["reguanxing"]);
                        }
                    }
                    /**空城特训
                     * 游戏开始时，若你的武将达到一星且拥有“空城”，可失去之获得“真 空城”。
                     * 真 空城：锁定技，若你没有手牌，牌堆底三张牌视为你的手牌。
                     * */
                    if (game.hasMinStar(player, 1) && player.hasSkill("kongcheng", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("kongcheng")}特训：你可以失去${get.poptip("kongcheng")}，获得真${get.poptip("haitu_sp_kongcheng")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_kongcheng"], ["kongcheng"]);
                        }
                    }
                    /**绝情特训
                     * 游戏开始时，若你的武将达到二星且拥有任意版本【绝情】，你可失去之获得【真 绝情】。
                     * 真 绝情：出牌阶段，每名角色限一次，你可以弃置一张牌或失去一点体力，令其受到的伤害视为失去体力直至你下回合开始。
                     * */
                    if (game.hasMinStar(player, 1) && getSkills(player).some(skill => skill.endsWith("jueqing") && get.translation(skill) == "绝情")) {
                        const skills = getSkills(player).filter(skill => {
                            return skill.endsWith("jueqing") && get.translation(skill) == "绝情";
                        });
                        if (skills.length) {
                            const result = await player
                                .chooseBool(`绝情特训：你可以失去${get.translation(skills)}，获得真${get.poptip("haitu_sp_jueqing")}`)
                                .forResult();
                            if (result.bool) {
                                await player.changeSkills(["haitu_sp_jueqing"], skills);
                            }
                        }
                    }
                    /**蛊惑特训
                     * 游戏开始时，若你的武将达到一星且拥有任意版本【蛊惑】，你可失去之获得【真 蛊惑】。
                     * 真 蛊惑：每回合每种类型限一次，你可以声明使用或打出任意即时牌。其他角色可以同时质疑，若有质疑者，你需选择：1.使用、打出一张同名牌。若如此做，所有质疑者需要令你的“真 蛊惑”视为未发动过，然后选择弃置一张牌或失去1点体力，获得“真 缠怨”。2.作废，令所有质疑者摸一张牌。若无人质疑，你可以将任意一张牌当声明的牌使用、打出。
                     * 衍生：真 缠怨：锁定技，你不能质疑“真 蛊惑”；若你的体力值小于等于1，你的其他技能失效。
                     * */
                    if (game.hasMinStar(player, 1) && getSkills(player).some(skill => skill.endsWith("guhuo") && get.translation(skill) == "蛊惑")) {
                        const skills = getSkills(player).filter(skill => {
                            return skill.endsWith("guhuo") && get.translation(skill) == "蛊惑";
                        });
                        if (skills.length) {
                            const result = await player
                                .chooseBool(`蛊惑特训：你可以失去${get.translation(skills)}，获得真${get.poptip("haitu_sp_guhuo")}`)
                                .forResult();
                            if (result.bool) {
                                await player.changeSkills(["haitu_sp_guhuo"], skills);
                            }
                        }
                    }
                    /**完杀特训
                     * 游戏开始时，若你的武将达到一星且拥有“界 完杀”，你可失去之获得“真 完杀”。
                     * 真 完杀：一名角色进入濒死状态后，你可以摸一张牌。若此时为你回合内，你可以令除其外其他角色无法使用【桃】且非锁定技失效直至濒死结算完成。
                     * */
                    if (game.hasMinStar(player, 1) && player.hasSkill("rewansha", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("haitu_sp_wansha")}特训：你可以失去${get.poptip("rewansha")}，获得真${get.poptip("haitu_sp_wansha")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_wansha"], ["rewansha"]);
                        }
                    }
                    /**帷幕特训
                     * 游戏开始时，若你的武将达到二星且拥有“界 帷幕”，你可失去之获得“真 帷幕”。
                     * 真 帷幕：锁定技，当你成为一张黑色锦囊牌的目标或于回合内受到伤害时，防止之并摸双倍数量牌。
                     * */
                    if (game.hasMinStar(player, 2) && player.hasSkill("reweimu", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("reweimu")}特训：你可以失去${get.poptip("reweimu")}，获得真${get.poptip("haitu_sp_weimu")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_weimu"], ["reweimu"]);
                        }
                    }
                    /**乱武特训
                     * 游戏开始时，若你的武将达到三星且拥有“界 乱武”，你可失去之获得“真 乱武”。
                     * 真 乱武：限定技，出牌阶段，你可以令任意名其他角色获得【真 完杀】直至本技能结算完毕，然后令所有其他角色依次选择一项：1.对其攻击范围内距离最近的另一名角色使用一张【杀】；2.失去1点体力。所有结算结束后，你可以令一名拥有【真 完杀】的角色视为使用一张无距离限制的【杀】。若其以此法杀死角色，永久保留【真 完杀】。
                     * */
                    if (game.hasMinStar(player, 3) && player.hasSkill("reluanwu", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("reluanwu")}特训：你可以失去${get.poptip("reluanwu")}，获得真${get.poptip("haitu_sp_luanwu")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_luanwu"], ["reluanwu"]);
                        }
                    }
                    /**祸首特训
                     * 游戏开始时，若你的武将达到一星且拥有【祸首】，你可以失去之获得【真 祸首】。
                     * 真 祸首：锁定技，【南蛮入侵】对你结算时，你单独将其改为任意锦囊牌；你视为【南蛮入侵】的所有伤害来源。
                     * */
                    if (game.hasMinStar(player, 1) && player.hasSkill("huoshou", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("huoshou")}特训：你可以失去${get.poptip("huoshou")}，获得真${get.poptip("haitu_sp_huoshou")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_huoshou"], ["huoshou"]);
                        }
                    }
                    /**再起特训
                     * 游戏开始时，若你的武将达到二星且拥有【界再起】，你可以失去之获得【真 再起】。
                     * 真 再起：每个结束阶段，当前回合角色可以选择令你：1.视为使用指定至多X名角色的【五谷丰登】；2.回复一点体力。（X为中央区红色牌数）
                     * */
                    if (game.hasMinStar(player, 1) && player.hasSkill("rezaiqi", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("rezaiqi")}特训：你可以失去${get.poptip("rezaiqi")}，获得真${get.poptip("haitu_sp_zaiqi")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_zaiqi"], ["rezaiqi"]);
                        }
                    }
                    /**观骨悟道
                     * 游戏开始时，若你的武将达到二星且拥有【观骨】，你可以获得【博览】。
                     * 博览：出牌阶段开始时，你可从三个“出牌阶段限一次”的技能中选择一个获得直到此阶段结束；其他角色的出牌阶段限一次，其可以失去1点体力，令你从三个“出牌阶段限一次”的技能中选择一个，其获得此技能直到此阶段结束。
                     * */
                    if (game.hasMinStar(player, 2) && player.hasSkill("clanguangu", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("clanguangu")}悟道：你可以获得${get.poptip("bolan")}`)
                            .forResult();
                        if (result.bool) {
                            await player.addSkills("bolan");
                        }
                    }
                    /**啸咏特训
                     * 游戏开始时，若你的武将达到四星且拥有【啸咏】，你可以失去之获得【真 啸咏】。
                     * 真 啸咏：锁定技，当你于回合内首次使用牌名字数为X的牌时（X为上次【观骨】观看牌数），你视为未发动过所有“出牌阶段限一次”的技能。
                     * */
                    if (game.hasMinStar(player, 4) && player.hasSkill("clanxiaoyong", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("clanxiaoyong")}特训：你可以失去${get.poptip("clanxiaoyong")}，获得真${get.poptip("haitu_sp_xiaoyong")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_xiaoyong"], ["clanxiaoyong"]);
                        }
                    }
                    /**雄乱特训
                     * 游戏开始时，若你的武将达到二星且拥有【雄乱】，你可以失去之获得【真 雄乱】。
                     * 真 雄乱：锁定技，你造成伤害后，恢复一个装备栏；出牌阶段限一次，若你没有任何废除装备栏，你可以废除装备区与判定区，令一名其他角色本回合无法使用、打出手牌。若如此做，你对其使用牌无距离次数限制。
                     * */
                    if (game.hasMinStar(player, 2) && player.hasSkill("drlt_xiongluan", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("drlt_xiongluan")}特训：你可以失去${get.poptip("drlt_xiongluan")}，获得真${get.poptip("haitu_sp_xiongluan")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_xiongluan"], ["drlt_xiongluan"]);
                        }
                    }
                    /**从谏特训
                     * 游戏开始时，若你的武将达到一星且拥有【从谏】，你可以失去之获得【真 从谏】。
                     * 真 从谏：当你成为锦囊牌的目标时，若此牌的目标数大于1，则你可以交给其中一名目标角色一张牌，然后选择：1.摸一张牌。2.视为使用【刺杀】。背水：若你给出的牌是装备牌，摸一张牌。
                     * */
                    if (game.hasMinStar(player, 1) && player.hasSkill("drlt_congjian", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("drlt_congjian")}特训：你可以失去${get.poptip("drlt_congjian")}，获得真${get.poptip("haitu_sp_congjian")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_congjian"], ["drlt_congjian"]);
                        }
                    }
                    /**狂骨特训
                     * 游戏开始时，若你的武将达到1星且拥有【狂骨】，你可失去之获得【真 狂骨】。
                     * 真 狂骨：当你对其他角色造成伤害后，你可以选择：1.摸等量牌；2.回复等量体力；背水：你与该角色距离为1。
                     * */
                    if (game.hasMinStar(player, 1) && player.hasSkill("xinkuanggu", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("xinkuanggu")}特训：你可以失去${get.poptip("xinkuanggu")}，获得真${get.poptip("haitu_sp_kuanggu")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_kuanggu"], ["xinkuanggu"]);
                        }
                    }
                    /**屯田特训
                     * 游戏开始时，若你的武将达到1星且拥有【ol界屯田】，你可失去之获得【真 屯田】。
                     * 真 屯田：锁定技，你计算与其他角色距离- X；当你于回合内/外失去【杀】/牌后，你可以判定并：1.分配♥️判定牌。2.将非♥️判定牌置于武将牌上称为“田”。（X为你武将牌上“田”的数量）
                     * */
                    if (game.hasMinStar(player, 1) && player.hasSkill("oltuntian", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("oltuntian")}特训：你可以失去${get.poptip("oltuntian")}，获得真${get.poptip("haitu_sp_tuntian")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_tuntian"], ["oltuntian"]);
                        }
                    }
                    /**天妒特训
                     * 游戏开始时，若你的武将达到1星且拥有【天妒】，你可失去之获得【真 天妒】。
                     * 真 天妒：你的判定牌生效后，你可以获得之并分配一张牌。
                     * */
                    if (game.hasMinStar(player, 1) && player.hasSkill("tiandu", null, false, false)) {
                        const result = await player
                            .chooseBool(`${get.translation("tiandu")}特训：你可以失去${get.poptip("tiandu")}，获得真${get.poptip("haitu_sp_tiandu")}`)
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(["haitu_sp_tiandu"], ["tiandu"]);
                        }
                    }
                    await offerTraining(player);
                    /**遗计特训
                     * 游戏开始时，若你的武将达到3星且拥有任意版本【遗计】，你可失去之获得【真 遗计】。
                     * 真 遗计：出牌阶段限一次或你受到一点伤害后，你可以进行两次判定并移动场上一张与其中牌花色或点数相同的牌。
                     * */
                    if (game.hasMinStar(player, 3) && getSkills(player).some(skill => skill.endsWith("yiji") && get.translation(skill) == "遗计")) {
                        const skills = getSkills(player).filter(skill => {
                            return skill.endsWith("yiji") && get.translation(skill) == "遗计";
                        });
                        if (skills.length) {
                            const result = await player
                                .chooseBool(`遗计特训：你可以失去${get.translation(skills)}，获得真${get.poptip("haitu_sp_yiji")}`)
                                .forResult();
                            if (result.bool) {
                                await player.changeSkills(["haitu_sp_yiji"], skills);
                            }
                        }
                    }
                    /**王衍特训
                     * 游戏开始时，若王衍达到一星且同时拥有三窟、雌黄、阳狂，可将三枚技能替换为美元杀版。
                     * */
                    installHaituWangyanClones();
                    if (game.hasMinStar(player, 1) && ["sanku", "cihuang", "yangkuang"].every(skill => player.hasSkill(skill, null, false, false))) {
                        const result = await player
                            .chooseBool("王衍特训：你可以将三窟、雌黄、阳狂替换为美元杀版三窟、美元杀版雌黄、美元杀版阳狂")
                            .forResult();
                        if (result.bool) {
                            await player.changeSkills(
                                ["haitu_sp_sanku", "haitu_sp_cihuang", "haitu_sp_yangkuang"],
                                ["sanku", "cihuang", "yangkuang"]
                            );
                        }
                    }
                },
            }
            if (!lib.config["extension_王者荣耀_enable"]) {
                lib.skill.xushiSkill = {
                    enable: "phaseUse",
                    locked: true,
                    ruleSkill: true,
                    charlotte: true,
                    filter(event, player) {
                        return event.xushiSkill?.length;
                    },
                    onChooseToUse(event) {
                        if (game.online || event.xushiSkill) return;
                        const player = get.player();
                        const getXushi = () => {
                            if (
                                player.getRoundHistory("useSkill", evt => {
                                    var info = get.info(evt.skill);
                                    return info?.xushiSkill;
                                }).length
                            )
                                return [];
                            if (
                                player.countCards("hes", function (card) {
                                    return lib.filter.cardDiscardable(card, player, "xushiSkill_enable");
                                }) < 3
                            )
                                return [];
                            return player.awakenedSkills
                                .filter(function (skill) {
                                    const info = get.info(skill);
                                    return info?.xushiSkill;
                                });
                        };
                        event.set("xushiSkill", getXushi());
                    },
                    chooseButton: {
                        dialog(event, player) {
                            const skills = get.event().xushiSkill;
                            const list = skills.map(skill => [skill, "【" + get.translation(skill) + "】：" + lib.translate[skill + "_info"]]);
                            const dialog = ui.create.dialog("蓄势", [list, "textbutton"]);
                            dialog.direct = true;
                            return dialog;
                        },
                        check(button) {
                            const player = get.player();
                            if (get.character(player).skills?.includes(button.link)) {
                                return 2 + Math.random();
                            }
                            return 1 + Math.random();
                        },
                        backup(links) {
                            return {
                                skills: links,
                                filterCard: true,
                                selectCard: 3,
                                position: "hes",
                                ai1(card) {
                                    const player = get.player();
                                    if (player.needsToDiscard()) return 7 - get.value(card);
                                    return 5 - get.value(card);
                                },
                                async content(event, trigger, player) {
                                    const skills = lib.skill.xushiSkill_backup.skills;
                                    for (const skill of skills) {
                                        player.restoreSkill(skill);
                                        game.log(player, "重置了", "#y蓄势技", `#g【${get.translation(skill)}】`);
                                    }
                                },
                                ai: {
                                    result: {
                                        player(player) {
                                            return 1;
                                        },
                                    },
                                },
                            }
                        },
                        prompt(links) {
                            return "出牌阶段，若你的蓄势技已发动且本轮未发动过，你可以弃置三张牌，恢复可用次数至1。";
                        },
                    },
                    ai: {
                        order: 1,
                        result: {
                            player(player) {
                                return 1;
                            },
                        },
                    },
                    group: "xushiSkill_restore",
                    subSkill: {
                        backup: {},
                        restore: {
                            trigger: {
                                player: "pileWashed",
                            },
                            forced: true,
                            ruleSkill: true,
                            charlotte: true,
                            filter(event, player) {
                                return player.awakenedSkills
                                    .filter(function (skill) {
                                        const info = get.info(skill);
                                        return info && info.xushiSkill;
                                    }).length;
                            },
                            async content(event, trigger, player) {
                                const skills = player.awakenedSkills.filter(function (skill) {
                                    const info = get.info(skill);
                                    return info?.xushiSkill;
                                });
                                for (const skill of skills) {
                                    player.restoreSkill(skill);
                                    game.log(player, "重置了", "#y蓄势技", `#g【${get.translation(skill)}】`);
                                }
                            },
                        },
                    },
                };
                lib.skill._xushiSkill = {
                    trigger: {
                        player: ["useSkill", "logSkillBegin"],
                    },
                    silent: true,
                    ruleSkill: true,
                    charlotte: true,
                    filter(event, player) {
                        if (event.type != "player") return false;
                        let skill = get.sourceSkillFor(event);
                        if (!skill) return false;
                        let info = get.info(skill);
                        if (!info || info.charlotte) return false;
                        return info.xushiSkill;
                    },
                    async content(event, trigger, player) {
                        player.addSkill("xushiSkill");
                    },
                };
            }
            var obj = {

                "木乃伊": [{
                    avatar: 'haitu_mummy',
                    text: '呜呜呜!'
                },],
                "序章": [{
                    text: '洛圣都郊外，一栋废弃的仓库门口......'
                },],
                "序章0": [{
                    text: '轰!!!'
                },],

                "序章1": [{
                    avatar: 'haitu_Kawasaki_Linglong',
                    text: '零号?零号?听到请回答。'
                },



                ],
                "序章1.5": [{
                    text: '你掸了掸灰尘，向你的队长报了平安。'
                },



                ],
                "序章1.75": [{
                    text: '佣兵这一行可真是苦差事......'
                },



                ],
                "序章2": [{
                    text: '听到你平安无事的答复后，女孩松了一口气。'
                },



                ],
                "序章3": [{
                    avatar: 'haitu_Kawasaki_Linglong',
                    text: '你没事就好，现在这些毒贩朝你这里过来了,拖住他们,我去寻找任务目标。'
                },



                ],
                "序章4": [{
                    text: '众所周知，拖住敌人的最好办法就是全灭他们。'
                },



                ],
                "序章5": [{
                    text: '糟糕，这伙暴徒居然雇佣了模仿大师。'
                },



                ],
                "序章6": [{
                    avatar: 'haitu_Kawasaki_Linglong',
                    text: '目标已解决，老地方汇合。'
                },



                ],
                "序章7": [{
                    text: '趁着模仿大师受伤，赶紧跑路吧。'
                },




                ],
                "巷战0": [{
                    text: '弗朗西斯国际机场，自由城。'
                },],
                "巷战0.5": [{
                    text: '卡尔 约翰逊，洛圣都黑帮格雷诺夫家族成员，正在将行李送上传送带。'
                },],
                "巷战1": [{
                    avatar: 'haitu_Carl',
                    text: '在东海岸待了五年后，是时候回家了。'
                },],
                "巷战2": [{
                    text: '(电话铃声响起)'
                },],
                "巷战3": [{
                    avatar: 'haitu_Sweet',
                    text: '卡尔，我是斯威特。'
                },],
                "巷战4": [{
                    avatar: 'haitu_Sweet',
                    text: '老妈她......她去世了，老弟。'
                },],
                "巷战5": [{
                    avatar: 'haitu_Carl',
                    text: '.......'
                },],
                "巷战6": [{
                    text: '洛圣都，现在。'
                },],
                "巷战7": [{
                    text: '一群警察包围了卡尔的计程车。'
                },],
                "巷战8": [{
                    avatar: 'haitu_Tenpenny',
                    text: '车里的，举起你的手来。'
                },],
                "巷战9": [{
                    text: '卡尔下车。'
                },],
                "巷战10": [{
                    avatar: 'haitu_Tenpenny',
                    text: '别动了，跪下!'
                },],
                "巷战11": [{
                    text: '黑命贱.jpg'
                },],
                "巷战12": [{
                    avatar: 'haitu_Tenpenny',
                    text: '趴在地上，就这样。'
                }, {
                    avatar: 'haitu_Tenpenny',
                    text: '（搜走卡尔的财物）这是贩毒的钱。'
                },],
                "巷战13": [{
                    avatar: 'haitu_Carl',
                    text: '???'
                },],
                "巷战14": [{
                    avatar: 'haitu_Tenpenny',
                    text: '嘿，不用担心，我等下会把资料填好。'
                },],
                "巷战15": [{
                    avatar: 'haitu_Tenpenny',
                    text: '欢迎回来，卡尔，回家高兴吗?你没有忘记我们吧，小子。'
                },],
                "巷战16": [{
                    avatar: 'haitu_Carl',
                    text: '怎么会呢?汤普尼警官。我在想这么久了你们怎么还没找我。'
                },],
                "巷战17": [{
                    avatar: 'haitu_Tenpenny',
                    text: '上车。'
                },],
                "巷战18": [{
                    text: '巴拉斯帮地盘。'
                },],

                "巷战19": [{
                    avatar: 'haitu_Tenpenny',
                    text: '卡尔，怎么样?你家人过得好吗?'
                },],
                "巷战20": [{
                    avatar: 'haitu_Carl',
                    text: '我是来送我妈最后一程的。'
                },],
                "巷战21": [{
                    avatar: 'haitu_Tenpenny',
                    text: '是啊，我想我知道。你最近又在搞什么事啊，卡尔?'
                },],
                "巷战22": [{
                    avatar: 'haitu_Carl',
                    text: '没有，我住在自由城，金盆洗手了，是守法公民。'
                },],
                "巷战23": [{
                    avatar: 'haitu_Tenpenny',
                    text: '不，你可从来没有清白过，卡尔。'
                },],
                "巷战24": [{
                    avatar: 'haitu_Tenpenny',
                    text: '哎呀，看看这是什么。普拉斯基警官，这是一把武器。在不到十分钟前用于杀死一名警察:潘德布里警官。我得说，他是一个好人。你动作真利索啊，黑鬼。'
                },],
                "巷战25": [{
                    avatar: 'haitu_Carl',
                    text: '你们都知道我才刚下飞机!'
                },],
                "巷战26": [{
                    avatar: 'haitu_Tenpenny',
                    text: '幸好我们找到了你，并找到了凶器。'
                },],
                "巷战27": [{
                    avatar: 'haitu_Carl',
                    text: '那不是我的枪!'
                },],
                "巷战28": [{
                    avatar: 'haitu_Tenpenny',
                    text: '别糊弄人了，卡尔。'
                },],
                "巷战29": [{
                    avatar: 'haitu_Carl',
                    text: '你们这次又想得到什么?'
                },],
                "巷战30": [{
                    avatar: 'haitu_Tenpenny',
                    text: '当我们需要时，自然会来找你。在这期间，尽量不要再枪杀任何警察。'
                },],
                "巷战30.25": [{
                    text: '警车加快了速度，在错综复杂的小道上穿行。'
                },],
                "巷战30.5": [{
                    text: '不远处的小巷里.......'
                },],

                "巷战31": [{
                    avatar: 'haitu_Kawasaki_Linglong',
                    text: '好多警察，注意安全，我先撤了。'
                },],
                "巷战32M": [{
                    avatar: 'haitu_zero',
                    text: '......'
                },],
                "巷战32F": [{
                    avatar: 'haitu_fzero',
                    text: '......'
                },],
                "巷战33": [{
                    avatar: 'haitu_Carl',
                    text: '你不能把我丢在这里，这是巴勒斯帮的地盘!'
                },],
                "巷战34": [{
                    avatar: 'haitu_Tenpenny',
                    text: '你不是说你是无辜的吗?卡尔，你没有加入帮派?后会有期了，卡尔。'
                },],
                "巷战35": [{
                    text: '倒霉的黑人被甩到了路边，落在倒霉的你面前。这吸引了一群小混混。'
                },],
                '巷战36M': [{
                    avatar: 'haitu_Carl',
                    text: '谢了,兄弟。'
                },],
                '巷战36F': [{
                    avatar: 'haitu_Carl',
                    text: '谢了,美女。'
                },],

                "巷战38": [{
                    text: '卡尔由于心系亲友,急忙骑着一辆被遗弃的自行车回家了。经历了好几场恶斗的你现在也只想好好睡一觉。'
                },],
                '披萨店0': [{
                    text: '翌日，你在洛圣都的安全屋醒来时，晨光正沿着防弹玻璃的斜角切割成菱形金箔。露水从窗台伪装成多肉植物的信号干扰器上滴落，折射着楼下洛圣都警局巡逻车远去的尾灯。'
                },],
                "披萨店1": [{
                    text: '昨夜注射的药剂已让伤口愈合如初，只有皮肤下残留的医疗凝胶泛着珍珠母贝的光泽,虽然你此刻仍然感到疼痛难耐。',
                }],
                "披萨店2": [{
                    text: '唉，谁叫你不喜欢和樱花国人做搭档呢。 ',
                }],
                "披萨店3M": [{
                    avatar: 'haitu_zero',
                    text: '好饿啊......去吃披萨吧。'
                }],
                "披萨店3F": [{
                    avatar: 'haitu_fzero',
                    text: '好饿啊......去吃披萨吧。'
                }],
                '披萨店4': [{
                    text: '披萨店内......'
                }],
                '披萨店5': [{
                    text: '鬼鬼祟祟的绿衣男子东张西望，最后走向了前台，掏出一把手枪。'
                }],
                "披萨店6": [{
                    avatar: 'haitu_Ryder',
                    text: '拿出钱来!这是打劫!'
                }],
                '披萨店7': [{
                    avatar: 'haitu_Carl',
                    text: "!?"
                }],
                '披萨店8M': [{
                    avatar: 'haitu_zero',
                    text: "!?"
                }],
                '披萨店8F': [{
                    avatar: 'haitu_fzero',
                    text: "!?"
                }],
                "披萨店9": [{
                    text: "震惊之余，你和昨日偶遇的黑人对上了眼。"
                }],
                '披萨店10': [{
                    avatar: "haitu_Monster3",
                    text: "莱德尔，这次不会让你得逞了!"
                }],
                "披萨店11": [{
                    avatar: 'haitu_Ryder',
                    text: '你认错人了，**!'
                }],
                '披萨店12': [{
                    avatar: "haitu_Monster3",
                    text: "哪有人的鸡蛋这么小啊!我真为你的爸爸感到惋惜。"
                }],
                '披萨店13M': [{
                    avatar: 'haitu_zero',
                    text: "......"
                }],
                '披萨店13F': [{
                    avatar: 'haitu_fzero',
                    text: "......"
                }],
                "披萨店14": [{
                    avatar: 'haitu_Carl',
                    text: "（冲上前）天啊，你这是疯了吗?咱们快走!"
                }],
                "披萨店15": [{
                    avatar: 'haitu_Ryder',
                    text: '卡尔，你还是和以前一样。混蛋，你还是这么二!'
                }],
                "披萨店16": [{
                    text: "店员突然掏出了猎枪。"
                }],
                "披萨店17": [{
                    avatar: 'haitu_Ryder',
                    text: '哦，天啊，快跑!'
                }],
                '披萨店18M': [{
                    avatar: 'haitu_zero',
                    text: "别扫到我啊!"
                }],
                '披萨店18F': [{
                    avatar: 'haitu_fzero',
                    text: "别扫到我啊!"
                }],


                "披萨店战败M": [{
                    avatar: 'haitu_zero',
                    text: "身体......动不了了"
                }],
                "披萨店战败F": [{
                    avatar: 'haitu_fzero',
                    text: "身体......动不了了"
                }],
                "披萨店胜利AM": [{
                    avatar: 'haitu_zero',
                    text: "好险......可惜小黑子他们没跑掉。"
                }],
                "披萨店胜利AF": [{
                    avatar: 'haitu_fzero',
                    text: "好险......可惜小黑子他们没跑掉。"
                }],
                "披萨店胜利1": [{
                    text: '你控制好了力道，恰好将暴怒的店老板击倒在地并缴械，而不伤其性命。两名男子趁机逃跑。'
                }],
                "披萨店胜利2": [{
                    text: '羁绊的种子悄然种下......'
                },],
                "矩阵": [{
                    avatar: 'haitu_neo',
                    text: "我们似乎在一个卡牌游戏的代码里......"
                }],

                "美元开场": [{

                    avatar: "haitu_NPC_Akira",
                    text: "欢迎来到购物中心，请选择您要进行的服务。"

                }],
                "秋凉胜利": [
                    {
                        avatar: "haitu_NPC_Akira",
                        text: "孩子，你连我都刷出来了，还能愉快地吗?"
                    }
                ],
                bar1: [{
                    avatar: 'haitu_Carol',
                    text: '欢迎来到赏金酒吧。'
                },],
                bar2: [{
                    avatar: 'haitu_Carol',
                    text: '城市一如既往地不安宁。每轮开始会更新通缉犯名单与赏金、缉拿期限。'
                },



                ],
                bar3: [{
                    avatar: 'haitu_Carol',
                    text: '进入回合后可领取任务(不能同时接受多个任务)，只要您完成通缉令任务便会获取其赏金。'
                },



                ],
                bar4: [{
                    avatar: 'haitu_Carol',
                    text: '新轮次开始结算奖惩。完成任务会发放奖金，任务逾期则会扣除等量钱币。'
                },



                ],
                bar5: [{
                    avatar: 'haitu_Carol',
                    text: '若通缉犯因其他原因阵亡，您也可以获取助攻奖金。'
                },



                ],
            }

            for (var i in obj) {
                galgame.text[i] = obj[i];
            }
            installHaituStockSystem();
            installHaituSceneSystem();

            //评级
            lib.rank.rarity.rare.addArray(['haitu_yabolahan', 'haitu_dengnanzhe', 'haitu_dechuanqingxi', 'haitu_kelizhi', 'haitu_yeliqin', 'haitu_yifansishi', 'haitu_aodexiusi', 'haitu_lainuo', 'haitu_tangjikede', 'haitu_keluoweiyishi', 'haitu_weiyeerji', 'haitu_boersaifunie', "haitu_luyiji", 'haitu_haiyinlixi', 'haitu_MacArthur', 'haitu_wensidunqiujier', 'haitu_julifuren', 'haitu_ailajiabalusi', 'haitu_heiguafu', 'haitu_pachakuteke', 'haitu_Dunois', "haitu_sunquan", "haitu_Mathilda", 'haitu_Roland', "haitu_scp053", "haitu_Gabriel", "haitu_Michael", "haitu_Lucife", "haitu_daVinci", "haitu_Arthur", "haitu_Athena", "haitu_Darwin", "haitu_Lancelot", "haitu_Copernicus", "haitu_Stalin", "haitu_bobo", "haitu_Kennidy", "haitu_Cleopatra", 'haitu_Chauvin', 'haitu_Louis_XVI', 'haitu_Tenpenny', "haitu_Wade", "haitu_fuemosi", "haitu_Kevin", "haitu_YS_infochan", "haitu_Marvel_Quicksilver", "haitu_Michael_Afton", "haitu_rainCandy", "haitu_fnaf_vannessa", "haitu_Elizabeth_afton", "haitu_GwenDolyn", "haitu_fnaf_Evan_afton", "haitu_saity"]);

            lib.rank.rarity.rare.addArray(['haitu_sugeladi', 'haitu_T800', 'haitu_hasang', 'haitu_dulumen', 'haitu_jianzhen', 'haitu_antuonan', 'haitu_tuhaqiefusiji', 'haitu_yingyan', 'haitu_yuehan_huokewude', 'haitu_yingyan', 'haitu_huteng', 'haitu_heiguafu', 'haitu_pachakuteke', 'haitu_Dunois', "haitu_sunquan", "haitu_Mathilda", 'haitu_Roland', "haitu_scp053", "haitu_Gabriel", "haitu_Michael", "haitu_Lucife", "haitu_daVinci", "haitu_Arthur", "haitu_Athena", "haitu_Darwin", "haitu_Lancelot", "haitu_Copernicus", "haitu_Stalin", "haitu_bobo", "haitu_Kennidy", "haitu_Cleopatra", 'haitu_Chauvin', 'haitu_Louis_XVI', 'haitu_Tenpenny', "haitu_Wade", "haitu_fuemosi", "haitu_Kevin", "haitu_YS_infochan", "haitu_Marvel_Quicksilver", "haitu_Michael_Afton", "haitu_rainCandy", "haitu_fnaf_vannessa", "haitu_Elizabeth_afton", "haitu_GwenDolyn", "haitu_fnaf_Evan_afton", "haitu_saity"]);

            lib.rank.rarity.epic.addArray(['haitu_longmeier', 'haitu_badun', 'haitu_maxieer', 'haitu_aisenhaoweier', 'haitu_Castro', 'haitu_Salazar', 'haitu_LonNol', 'haitu_telangpu', 'haitu_mozhate', 'haitu_shituosanmo', 'haitu_shenmike', 'haitu_saqieerfuren', 'haitu_feidinandagong', 'haitu_Stalin', 'haitu_kelunweier', 'haitu_tutankamen', 'haitu_kafuka', 'haitu_ren', 'haitu_re_kazhakusi', 'haitu_T1000', 'haitu_sayori', 'haitu_moduniran', 'haitu_tuoer', 'haitu_honghaoke', 'haitu_aisha', 'haitu_benjieming', 'haitu_timelady', 'haitu_Walter_white', 'haitu_David', 'haitu_Max', "haitu_napoleon", "haitu_malcolmrivers", "haitu_nagel_ab", 'haitu_Balzac', 'haitu_reSylvanas', "haitu_scp105", "haitu_scp079", "haitu_Argine", 'haitu_Aristotle', "haitu_Tyson", "haitu_Lara", "haitu_newton", "haitu_Hitler", "haitu_Dante", 'haitu_P', 'haitu_jerry', 'haitu_colorfuldream', "haitu_Cobb", "haitu_neo", "haitu_legacy", "haitu_re_caesar", "haitu_Kawasaki_Linglong", "haitu_Marvel_gwen_stacy", "haitu_gta_BigSmoke", "haitu_Tony_Stark", 'haitu_hesheng', "haitu_professor", "haitu_re_hs_finley", "haitu_re_hs_yashaji", "haitu_re_hs_jaina", "haitu_verting", "haitu_MaxWell", "haitu_kingpin", "haitu_Rogan", "haitu_PeterParker", "haitu_Stephen Strange"]);
            lib.rank.rarity.legend.addArray(['haitu_Nightingale', 'haitu_Elis', 'haitu_liangyue', 'haitu_sp_napolun', "haitu_firefly", 'haitu_re_kazhakusi', 'haitu_Taskmaster', 'haitu_bumieniexi', 'haitu_rerainCandy', 'haitu_rechaotianjiang', "haitu_daylightdream", "haitu_Bowling", 'haitu_Carol', "haitu_Leon", "haitu_Magneto", "haitu_William_Shakespeare", "haitu_re_angel", "haitu_fnaf_hell", "haitu_fnaf_cassidy", "haitu_re_hs_malfurion", 'haitu_White', 'haitu_chaotianjiang', "haitu_re_hs_sthrall", "haitu_regulus", "haitu_fnaf_Gregory", "haitu_Nyarlathotep", "haitu_tom", "haitu_afu", "haitu_Sulindchia", "haitu_Zlvini", "haitu_Military"]);

            //皮肤
            game.addGroup('haitu_none', '空', '<span class=\"greentext\">西方（空)</span>', {
                color: [0, 255, 255], image: 'ext:美元杀/image/decadeUI-image/name_haitu_none.png'
            });
            game.addGroup('haitu_air', '<span class=\"greentext\">气</span>', '<span class=\"greentext\">西方（气)</span>', {
                color: [0, 255, 255], image: 'ext:美元杀/image/decadeUI-image/name_haitu_air.png'
            });
            game.addGroup('haitu_fire', '<span class=\"firetext\">火</span>', '<span class=\"firetext\">西方（火)</span>', {
                color: [255, 69, 0, 1], image: 'ext:美元杀/image/decadeUI-image/name_haitu_fire.png'
            });
            game.addGroup('haitu_soil', '<span class=\"yellowtext\">土</span>', '<span class=\"yellowtext\">西方（土)</span>', {
                color: [205, 170, 109, 1], image: 'ext:美元杀/image/decadeUI-image/name_haitu_soil.png'
            });
            game.addGroup('haitu_water', '<span class=\"thundertext\">水</span>', '<span class=\"thundertext\">西方（水)</span>', {
                color: [135, 206, 235, 1], image: 'ext:美元杀/image/decadeUI-image/name_haitu_water.png'
            });
            game.addGroup('haitu_hua', '華', '华人', {
                color: [255, 102, 51], image: 'ext:美元杀/image/decadeUI-image/name_haitu_hua.png'
            });
            game.addGroup('haitu_mad', '疯', '疯狂', {
                color: [128, 0, 128], image: 'ext:美元杀/image/decadeUI-image/name_haitu_mad.png'
            });
            //CSS

            // 清理旧世界模式残留，避免已保存的启动模式把游戏卡在标题
            try {
                if (lib.config.mode === "haitu_losantos") game.saveConfig("mode", "identity");
                localStorage.removeItem(lib.configprefix + "directstart");
                delete lib.mode.haitu_losantos;
                if (Array.isArray(lib.config.all?.mode)) lib.config.all.mode = lib.config.all.mode.filter(mode => mode !== "haitu_losantos");
                if (lib.config.extensionInfo?.["美元杀"]?.mode) lib.config.extensionInfo["美元杀"].mode = lib.config.extensionInfo["美元杀"].mode.filter(mode => mode !== "haitu_losantos");
                if (lib.config.mode_config) delete lib.config.mode_config.haitu_losantos;
                for (const key of ["extension_美元杀_worldSave", "extension_美元杀_worldBookButtonPosition"]) {
                    delete lib.config[key];
                }
            } catch (error) { }
            if (shouldLoadHaituCss()) {
                lib.init.css(lib.assetURL + "extension/美元杀", "haitu");
            }
            const enabled = lib.config.extension_美元杀_haitu_hideUnownedCharacter;
            if (enabled) installDollarChooseCharacter();
            installDollarBanSystem();
            ui.create.system("抽卡图鉴", async () => {
                if (typeof game.haituOpenLobby === "function") {
                    try {
                        await game.haituOpenLobby();
                        return;
                    } catch (error) {
                        console.error("美元杀：图鉴大厅打开失败，改用原面板", error);
                    }
                }
                const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                if (toolkit && typeof toolkit.loadRoleDataFile === "function") {
                    await toolkit.loadRoleDataFile(true);
                }
                openGallery();

            });
            ui.create.system("任务", async () => {
                const toolkit = game.haituGalleryDraw || lib.haituGalleryDraw;
                if (toolkit?.ready) await toolkit.ready;
                openGallery("tasks");
            });
            //test
            /*
            ui.create.system("抽卡测试", () => {
                const result = game.haituGalleryDraw.singleDraw();
                console.log("抽卡结果：", result);
                //alert("抽卡完成，已收集 " + result.saved.length + " 名武将，剩余可抽 " + result.remain + " 名武将。");
            });
            ui.create.system("十连测试", () => {
                const result = game.haituGalleryDraw.tenDraw();
                console.log("十连抽结果：", result);
                //alert("十连抽完成，已收集 " + result.saved.length + " 名武将，剩余可抽 " + result.remain + " 名武将。");
            });
            */

            installHaituDrawOrb();
            installHaituSkinOrb();
            game.haituRefreshFloatingButtons = () => {
                try { window.__haituDrawOrbRefresh?.(); } catch (error) { }
                try { window.__haituBookButtonRefresh?.(); } catch (error) { }
                try { window.__haituSkinOrbRefresh?.(); } catch (error) { }
            };
            installHaituCharacterTooltip();
            game.haituOpenGallery = openGallery;
            try {
                installDollarCatalogue();
            } catch (error) {
                console.error("美元杀：图鉴大厅安装失败", error);
            }
            installHaituTaskNotifier();
            installHaituGameLogRecorder();
            if (lib.arenaReady && !lib.arenaReady.__haituLogHook) {
                lib.arenaReady.__haituLogHook = true;
                lib.arenaReady.push(() => installHaituGameLogRecorder());
            }
            installHaituBookReader();
            installHaituWangyanClones();
            if (!lib.qhlypkg) {
                lib.qhlypkg = [];
            }
            if (!lib.qhly_groupimage) {
                lib.qhly_groupimage = {};
            }
            if (!lib.qhly_groupcolor) {
                lib.qhly_groupcolor = {};
            }
            var taici = {};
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
                    '星海蝶烬': {
                        level: "至臻",
                        translation: "星海蝶烬", info: "流萤动态皮肤，含独立出框动作与技能演出。", order: 4, skill: {},
                    },
                    '星夜言灵': {
                        level: "至臻",
                        translation: "星夜言灵",
                        info: "穿戴后启用卡芙卡动态骨骼形象；未穿戴时不会覆盖其他皮肤。",
                        order: 2,
                        skill: {},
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
                },

                forbidEditTaici: false,
            });
        },

        config: {
            haitu_skillEffects: {
                name: "技能特效",
                intro: "开启后，已分类技能发动时播放武术、法术、权术、技术、特殊五类动画。关闭后不播放动画与武将牌光效，但仍保留文字提示与战斗日志。",
                init: true,
            },
            haitu_skillEffectPosition: {
                name: "技能特效位置",
                intro: "设置技能特效的播放位置。默认在发动者武将牌上播放；选择屏幕时改为在屏幕中央播放。",
                init: 0,
                item: ["武将牌", "屏幕"],
            },
            haitu_fireflyDynamic: {
                name: "流萤动态皮肤与技能特效",
                intro: "穿戴星海蝶烬时，使用美元杀内置 Spine 播放待机、回合盘旋、失熵、天火与茧我。",
                init: true,
                onclick(value) {
                    game.saveExtensionConfig("美元杀", "haitu_fireflyDynamic", value);
                    game.haituFireflySkin?.setEnabled(value);
                },
            },
            haitu_kafkaDynamic: {
                name: "卡芙卡动态皮肤与技能特效",
                intro: "由美元杀内置的 Spine 4.2 播放器直接播放，不需要安装十周年UI或皮肤切换。使用伤害类基本牌或锦囊牌、触发颤音时挥刀出框，刀刃指向实际目标；宣剧、言灵也有专属出框特效。",
                init: true,
                onclick(value) {
                    game.saveExtensionConfig("美元杀", "haitu_kafkaDynamic", value);
                    game.haituKafkaSkin?.setEnabled(value);
                },
            },
            haitu_checkUpdate: {
                name: '<span style="color:#7be6ac">检查更新</span>',
                intro: "从 GitHub 检查新版，确认后仅下载有变化的文件。更新期间请勿退出游戏。",
                clear: true,
                onclick() { return checkDollarUpdate(game, EXTENSION_VERSION); },
            },
            version_display: {
                name: `<span style="color:#ffa348">当前版本：v${EXTENSION_VERSION}</span>`,
                clear: true,
                onclick() {
                    alert(`《美元杀》当前版本 v${EXTENSION_VERSION}`);
                },
            },
            "#sym:intro": {
                name: `
                    <div class="haitu-dollar-rules">
                        <div class="haitu-dollar-rules-title">美元规则</div>
                        <div class="haitu-dollar-rules-grid">
                            <section>
                                <strong>获取美元</strong>
                                <span>完成一局 <b>+100</b></span>
                                <span>获得胜利 <b>额外 +60</b></span>
                                <span>击败敌人 <b>额外 +20</b></span>
                                <small>AI 托管或托管状态下的击杀不计奖励</small>
                            </section>
                            <section>
                                <strong>消耗美元</strong>
                                <span>作弊 <b>-100</b></span>
                                <span>使用换将卡 <b>-5</b></span>
                                <span>自由选将 <b>不扣除</b></span>
                                <span>使用手气卡 <b>-1</b></span>
                                <span>换人/更换操作者 <b>-50</b></span>
                            </section>
                        </div>
                    </div>
                `,
                clear: true,
                nopointer: true,
            },
            extra: {
                name: "星级强化",
                intro: "开启后，武将会因星级提高获取强化效果。",
                init: true,
            },

            haitu_hideUnownedCharacter: {
                name: "真实模式",
                intro: "开启后，本机玩家在自由点将界面只能看到已抽到的武将（不足由标准包补位）；AI不会选择标准包武将。美元杀禁将仅在真实模式下影响选将。",
                init: false,
            },
            haitu_clearBanData: {
                name: "清空禁用数据",
                intro: "清除美元杀的全部禁将记录，包括 ban-data.json 和配置中的备用名单。保留图鉴、武将、背包和货币。",
                clear: true,
                async onclick() {
                    if (!confirm("确认清空美元杀全部禁将记录吗？图鉴、背包与货币会保留。")) return;
                    installDollarBanSystem();
                    const toolkit = game.haituBanToolkit || lib.haituBanToolkit;
                    if (!toolkit?.clearBannedCharacters) { alert("禁将工具未就绪，请重新进入游戏后再试。"); return; }
                    const result = await toolkit.clearBannedCharacters();
                    alert(result.fileSaved ? "禁用数据已清空并保存，即时生效。" : "当前禁用名单和备用配置已清空，但 ban-data.json 写入失败，请检查存储权限后重试。");
                },
            },
            haitu_showAiAccOverlay: {
                name: "显示AI模拟账户信息",
                intro: "开启后，在对局角色牌内显示AI账户名、美金与史诗宝珠。",
                init: true,
            },
            haitu_showGalleryButton: {
                name: "显示图鉴按钮",
                intro: "在对局中显示可拖动的抽卡图鉴按钮；关闭后该按钮隐藏，不影响其他按钮。",
                init: true,
                onclick() {
                    try { game.haituRefreshFloatingButtons?.(); } catch (error) { }
                },
            },
            haitu_showBookButton: {
                name: "显示读书按钮",
                intro: "购买《山海降临之魔法觉醒》后，在对局中显示可拖动的读书按钮；关闭后该按钮隐藏，不影响其他按钮。",
                init: true,
                onclick() {
                    try { game.haituRefreshFloatingButtons?.(); } catch (error) { }
                },
            },
            haitu_showSkinButton: {
                name: "显示换肤按钮",
                intro: "当前使用角色拥有皮肤时，在对局中显示可拖动的换肤按钮；关闭后该按钮隐藏，不影响其他按钮。",
                init: true,
                onclick() {
                    try { game.haituRefreshFloatingButtons?.(); } catch (error) { }
                },
            },
            scene: {
                name: "场景",
                init: 0,               // 0 对应“关闭”
                intro: "开启后将为对局启用不同的局内活动，可以提供额外资金来源。",
                item: ["关闭", "随机", "赏金猎人", "本源星河", "华尔街风云", "剧院"],
            },
            tip: {
                name: "场景介绍",
                "init": 2,
                intro: "配合场景，每次开启场景会有主持人介绍场景规则。",

                item: ["关闭", "开启"],
            },
            haitu_clearGalleryData: {
                name: "清空图鉴数据",
                intro: "点击后清空 data.json 中的美元、史诗宝珠、武将、碎片、星级与本地保底数据。",
                clear: true,
                onclick() {
                    if (!confirm("确认清空图鉴数据吗？该操作不可撤销。")) {
                        return;
                    }
                    clearGalleryData().then(fileSaved => {
                        if (fileSaved) {
                            alert("图鉴数据已清空（包含 data.json）。");
                        } else {
                            alert("本地配置已清空；当前环境未能写入 data.json，请检查文件写入权限。");
                        }
                    });
                },
            },
            haitu_purgeForbiddenSavedCharacters: {
                name: "清理禁用武将",
                intro: "扫描并销毁已抽到的 forbidai/unseen 武将，按品质返还史诗宝珠。",
                clear: true,
                onclick() {
                    if (!confirm("确认销毁已抽到的禁用或隐藏武将，并返还对应史诗宝珠吗？")) {
                        return;
                    }
                    purgeForbiddenSavedCharacters().then(result => {
                        if (!result || !result.success) {
                            alert("执行失败：抽卡工具未就绪，请稍后再试。");
                            return;
                        }
                        //alert("已销毁 " + result.removed.length + " 名武将，返还 " + result.refund + " 个史诗宝珠。");
                    });
                },
            },
            haitu_clearSocialChatHistory: {
                name: "清空社交聊天记录",
                intro: "点击后清空所有虚拟账户的聊天记录与未读计数。",
                clear: true,
                onclick() {
                    if (!confirm("确认清空所有社交聊天记录吗？该操作不可撤销。")) {
                        return;
                    }
                    clearSocialChatHistory().then(result => {
                        if (result && result.success) {
                            alert("社交聊天记录已清空。");
                        } else {
                            alert("清空失败：当前环境暂不可写入配置。请稍后再试。");
                        }
                    });
                },
            },
            skin: {
                name: "随机换肤",
                "init": 0,
                intro: "本扩展部分武将自带皮肤，开启后回合开始时会随机自动换肤。",

                item: ["开启", "关闭"],
            },
            haitu_resetAllVirtualAccountState: {
                name: "重置所有账号状态",
                intro: "点击后将虚拟账户的好感、美金、已结识、聊天记录与未读状态重置为 account.json 模板值。",
                clear: true,
                onclick() {
                    if (!confirm("确认重置所有账号状态吗？将回到 account.json 的初始模板状态。")) {
                        return;
                    }
                    resetAllVirtualAccountState().then(result => {
                        if (result && result.success) {
                            alert("账号状态已重置为模板值。");
                        } else {
                            alert("重置失败：当前环境暂不可写入配置。请稍后再试。");
                        }
                    });
                },
            },
            "BugFeedBack": {
                "name": "<font color=#9932CD>扩展交流群号:839180892</font><img style=width:238px src=" + lib.assetURL + "extension/美元杀/二维码.png>",
                "clear": true,
            },
        },
        help: {}, package: {
            character: {
                character: normalizedCharacterPack.character || {},
                translate: normalizedCharacterPack.translate || {},
            },
            card: {
                card: normalizedCardPack.card || {},
                translate: normalizedCardPack.translate || {},
                list: normalizedCardPack.list || [],
            },
            skill: {
                skill: {
                    ...(normalizedCardPack.skill || {}),
                    ...(starSkills || {}),
                },
                translate: {
                    ...(normalizedCardPack.translate || {}),
                    ...(starSkillTranslate || {}),
                },
            },
            intro: "武将抽取、图鉴、任务与社交扩展，收集、背包和任务进度保存在 data.json。",
            author: "Sunny&&秋凉 明",
            diskURL: "",
            forumURL: "",
            version: EXTENSION_VERSION,
        }, files: { "character": [], "card": [], "skill": [], "audio": [] }
    }
};


