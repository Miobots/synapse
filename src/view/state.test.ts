import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import {
  STALE_AFTER_MS,
  STREAM_BUSY,
  STREAM_CLOSED,
  STREAM_FAILED,
  STREAM_READER,
  STREAM_STALE,
  afterRequest,
  atTime,
  onViewerMessage,
  openStream,
  streamOrigin,
  streamVerdict,
  timeLeft,
  viewBlockReason,
  viewerHtml,
} from './state.ts'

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

  it('gives the page the stream as a JS string it cannot break out of, on the stream\'s own origin', () => {
    const html = viewerHtml(`${view.url}?ticket=${view.ticket}&x="</script>`)
    assert.ok(html.includes(`("http://192.168.1.20:8081/view?ticket=${view.ticket}&x=\\"\\u003c/script>", post, show)`))
    assert.equal(html.split('</script>').length, 2)
    assert.equal(streamOrigin(`${view.url}?ticket=${view.ticket}`), 'http://192.168.1.20:8081/')
  })

  it('is live while frames arrive and stale ~3 s after the last one, never "Live" on a dead stream', () => {
    const t0 = 5_000
    let report = openStream(t0)
    assert.deepEqual(streamVerdict(report, t0 + 100), { kind: 'connecting' })
    report = onViewerMessage(report, 'status:200', t0 + 50)
    report = onViewerMessage(report, 'frame', t0 + 200)
    assert.deepEqual(streamVerdict(report, t0 + 200 + STALE_AFTER_MS - 1), { kind: 'live' })
    assert.deepEqual(streamVerdict(report, t0 + 200 + STALE_AFTER_MS), { kind: 'stale', text: STREAM_STALE })
    // Pictures resuming make it live again.
    report = onViewerMessage(report, 'frame', t0 + 10_000)
    assert.deepEqual(streamVerdict(report, t0 + 10_001), { kind: 'live' })
    // Answered but never a frame: stale, not "connecting" forever.
    assert.equal(streamVerdict(onViewerMessage(openStream(0), 'status:200', 10), STALE_AFTER_MS).kind, 'stale')
    assert.equal(onViewerMessage(report, 'nonsense', 1), report)
  })

  it('tells a refused ticket, a full house and a different Wi-Fi apart', () => {
    const at = (...messages: string[]) => streamVerdict(messages.reduce((r, m) => onViewerMessage(r, m, 10), openStream(0)), 20)
    assert.deepEqual(at('status:401'), { kind: 'ticket' })
    assert.deepEqual(at('status:503'), { kind: 'over', text: STREAM_BUSY })
    assert.deepEqual(at('error'), { kind: 'over', text: STREAM_FAILED })
    assert.deepEqual(at('status:200', 'frame', 'end'), { kind: 'over', text: STREAM_CLOSED })
    assert.deepEqual(at('status:404'), { kind: 'over', text: "Brian's camera answered 404 instead of a picture." })
    // No answer at all within the stale window: the phone cannot reach the robot.
    assert.deepEqual(streamVerdict(openStream(0), STALE_AFTER_MS), { kind: 'stale', text: STREAM_FAILED })
  })

  it('the page reader splits a real multipart stream into frames and reports status, end and errors', async () => {
    const jpeg = (n: number) => Buffer.from([0xff, 0xd8, n, 13, 10, 13, 10, 0xff, 0xd9])
    const part = (n: number) =>
      Buffer.concat([Buffer.from(`--frame\r\nContent-Type: image/jpeg\r\nContent-Length: 9\r\n\r\n`), jpeg(n), Buffer.from('\r\n')])
    const server = createServer((req, res) => {
      if (req.url === '/401') return res.writeHead(401).end('no valid ticket\n')
      if (req.url === '/503') return res.writeHead(503).end('too many viewers\n')
      res.writeHead(200, { 'Content-Type': 'multipart/x-mixed-replace; boundary=frame' })
      const bytes = Buffer.concat([part(1), part(2), part(3)])
      // Split mid-header and mid-JPEG, the way TCP may.
      res.write(bytes.subarray(0, 20))
      setTimeout(() => {
        res.write(bytes.subarray(20, 75))
        setTimeout(() => res.end(bytes.subarray(75)), 10)
      }, 10)
    })
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    const read = new Function(`return ${STREAM_READER}`)() as (url: string, post: (m: string) => void, show: (b: Uint8Array) => void) => Promise<void>
    try {
      const posts: string[] = []
      const shown: number[] = []
      await read(`${base}/view`, (m) => posts.push(m), (b) => shown.push(b[2]!))
      assert.deepEqual(shown, [1, 2, 3])
      assert.deepEqual(posts, ['status:200', 'frame', 'end'])

      for (const status of [401, 503]) {
        const got: string[] = []
        await read(`${base}/${status}`, (m) => got.push(m), () => assert.fail('no picture on a refusal'))
        assert.deepEqual(got, [`status:${status}`])
      }

      const unreachable: string[] = []
      await read('http://127.0.0.1:1/view', (m) => unreachable.push(m), () => {})
      assert.deepEqual(unreachable, ['error'])
    } finally {
      server.close()
    }
  })
})
