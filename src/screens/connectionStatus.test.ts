import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { brainConnectionPresentation, robotConnectionPresentation } from './connectionStatus.ts'

describe('connection presentations', () => {
  it('distinguishes connecting, disconnected, and refused Brain connections', () => {
    assert.equal(brainConnectionPresentation('connecting').label, 'Connecting')
    assert.equal(brainConnectionPresentation('offline').label, 'Disconnected')
    assert.equal(brainConnectionPresentation('offline', 'Access denied').label, 'Connection error')
  })

  it('does not present a missing robot report as connected or as zero', () => {
    assert.equal(robotConnectionPresentation({ fresh: false }).label, 'Unknown')
    assert.equal(robotConnectionPresentation({ fresh: true }).label, 'Connected')
    assert.equal(robotConnectionPresentation({ fresh: false, lastSeenAtMs: 1 }).label, 'Not responding')
  })
})
