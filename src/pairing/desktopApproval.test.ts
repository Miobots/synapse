import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { DESKTOP_APPROVAL_RISK, desktopApprovalSwitch } from './desktopApproval.ts'

const laptop = { device_id: 'stb-laptop', name: 'stb-laptop', paired_at: '2026-11-18T03:38:05Z', online: true }

describe('Approve on this laptop (BRAIN_DECISIONS 31)', () => {
  it('is off unless the Brain says it is on', () => {
    assert.equal(desktopApprovalSwitch(laptop, true).on, false)
    assert.equal(desktopApprovalSwitch({ ...laptop, desktop_approval: false }, true).on, false)
    assert.equal(desktopApprovalSwitch({ ...laptop, desktop_approval: true }, true).on, true)
  })

  it('says why it cannot be changed without the Brain, and keeps showing the last known state', () => {
    const view = desktopApprovalSwitch({ ...laptop, desktop_approval: true }, false)
    assert.equal(view.on, true)
    assert.match(view.disabledReason ?? '', /Connect to the Brain/)
    assert.equal(desktopApprovalSwitch(laptop, true).disabledReason, undefined)
  })

  it('warns that the laptop could approve its own actions, and only its own', () => {
    assert.match(DESKTOP_APPROVAL_RISK, /without your phone/)
    assert.match(DESKTOP_APPROVAL_RISK, /never another one/)
  })
})
