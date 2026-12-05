import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { STREAM_FAILED, afterRequest, atTime, timeLeft, viewBlockReason, viewerHtml } from './state.ts'

const view = { url: 'http://192.168.1.20:8081/view', ticket: 'q3Vb8xN2kLp0RtY7wZ4cHs1mJd6fGe9A', expires_at: 1_000_600_000 }

describe('live view state', () => {
  it('watches the URL the protocol builds from what the Brain granted', () => {
    const state = afterRequest({ status: 'accepted', view })
    assert.equal(state.phase, 'watching')
    assert.equal(state.phase === 'watching' && state.uri, `${view.url}?ticket=${view.ticket}`)
  })

  it('carries the refusal in the words it was given, and says so when there are none', () => {
    assert.deepEqual(afterRequest({ status: 'rejected', reason: 'The robot is offline, so there is no camera to show.' }), {
      phase: 'refused',
      reason: 'The robot is offline, so there is no camera to show.',
    })
    const silent = afterRequest({ status: 'rejected' })
    assert.match(silent.phase === 'refused' ? silent.reason : '', /gave no reason/)
    assert.deepEqual(afterRequest({ status: 'failed', reason: "Can't reach the Brain right now." }), {
      phase: 'failed',
      reason: "Can't reach the Brain right now.",
    })
    // An accepted ACK without a view is not a stream to open.
    assert.equal(afterRequest({ status: 'accepted' }).phase, 'failed')
  })

  it('never lets the button go grey without a reason', () => {
    assert.match(viewBlockReason(undefined, 'offline') ?? '', /Brain/)
    assert.match(viewBlockReason(undefined, 'connected') ?? '', /hasn't said/)
    assert.equal(viewBlockReason({ status: 'unavailable', reason: 'the camera stream is not running' }, 'connected'), 'the camera stream is not running')
    assert.equal(viewBlockReason({ status: 'available' }, 'connected'), undefined)
    assert.equal(viewBlockReason({ status: 'degraded', note: 'on the home network only' }, 'connected'), undefined)
  })

  it('counts down and ends at the ticket, not after it', () => {
    const watching = afterRequest({ status: 'accepted', view })
    assert.equal(timeLeft(view, view.expires_at - 598_200), '9:59 left')
    assert.equal(timeLeft(view, view.expires_at + 5_000), '0:00 left')
    assert.equal(atTime(watching, view.expires_at - 1).phase, 'watching')
    assert.equal(atTime(watching, view.expires_at).phase, 'ended')
    const refused = { phase: 'refused', reason: 'no' } as const
    assert.equal(atTime(refused, view.expires_at + 1), refused)
  })

  it('puts the stream in an <img> that reports a failed load', () => {
    const html = viewerHtml(`${view.url}?ticket=${view.ticket}&x="<`)
    assert.match(html, /<img src="http:\/\/192\.168\.1\.20:8081\/view\?ticket=q3Vb8x[^"]*&amp;x=&quot;&lt;"/)
    assert.match(html, /postMessage\('error'\)/)
    assert.match(STREAM_FAILED, /same Wi-Fi/)
  })
})
