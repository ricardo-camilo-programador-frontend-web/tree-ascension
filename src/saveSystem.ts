import { STAGES_PER_LEVEL } from './config/constants'
import { calculateMaxHp, createInitialState, type GameState, getOfflineSeconds } from './game'

const SAVE_KEY = 'plant_clicker_save'
const BACKUP_KEY = 'plant_clicker_save_backup'
const INTEGRITY_SALT = 'plant_clicker_secure_salt_v1'
const CURRENT_VERSION = 1

export interface SaveData {
  version: number
  timestamp: number
  player: {
    level: number
    /** Absent in saves made before growth was persisted */
    stage?: number
    evolutionProgress?: number
    energy: number
    hp: number
    maxHp: number
  }
  progress: {
    wave: number
    enemiesKilled: number
    wavesCompleted: number
  }
  upgrades: {
    levels: Record<string, number>
    grassEvolutions: string[]
  }
  skills: Record<string, { level: number; evolutions: string[] }>
  prestige: {
    resets: number
    bonus: number
    upgrades: Record<string, number>
  }
  stats: {
    totalEnergyGenerated: number
    totalClicks: number
    totalPlayTime: number
  }
  plantStats: {
    baseDamage: number
    damageMultiplier: number
    attackSpeedMultiplier: number
  }
}

export interface SignedSave {
  data: SaveData
  signature: string
}

// Simple hash function for integrity check (DJB2 variant)
function generateHash(str: string): string {
  let hash = 5381
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i) /* hash * 33 + c */
  }
  return hash.toString(16)
}

function mapStateToSave(state: GameState): SaveData {
  return {
    version: CURRENT_VERSION,
    // Unsimulated offline time stays owed: saving earlier by that amount keeps it for the next load.
    timestamp: Date.now() - state.pendingOfflineSeconds * 1000,
    player: {
      level: state.plant.level,
      stage: state.plant.stage,
      evolutionProgress: state.plant.evolutionProgress,
      energy: state.energy,
      hp: state.playerHealth,
      maxHp: state.maxPlayerHealth,
    },
    progress: {
      wave: state.wave,
      enemiesKilled: state.stats.enemiesKilled,
      wavesCompleted: state.stats.wavesCompleted,
    },
    upgrades: {
      levels: {
        damageLevel: state.upgrades.damageLevel,
        speedLevel: state.upgrades.speedLevel,
        clickLevel: state.upgrades.clickLevel,
        energyLevel: state.upgrades.energyLevel,
        evolutionSpeedLevel: state.upgrades.evolutionSpeedLevel,
        grassLevel: state.upgrades.grassLevel,
      },
      grassEvolutions: state.upgrades.grassEvolutions,
    },
    skills: {
      sunBurst: {
        level: state.abilities.sunBurst.level,
        evolutions: state.abilities.sunBurst.evolutions,
      },
      rootEntangle: {
        level: state.abilities.rootEntangle.level,
        evolutions: state.abilities.rootEntangle.evolutions,
      },
      poisonCloud: {
        level: state.abilities.poisonCloud.level,
        evolutions: state.abilities.poisonCloud.evolutions,
      },
      solGenerator: {
        level: state.abilities.solGenerator.level,
        evolutions: state.abilities.solGenerator.evolutions,
      },
    },
    prestige: {
      resets: state.resets,
      bonus: state.prestige.points,
      upgrades: { ...state.prestige.upgrades },
    },
    stats: {
      totalEnergyGenerated: state.stats.totalEnergyGenerated,
      totalClicks: state.stats.totalClicks,
      totalPlayTime: state.timers.gameTime,
    },
    plantStats: {
      baseDamage: state.plant.baseDamage,
      damageMultiplier: state.plant.damageMultiplier,
      attackSpeedMultiplier: state.plant.attackSpeedMultiplier,
    },
  }
}

/** Growth inside the current level; anything missing or corrupted restarts the level. */
function restoreGrowth({ stage, evolutionProgress }: SaveData['player']): {
  stage: number
  evolutionProgress: number
} {
  if (!Number.isInteger(stage) || stage === undefined || stage < 1 || stage > STAGES_PER_LEVEL) {
    return { stage: 1, evolutionProgress: 0 }
  }
  const isValidProgress =
    evolutionProgress !== undefined && Number.isFinite(evolutionProgress) && evolutionProgress >= 0
  return { stage, evolutionProgress: isValidProgress ? evolutionProgress : 0 }
}

function mapSaveToState(save: SaveData): GameState {
  const state = createInitialState()
  state.lastTimestamp = Date.now()
  state.pendingOfflineSeconds = getOfflineSeconds(save.timestamp)

  // Restore player
  state.plant.level = save.player.level
  Object.assign(state.plant, restoreGrowth(save.player))
  state.energy = save.player.energy
  state.playerHealth = save.player.hp
  state.maxPlayerHealth = save.player.maxHp

  // Recalculate Max HP based on level to ensure consistency with new formula
  const calculatedMaxHp = calculateMaxHp(state.plant.level)
  if (state.maxPlayerHealth !== calculatedMaxHp) {
    // If max HP changed (e.g. formula update), adjust current HP proportionally
    if (state.playerHealth >= state.maxPlayerHealth) {
      state.playerHealth = calculatedMaxHp
    } else {
      const ratio = state.playerHealth / state.maxPlayerHealth
      state.playerHealth = Math.floor(calculatedMaxHp * ratio)
    }
    state.maxPlayerHealth = calculatedMaxHp
  }

  // Restore progress
  state.wave = save.progress.wave
  state.stats.enemiesKilled = save.progress.enemiesKilled || 0
  state.stats.wavesCompleted = save.progress.wavesCompleted || 0

  // Restore upgrades
  if (save.upgrades?.levels) {
    state.upgrades.damageLevel = save.upgrades.levels.damageLevel || 1
    state.upgrades.speedLevel = save.upgrades.levels.speedLevel || 1
    state.upgrades.clickLevel = save.upgrades.levels.clickLevel || 1
    state.upgrades.energyLevel = save.upgrades.levels.energyLevel || 1
    state.upgrades.evolutionSpeedLevel = save.upgrades.levels.evolutionSpeedLevel || 1
    state.upgrades.grassLevel = save.upgrades.levels.grassLevel || 0
    state.upgrades.grassEvolutions = save.upgrades.grassEvolutions || []
  } else if (
    save.upgrades
    && typeof (save.upgrades as Record<string, unknown>).damageLevel === 'number'
  ) {
    // Legacy fallback if structure was different
    const oldUpgrades = save.upgrades as Record<string, unknown>
    for (const key of Object.keys(state.upgrades)) {
      if (typeof oldUpgrades[key] === 'number') {
        ;(state.upgrades as Record<string, unknown>)[key] = oldUpgrades[key]
      }
    }
  }

  // Restore skills
  if (save.skills) {
    if (save.skills.sunBurst) {
      state.abilities.sunBurst.level = save.skills.sunBurst.level
      state.abilities.sunBurst.evolutions = save.skills.sunBurst.evolutions || []
    }
    if (save.skills.rootEntangle) {
      state.abilities.rootEntangle.level = save.skills.rootEntangle.level
      state.abilities.rootEntangle.evolutions = save.skills.rootEntangle.evolutions || []
    }
    if (save.skills.poisonCloud) {
      state.abilities.poisonCloud.level = save.skills.poisonCloud.level
      state.abilities.poisonCloud.evolutions = save.skills.poisonCloud.evolutions || []
    }
    if (save.skills.solGenerator) {
      state.abilities.solGenerator.level = save.skills.solGenerator.level
      state.abilities.solGenerator.evolutions = save.skills.solGenerator.evolutions || []
    }
  }

  // Restore prestige
  state.resets = save.prestige.resets
  state.prestige.points = save.prestige.bonus
  state.prestige.upgrades = { ...state.prestige.upgrades, ...save.prestige.upgrades }

  // Restore stats
  state.stats.totalEnergyGenerated = save.stats.totalEnergyGenerated
  state.stats.totalClicks = save.stats.totalClicks || 0

  // Restore play time — adjust gameTime forward by saved play time
  if (save.stats.totalPlayTime > 0) {
    state.timers.gameTime = save.stats.totalPlayTime
  }

  // Restore persisted plant stats (C1 fix: baseDamage must survive reload)
  const hasPlantStats = !!save.plantStats
  if (hasPlantStats) {
    state.plant.baseDamage = save.plantStats!.baseDamage || state.plant.baseDamage
    state.plant.damageMultiplier = save.plantStats!.damageMultiplier || state.plant.damageMultiplier
    state.plant.attackSpeedMultiplier =
      save.plantStats!.attackSpeedMultiplier || state.plant.attackSpeedMultiplier
  } else {
    // Legacy saves without plantStats — recompute derived stats from upgrade levels
    state.plant.damageMultiplier = 1.15 ** (state.upgrades.damageLevel - 1)
    state.plant.attackSpeedMultiplier = 1.1 ** (state.upgrades.speedLevel - 1)
    // Recompute baseDamage from total evolutions: baseDamage = 5 * 2^(totalEvolutions)
    const totalEvolutions = (state.plant.level - 1) * 5 + 4 // stage 1-5 → 4 evolutions per level cycle
    state.plant.baseDamage = 5 * 2 ** totalEvolutions
  }

  // Recalculate energy multiplier from upgrade level (always derived from energyLevel)
  state.energyMultiplier = 1.12 ** (state.upgrades.energyLevel - 1)

  // Apply prestige bonuses — only for legacy saves (new saves already have prestige baked into plantStats)
  if (!hasPlantStats) {
    state.plant.baseDamage *= 1 + state.prestige.upgrades.soulRoots * 0.1
  }
  state.energyMultiplier *= 1 + state.prestige.upgrades.ancientSun * 0.15

  return state
}

function validateSaveData(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false

  const obj = data as Record<string, unknown>

  // Basic schema check
  if (typeof obj.version !== 'number' || !Number.isFinite(obj.version)) return false

  const player = obj.player as Record<string, unknown> | undefined
  if (!player || typeof player.energy !== 'number' || !Number.isFinite(player.energy)) return false

  // Logical limits check (Number.isFinite rejects NaN and Infinity)
  if (player.energy < 0 || player.energy > 1e308) return false

  const progress = obj.progress as Record<string, unknown> | undefined
  if (progress) {
    if (
      typeof progress.wave !== 'number'
      || !Number.isFinite(progress.wave)
      || progress.wave < 0
      || progress.wave > 1e6
    )
      return false
    if (typeof progress.enemiesKilled !== 'number' && progress.enemiesKilled !== undefined)
      return false
  }

  // Validate plantStats if present
  const plantStats = obj.plantStats as Record<string, unknown> | undefined
  if (plantStats) {
    if (
      typeof plantStats.baseDamage !== 'number'
      || !Number.isFinite(plantStats.baseDamage)
      || plantStats.baseDamage <= 0
    )
      return false
    if (
      typeof plantStats.damageMultiplier !== 'number'
      || !Number.isFinite(plantStats.damageMultiplier)
      || plantStats.damageMultiplier <= 0
    )
      return false
  }

  return true
}

export const saveGame = (state: GameState) => {
  try {
    const saveData = mapStateToSave(state)
    const json = JSON.stringify(saveData)
    const signature = generateHash(json + INTEGRITY_SALT)

    const signedSave: SignedSave = {
      data: saveData,
      signature,
    }

    const finalString = JSON.stringify(signedSave)

    // Write primary save FIRST, then demote old primary to backup (M2 fix)
    const currentSave = localStorage.getItem(SAVE_KEY)

    try {
      localStorage.setItem(SAVE_KEY, finalString)
    } catch {
      // QuotaExceededError — try removing backup to make space, then retry
      localStorage.removeItem(BACKUP_KEY)
      try {
        localStorage.setItem(SAVE_KEY, finalString)
      } catch {
        console.error('Cannot save — localStorage is completely full')
        return
      }
    }

    // Promote the old primary save to backup (only after new write succeeded)
    if (currentSave) {
      try {
        localStorage.setItem(BACKUP_KEY, currentSave)
      } catch {
        // Backup write failed (quota) — primary is already saved, just skip backup
        console.warn('localStorage full, saved without backup')
      }
    }
  } catch (e) {
    console.error('Failed to save game', e)
  }
}

export const loadGame = (): GameState | null => {
  try {
    const saveString = localStorage.getItem(SAVE_KEY)
    if (!saveString) {
      // Try legacy save
      const legacySave = localStorage.getItem('idleTD_save')
      if (legacySave) {
        try {
          const parsed = JSON.parse(legacySave)
          // Legacy save format might be { data: GameState, hash: string } or just GameState
          const stateData = parsed.data || parsed

          // Map legacy state through SaveData pipeline to validate and normalize (C5 fix)
          if (stateData && typeof stateData.energy === 'number') {
            const tempState = stateData as Partial<GameState>
            const saveData = mapStateToSave(tempState as GameState)
            // Validate the mapped data before trusting it
            if (validateSaveData(saveData)) {
              const migratedState = mapSaveToState(saveData)
              // Save in new format and clean up legacy key
              saveGame(migratedState)
              localStorage.removeItem('idleTD_save')
              return migratedState
            }
          }
          console.warn('Legacy save failed validation, discarding')
          localStorage.removeItem('idleTD_save')
        } catch (e) {
          console.error('Failed to migrate legacy save', e)
          localStorage.removeItem('idleTD_save')
        }
      }
      return null
    }

    return parseAndValidateSave(saveString)
  } catch (e) {
    console.error('Failed to load game, attempting backup', e)
    return restoreFromBackup()
  }
}

export const restoreFromBackup = (): GameState | null => {
  try {
    const backupString = localStorage.getItem(BACKUP_KEY)
    if (!backupString) return null

    console.warn('Restoring from backup...')
    return parseAndValidateSave(backupString)
  } catch (e) {
    console.error('Failed to restore backup', e)
    return null
  }
}

function parseAndValidateSave(jsonString: string): GameState | null {
  try {
    const signedSave: SignedSave = JSON.parse(jsonString)

    if (!signedSave.data || !signedSave.signature) {
      throw new Error('Invalid save format')
    }

    // Verify signature
    const calculatedSignature = generateHash(JSON.stringify(signedSave.data) + INTEGRITY_SALT)
    if (calculatedSignature !== signedSave.signature) {
      throw new Error('Save signature mismatch (corrupted or tampered)')
    }

    // Validate data
    if (!validateSaveData(signedSave.data)) {
      throw new Error('Save data validation failed')
    }

    // Migration logic could go here
    if (signedSave.data.version < CURRENT_VERSION) {
      // migrate(signedSave.data);
    }

    return mapSaveToState(signedSave.data)
  } catch {
    return null
  }
}

export const exportSave = (state: GameState): string => {
  const saveData = mapStateToSave(state)
  const json = JSON.stringify(saveData)
  const signature = generateHash(json + INTEGRITY_SALT)
  const signedSave: SignedSave = { data: saveData, signature }
  // UTF-8 safe base64 encoding (chunked to avoid stack overflow on large saves)
  const jsonString = JSON.stringify(signedSave)
  const bytes = new TextEncoder().encode(jsonString)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary)
}

export const importSave = (base64String: string): GameState => {
  try {
    // UTF-8 safe base64 decoding
    const binaryString = atob(base64String)
    const bytes = Uint8Array.from(binaryString, c => c.charCodeAt(0))
    const jsonString = new TextDecoder().decode(bytes)
    const state = parseAndValidateSave(jsonString)
    if (!state) throw new Error('Failed to parse save')
    return state
  } catch (e) {
    console.error('Import failed', e)
    throw new Error('Invalid save string')
  }
}

export const resetSave = () => {
  localStorage.removeItem(SAVE_KEY)
  localStorage.removeItem(BACKUP_KEY)
}
