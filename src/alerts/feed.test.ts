import assert from 'node:assert/strict'
import test from 'node:test'
import type { AlertPayload } from '../protocol/index.ts'
import { ackPending, ackRefused, listAlerts, reconcileOnConnect, unackedCount, upsertAlert, type AlertFeed } from './feed.ts'

const alert = (id: string, over: Partial<AlertPayload> = {}): AlertPayload => ({
  alert_id: id,
  severity: 'warning',
  code: 'LOW_BATTERY',
  text: 'Battery is low.',
  at_ms: 1000,
  count: 1,
  dedupe_key: 'LOW_BATTERY',
  ...over,
})

test('an update replaces the earlier copy by alert_id, and a re-send does not duplicate', () => {
  let feed: AlertFeed = {}
  feed = upsertAlert(feed, alert('a'))
  feed = upsertAlert(feed, alert('a', { count: 3, at_ms: 2000 }))
  feed = upsertAlert(feed, alert('a', { count: 3, at_ms: 2000 }))
  assert.equal(listAlerts(feed).length, 1)
  assert.equal(feed.a!.count, 3)
})

test('newest at_ms first; unacked counted overall and by severity', () => {
  let feed: AlertFeed = {}
  feed = upsertAlert(feed, alert('old', { at_ms: 1 }))
  feed = upsertAlert(feed, alert('new', { at_ms: 3, severity: 'critical' }))
  feed = upsertAlert(feed, alert('mid', { at_ms: 2, acked_at_ms: 5 }))
  assert.deepEqual(listAlerts(feed).map((a) => a.alert_id), ['new', 'mid', 'old'])
  assert.equal(unackedCount(feed), 2)
  assert.equal(unackedCount(feed, 'critical'), 1)
})

test('a tap is pending until the Brain says acked_at_ms; a count bump meanwhile keeps it pending', () => {
  let feed = upsertAlert({}, alert('a'))
  feed = ackPending(feed, 'a')
  assert.equal(feed.a!.acking, true)
  assert.equal(feed.a!.acked_at_ms, undefined)
  assert.equal(unackedCount(feed), 1)

  feed = upsertAlert(feed, alert('a', { count: 2 }))
  assert.equal(feed.a!.acking, true)

  feed = upsertAlert(feed, alert('a', { count: 2, acked_at_ms: 9 }))
  assert.equal(feed.a!.acking, undefined)
  assert.equal(unackedCount(feed), 0)
})

test('a refusal reverts the pending ack and keeps the reason', () => {
  let feed = ackPending(upsertAlert({}, alert('a')), 'a')
  feed = ackRefused(feed, 'a', 'Mio is still tipped over.')
  assert.equal(feed.a!.acking, false)
  assert.equal(feed.a!.ackError, 'Mio is still tipped over.')
  // Tapping again clears the old reason.
  assert.equal(ackPending(feed, 'a').a!.ackError, undefined)
})

test('reconnect drops unacked copies (the Brain re-sends the ones still standing) and keeps acked history', () => {
  let feed: AlertFeed = {}
  feed = upsertAlert(feed, alert('acked-elsewhere'))
  feed = upsertAlert(feed, alert('still-open'))
  feed = upsertAlert(feed, alert('history', { acked_at_ms: 1 }))
  feed = reconcileOnConnect(feed)
  feed = upsertAlert(feed, alert('still-open'))
  assert.deepEqual(Object.keys(feed).sort(), ['history', 'still-open'])
})
