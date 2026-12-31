export const KAFKA_SKIN_NAME = "星夜言灵";
const resource = {
    // 相对美元杀扩展目录，由扩展内置的 Spine 4.2 播放器读取（不经过十周年UI）。
    name: "kafka-dynamic/character1",
    version: "4.2", json: false, alpha: true, unpackPremultipliedAlpha: false,
};
const characterSlots = [
    "hair_back_wisp", "hair_back_lower", "hair_back_middle", "hair_back_upper",
    "hair_tie_tail", "hair_back_crown", "legs", "front_lock_neck", "face", "torso",
    "arms_art", "coat_right_art", "coat_left_art", "front_lock_left",
    "hair_front_main", "hair_front_wisp", "glasses", "pose_sword_ready",
    "pose_sword_slash", "pose_rope_reach", "pose_rope_pull",
];
const backgroundSlots = [
    "bg_sky", ...Array.from({ length: 10 }, (_, i) => "bg_star_" + String(i).padStart(2, "0")),
    "bg_clouds", "bg_architecture", "bg_tower_halo", "bg_tower_aura",
    "bg_windows_right", "bg_windows_left",
    ...Array.from({ length: 20 }, (_, i) => "bg_city_light_" + String(i).padStart(2, "0")),
    ...Array.from({ length: 5 }, (_, i) => [
        "bg_ground_dimmer_" + i, "bg_ground_light_" + i, "bg_ground_reflection_" + i,
    ]).flat(),
];
const effectSlots = [
    "target_card", "judgment_area", "plan_card",
    ...Array.from({ length: 7 }, (_, i) => "thread_" + i),
    "moving_plan", "snare", "blade", "blade_echo_0", "blade_echo_1",
    "impact_0", "impact_1", "impact_2", "control_frame", "hit_halo",
    ...Array.from({ length: 10 }, (_, i) => "spark_" + i),
];
const action = name => ({
    ...resource, action: name, x: [-94.5, 0.5], y: [-14.4, 0], scale: 0.45,
    hideSlots: [...backgroundSlots, "target_card", "judgment_area", "plan_card"],
});
const attackEffectSlots = [
    "blade", "blade_echo_0", "blade_echo_1", "impact_0", "impact_1", "impact_2", "hit_halo",
    ...Array.from({ length: 10 }, (_, i) => "spark_" + i),
];

export const kafkaSkinConfig = {
    ...resource,
    skinName: KAFKA_SKIN_NAME,
    action: "idle",
    x: [0, -0.664], y: [0, -1], scale: 0.656, angle: 0, speed: 1,
    hideSlots: [...backgroundSlots, ...effectSlots],
    beijing: {
        ...resource, action: "background_loop",
        x: [0, -0.976], y: [0, -0.076], scale: 0.6,
        hideSlots: [...characterSlots, ...effectSlots],
    },
    gongji: {
        ...resource, action: "chanyin", scale: 0.8, angle: 0,
        hideSlots: [...backgroundSlots, "target_card", "judgment_area", "plan_card", "moving_plan"],
    },
    teshu: { ...action("yanling"), whitelist: [] },
    kafkaSkills: {
        xuanju: { ...action("xuanju"), cue: 2.05, duration: 2.8 },
        chanyin: { ...action("chanyin"), cue: 0.95, duration: 2.15 },
        yanling: { ...action("yanling"), cue: 0.65, duration: 3.4 },
    },
    kafkaEffectHideSlots: [...characterSlots, ...backgroundSlots, "target_card", "judgment_area", "plan_card"],
    kafkaAttack: {
        actorHideSlots: [...backgroundSlots, ...effectSlots],
        effect: {
            ...resource, action: "chanyin", scale: 0.8, angle: 0,
            hideSlots: [...characterSlots, ...backgroundSlots, ...effectSlots.filter(name => !attackEffectSlots.includes(name))],
        },
        stage: { x: 210, y: 32 },
        launch: { x: 452.9918301, y: 341.3826715 },
        target: { x: 760, y: 300 },
        margin: 12,
    },
    kafkaTransfer: {
        actor: { ...resource, action: "xuanju", scale: 0.8, angle: 0, hideSlots: [...backgroundSlots, ...effectSlots] },
        effect: {
            ...resource, action: "xuanju", scale: 0.8, angle: 0,
            hideSlots: [...characterSlots, ...backgroundSlots, ...effectSlots.filter(name => !["thread_0", "thread_1", "snare"].includes(name))],
        },
        start: 0.35, arc: 40, judgeSlotSize: 24, threadWidth: 256,
    },
    kafkaControl: {
        actor: { ...resource, action: "yanling", scale: 0.8, angle: 0, hideSlots: [...backgroundSlots, ...effectSlots] },
        effect: {
            ...resource, action: "yanling", scale: 0.8, angle: 0,
            hideSlots: [...characterSlots, ...backgroundSlots, ...effectSlots.filter(name => !["thread_4", "thread_5", "thread_6", "control_frame", "hit_halo"].includes(name))],
        },
        frameScale: 1.15,
    },
};
