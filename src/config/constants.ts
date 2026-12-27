// Game constants extracted for centralised management

export const CANVAS_W = 1024
export const CANVAS_H = 576

export const GROUND_HEIGHT = 100
export const PATH_HEIGHT = 40
export const GROUND_Y = CANVAS_H - GROUND_HEIGHT

export const PLANT_X = 150
export const PLANT_Y = CANVAS_H - 120

/** Lowest world row shown in the scene; the soil panel continues the ground below it. */
export const VISIBLE_H = 524

export const STAGES_PER_LEVEL = 5
export const BOSS_INTERVAL = 5

/** Plant level that makes the Sol Generator available */
export const SOL_GENERATOR_LEVEL = 500

export const PORTAL_WIDTH_RATIO = 0.1

export const MAX_PARTICLES = 200
export const MAX_PARTICLES_LOW_PERF = 50

export const SUB_STEP_SIZE = 0.05
export const MAX_DT = 3600
/** Shorter absences are not worth a welcome-back notice. */
export const WELCOME_BACK_MIN_SECONDS = 60
/** Offline time simulated per frame, so a long absence is caught up over many frames. */
export const OFFLINE_CATCHUP_CHUNK_SECONDS = 60
export const MAX_ATTACK_SPEED = 10

export const HEAL_KILL_THRESHOLD = 1000
export const MAX_COINS = 100

export const SAVE_INTERVAL = 10000
export const UI_SYNC_INTERVAL = 100

// Backward-compatible aliases
export { CANVAS_H as INTERNAL_H, CANVAS_W as INTERNAL_W }
