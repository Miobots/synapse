import assert from 'node:assert/strict'
import test from 'node:test'
import { headerTitleForRoute, popRoute, pushRoute, rootTabForRoute, selectRootTab } from './routes.ts'

test('nested destinations belong to the correct root tab', () => {
  assert.equal(rootTabForRoute('map'), 'robot')
  assert.equal(rootTabForRoute('controls'), 'robot')
  assert.equal(rootTabForRoute('camera'), 'robot')
  assert.equal(rootTabForRoute('call'), 'robot')
  assert.equal(rootTabForRoute('tasks'), 'activity')
  assert.equal(rootTabForRoute('devices'), 'household')
  assert.equal(rootTabForRoute('audit'), 'activity')
  assert.equal(rootTabForRoute('schedule'), 'home')
  assert.equal(rootTabForRoute('members'), 'household')
  assert.equal(rootTabForRoute('privacy'), 'household')
  assert.equal(rootTabForRoute('setup'), 'household')
})

test('all four root destinations can be selected', () => {
  for (const tab of ['home', 'robot', 'activity', 'household'] as const) {
    assert.deepEqual(selectRootTab(['robot', 'map'], tab), [tab])
  }
})

test('root tab selection resets to that tab and nested navigation can return', () => {
  const nested = pushRoute(['robot'], 'map')
  assert.deepEqual(nested, ['robot', 'map'])
  assert.deepEqual(popRoute(nested), ['robot'])
  assert.deepEqual(selectRootTab(nested, 'activity'), ['activity'])
})

test('pushing the current destination does not add a duplicate route', () => {
  assert.deepEqual(pushRoute(['activity', 'tasks'], 'tasks'), ['activity', 'tasks'])
})

test('nested destinations have dedicated header titles', () => {
  assert.equal(headerTitleForRoute('controls'), 'Drive Brian')
  assert.equal(headerTitleForRoute('devices'), 'Devices')
  assert.equal(headerTitleForRoute('audit'), 'Activity log')
  assert.equal(headerTitleForRoute('setup'), 'Setup')
  assert.equal(headerTitleForRoute('privacy'), 'Privacy')
  assert.equal(headerTitleForRoute('schedule'), 'Reminders')
  assert.equal(headerTitleForRoute('tasks'), 'Reminders')
})
