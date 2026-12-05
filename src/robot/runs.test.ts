import assert from 'node:assert/strict'
import test from 'node:test'
import {
  NO_RUNS,
  describeDock,
  describePatrol,
  dockFeedback,
  dockResult,
  patrolFeedback,
  patrolResult,
  patrolStarted,
} from './runs.ts'
import { isPatrolStartPayload } from '../protocol/index.ts'

test('dock feedback shows phase and attempt; the result ends the run', () => {
  let runs = dockFeedback(NO_RUNS, { action: 'dock', trigger: 'command', phase: 'navigating', attempt: 1 })
  runs = dockFeedback(runs, { action: 'dock', trigger: 'command', phase: 'retrying', attempt: 2 })
  assert.equal(describeDock(runs.dock!), 'Trying again from another angle · attempt 2')

  runs = dockResult(runs, { action: 'dock', trigger: 'command', success: false, attempts: 3, reason: 'DOCK_NOT_FOUND' })
  assert.deepEqual(runs.dock!.result, { success: false, reason: 'DOCK_NOT_FOUND' })
  assert.equal(describeDock(runs.dock!), 'Docking failed after 3 attempts: DOCK_NOT_FOUND')

  // Feedback after a result is a new run.
  runs = dockFeedback(runs, { action: 'undock', trigger: 'command', phase: 'undocking', attempt: 1 })
  assert.equal(runs.dock!.result, undefined)
})

test('a run the robot started on low battery is shown as such', () => {
  let runs = dockFeedback(NO_RUNS, { action: 'dock', trigger: 'low_battery', phase: 'approaching', attempt: 1 })
  assert.match(describeDock(runs.dock!), /^Docking on its own — battery low\. Lining up/)
  runs = dockResult(runs, { action: 'dock', trigger: 'low_battery', success: true, attempts: 1 })
  assert.equal(describeDock(runs.dock!), 'Docking on its own — battery low. Docked.')
})

test('patrol progress is keyed by patrol_id and shows lap and stop of N', () => {
  let runs = patrolStarted(NO_RUNS, { patrol_id: 'p1', waypoints: [{ region: 'kitchen' }, { region: 'gym' }, { region: 'bedroom' }], laps: 2 })
  assert.equal(describePatrol(runs.patrol!), 'Patrol starting…')
  runs = patrolFeedback(runs, { patrol_id: 'p1', lap: 2, waypoint_index: 1 })
  assert.equal(describePatrol(runs.patrol!), 'Lap 2 of 2 · stop 2 of 3')
  runs = patrolResult(runs, { patrol_id: 'p1', success: false, laps_done: 1, waypoints_reached: 4, reason: 'stopped' })
  assert.equal(describePatrol(runs.patrol!), 'Patrol ended early (stopped) after 4 stops.')
})

test('a replaced patrol is retired: its late messages are ignored', () => {
  let runs = patrolStarted(NO_RUNS, { patrol_id: 'p1', waypoints: [{ region: 'a' }, { region: 'b' }] })
  runs = patrolStarted(runs, { patrol_id: 'p2', waypoints: [{ region: 'a' }, { region: 'b' }] })
  const before = runs
  runs = patrolFeedback(runs, { patrol_id: 'p1', lap: 1, waypoint_index: 1 })
  runs = patrolResult(runs, { patrol_id: 'p1', success: false, laps_done: 0, waypoints_reached: 1, reason: 'stopped' })
  assert.equal(runs, before)
  assert.equal(runs.patrol!.patrol_id, 'p2')
})

test('a patrol the Brain scheduled is adopted from its feedback; feedback before our ACK keeps its progress', () => {
  let runs = patrolFeedback(NO_RUNS, { patrol_id: 'sched', lap: 1, waypoint_index: 0 })
  assert.equal(describePatrol(runs.patrol!), 'Lap 1 · stop 1')
  runs = patrolStarted(runs, { patrol_id: 'sched', waypoints: [{ region: 'a' }, { region: 'b' }] })
  assert.equal(describePatrol(runs.patrol!), 'Lap 1 of 1 · stop 1 of 2')
})

test('a patrol of one place is a patrol: the protocol takes it and progress reads stop 1 of 1', () => {
  const start = { patrol_id: 'p1', waypoints: [{ region: 'kitchen' }] }
  assert.ok(isPatrolStartPayload(start))
  const runs = patrolFeedback(patrolStarted(NO_RUNS, start), { patrol_id: 'p1', lap: 1, waypoint_index: 0 })
  assert.equal(describePatrol(runs.patrol!), 'Lap 1 of 1 · stop 1 of 1')
})
