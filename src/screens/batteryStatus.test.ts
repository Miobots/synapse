import assert from 'node:assert/strict'
import test from 'node:test'
import { batteryStatus } from './batteryStatus.ts'

test('battery shows unknown, fresh and last-known readings independently', () => {
  assert.deepEqual(batteryStatus({ batteryFresh: false }), { label: 'Battery unknown', charging: false })
  const battery = { percentage: 0, is_charging: true, voltage: 12 }
  const batteryAtMs = new Date(2026, 11, 5, 9, 7).getTime()
  assert.deepEqual(batteryStatus({ battery, batteryAtMs, batteryFresh: true }), { label: '0%', charging: true })
  assert.deepEqual(batteryStatus({ battery, batteryAtMs, batteryFresh: false }), {
    label: '0% · Last known at 09:07',
    charging: false,
  })
})
