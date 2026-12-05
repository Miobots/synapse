import type {
  DockFeedbackPayload,
  DockResultPayload,
  PatrolFeedbackPayload,
  PatrolResultPayload,
  PatrolStartPayload,
} from '../protocol/index.ts'

/**
 * S4 — what the robot is doing about docking and patrol, from its own feedback and results.
 *
 * The Brain re-wraps these, so the envelope's `corr_id` is not the one our command had. Dock state
 * is therefore "the current run" — the robot only runs one, and may start it itself on low
 * battery — and patrol state is keyed by `patrol_id`.
 */
export interface DockRun {
  action: DockFeedbackPayload['action']
  trigger: DockFeedbackPayload['trigger']
  phase?: DockFeedbackPayload['phase']
  attempt: number
  /** Set once the run ended. */
  result?: { success: boolean; reason?: string }
}

export interface PatrolRun {
  patrol_id: string
  /** Known only for a patrol this app started; a Brain-scheduled one arrives as feedback alone. */
  waypoints?: number
  laps?: number
  lap?: number
  /** Index of the waypoint just reached. */
  waypointIndex?: number
  result?: Pick<PatrolResultPayload, 'success' | 'laps_done' | 'waypoints_reached' | 'reason'>
}

export interface Runs {
  dock?: DockRun
  patrol?: PatrolRun
  /** Patrols replaced by a newer one. A late message about them must not overwrite the current. */
  retired: string[]
}

export const NO_RUNS: Runs = { retired: [] }

export function dockFeedback(runs: Runs, fb: DockFeedbackPayload): Runs {
  // Feedback after a result is a new run, and each feedback carries the whole picture: replace.
  return { ...runs, dock: { action: fb.action, trigger: fb.trigger, phase: fb.phase, attempt: fb.attempt } }
}

export function dockResult(runs: Runs, result: DockResultPayload): Runs {
  return {
    ...runs,
    dock: {
      action: result.action,
      trigger: result.trigger,
      phase: runs.dock?.phase,
      attempt: result.attempts,
      result: { success: result.success, ...(result.reason ? { reason: result.reason } : {}) },
    },
  }
}

/** Make `patrolId` current, retiring whatever was current before. */
function adopt(runs: Runs, patrolId: string): Runs {
  if (runs.patrol?.patrol_id === patrolId) return runs
  // ponytail: keeps the last 20 retired ids; a message about an older one would be adopted.
  const retired = runs.patrol ? [...runs.retired, runs.patrol.patrol_id].slice(-20) : runs.retired
  return { ...runs, retired, patrol: { patrol_id: patrolId } }
}

/** The Brain accepted our `patrol.start`. A second start replaces a running patrol on the robot. */
export function patrolStarted(runs: Runs, start: PatrolStartPayload): Runs {
  const next = adopt(runs, start.patrol_id)
  return { ...next, patrol: { ...next.patrol!, waypoints: start.waypoints.length, laps: start.laps ?? 1 } }
}

export function patrolFeedback(runs: Runs, fb: PatrolFeedbackPayload): Runs {
  if (runs.retired.includes(fb.patrol_id)) return runs
  const next = adopt(runs, fb.patrol_id)
  return { ...next, patrol: { ...next.patrol!, lap: fb.lap, waypointIndex: fb.waypoint_index } }
}

export function patrolResult(runs: Runs, result: PatrolResultPayload): Runs {
  if (runs.retired.includes(result.patrol_id)) return runs
  const next = adopt(runs, result.patrol_id)
  const { success, laps_done, waypoints_reached, reason } = result
  return { ...next, patrol: { ...next.patrol!, result: { success, laps_done, waypoints_reached, ...(reason ? { reason } : {}) } } }
}

const DOCK_PHASE: Record<DockFeedbackPayload['phase'], string> = {
  navigating: 'Heading to the dock',
  approaching: 'Lining up with the dock',
  retrying: 'Trying again from another angle',
  undocking: 'Backing off the dock',
}

/** The dock run in words. Failure codes are the robot's own (`DOCK_NOT_FOUND`…), shown as given. */
export function describeDock(run: DockRun): string {
  const who = run.trigger === 'low_battery' ? 'Docking on its own — battery low. ' : ''
  if (run.result) {
    const what = run.action === 'dock' ? 'Docked' : 'Left the dock'
    return run.result.success
      ? `${who}${what}.`
      : `${who}${run.action === 'dock' ? 'Docking' : 'Undocking'} failed after ${run.attempt} attempt${run.attempt === 1 ? '' : 's'}${run.result.reason ? `: ${run.result.reason}` : '.'}`
  }
  return `${who}${run.phase ? DOCK_PHASE[run.phase] : 'Working'} · attempt ${run.attempt}`
}

export function describePatrol(run: PatrolRun): string {
  if (run.result) {
    return run.result.success
      ? `Patrol finished: ${run.result.laps_done} lap${run.result.laps_done === 1 ? '' : 's'}.`
      : `Patrol ended early (${run.result.reason ?? 'no reason given'}) after ${run.result.waypoints_reached} stop${run.result.waypoints_reached === 1 ? '' : 's'}.`
  }
  if (run.lap === undefined || run.waypointIndex === undefined) return 'Patrol starting…'
  const lap = run.laps ? `Lap ${run.lap} of ${run.laps}` : `Lap ${run.lap}`
  const stop = run.waypoints ? `stop ${run.waypointIndex + 1} of ${run.waypoints}` : `stop ${run.waypointIndex + 1}`
  return `${lap} · ${stop}`
}
