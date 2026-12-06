import { liveViewUrl, type LiveView } from '../protocol/index.ts'
import type { CommandOutcome, LinkStatus } from '../link/client.ts'
import type { CapabilityState } from '../capabilities/merge.ts'

/**
 * SIM.H7 / UC-5 — the live camera's state, without React.
 *
 * The app asks the Brain (`view.request`); the Brain gets the robot to accept a short-lived ticket
 * and answers with where to look. The pictures come straight from the robot over the home Wi-Fi,
 * so "the Brain said yes" and "the picture loads" are two different things, and each failure gets
 * its own honest sentence.
 */
export type ViewState =
  | { phase: 'idle' }
  | { phase: 'asking' }
  | { phase: 'watching'; view: LiveView; uri: string }
  /** The ticket ran out; the robot closed the stream. One tap asks for a new one. */
  | { phase: 'ended'; reason: string }
  | { phase: 'refused'; reason: string }
  | { phase: 'failed'; reason: string }

/** What a `view.request` came back with. */
export function afterRequest(outcome: CommandOutcome): ViewState {
  if (outcome.status === 'accepted') {
    if (!outcome.view) return { phase: 'failed', reason: "The Brain said yes but didn't say where the camera is." }
    return { phase: 'watching', view: outcome.view, uri: liveViewUrl(outcome.view) }
  }
  if (outcome.status === 'rejected') return { phase: 'refused', reason: outcome.reason ?? 'The robot said no and gave no reason.' }
  return { phase: 'failed', reason: outcome.reason }
}

/** Why the app should not even ask, or `undefined` if it may. Never a silent grey-out. */
export function viewBlockReason(camera: CapabilityState | undefined, link: LinkStatus): string | undefined {
  if (link !== 'connected') return "Can't reach the Brain right now, and only the Brain can open the camera."
  if (!camera) return "Brian hasn't said it has a camera yet."
  if (camera.status === 'unavailable') return camera.reason
  return undefined
}

/** Ends a watching state whose ticket has run out; anything else is left alone. */
export function atTime(state: ViewState, nowMs: number): ViewState {
  if (state.phase === 'watching' && nowMs >= state.view.expires_at) {
    return { phase: 'ended', reason: 'The live view ended after 10 minutes. Watch again for another 10.' }
  }
  return state
}

/** "9:58 left", for the countdown under the picture. */
export function timeLeft(view: LiveView, nowMs: number): string {
  const seconds = Math.max(0, Math.ceil((view.expires_at - nowMs) / 1000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} left`
}

/** When the robot never answers: the Brain said yes, so the problem is between phone and robot. */
export const STREAM_FAILED =
  "Couldn't load the picture from Brian. Live view works only on the same Wi-Fi as the robot."
export const STREAM_BUSY = 'Too many people are watching Brian right now. Try again when someone stops.'
export const STREAM_STALE = 'No new picture for a few seconds, so this is not live. Brian may have lost Wi-Fi.'
export const STREAM_CLOSED = 'Brian stopped sending pictures: the camera may be off, or this view was opened somewhere else.'
/** Shown only after the one automatic re-ask also came back refused. */
export const TICKET_REFUSED = "Brian didn't accept the viewing pass. Tap Watch live to ask for a new one."

/** A picture older than this is not live. The robot sends several a second. */
export const STALE_AFTER_MS = 3000

/** What the viewer page has reported about the one stream it holds. */
export interface StreamReport {
  openedAt: number
  /** The robot's HTTP status, once it answers. */
  status?: number
  lastFrameAt?: number
  /** The request never got an answer (no route, refused, reset). */
  failed?: boolean
  /** The robot ended the stream. */
  closed?: boolean
}

export function openStream(nowMs: number): StreamReport {
  return { openedAt: nowMs }
}

/** Folds one `postMessage` from the viewer page into the report. */
export function onViewerMessage(report: StreamReport, data: string, nowMs: number): StreamReport {
  if (data === 'frame') return { ...report, lastFrameAt: nowMs }
  if (data === 'error') return { ...report, failed: true }
  if (data === 'end') return { ...report, closed: true }
  const status = /^status:(\d{3})$/.exec(data)
  return status ? { ...report, status: Number(status[1]) } : report
}

export type StreamVerdict =
  | { kind: 'connecting' }
  | { kind: 'live' }
  /** Still open but quiet: the page stays up (it recovers by itself if pictures resume), marked not live. */
  | { kind: 'stale'; text: string }
  /** 401: the robot refused the ticket. The screen asks the Brain for a fresh one. */
  | { kind: 'ticket' }
  /** The stream is over and the page is dropped. */
  | { kind: 'over'; text: string }

/**
 * What the stream is doing. An MJPEG `<img>` can see neither the HTTP status nor a stream that went
 * quiet, which is why the page reads the stream itself and reports each of these.
 */
export function streamVerdict(report: StreamReport, nowMs: number): StreamVerdict {
  if (report.status === 401) return { kind: 'ticket' }
  if (report.status === 503) return { kind: 'over', text: STREAM_BUSY }
  if (report.status !== undefined && report.status !== 200) {
    return { kind: 'over', text: `Brian's camera answered ${report.status} instead of a picture.` }
  }
  if (report.failed) return { kind: 'over', text: STREAM_FAILED }
  if (report.closed) return { kind: 'over', text: STREAM_CLOSED }
  if (nowMs - (report.lastFrameAt ?? report.openedAt) >= STALE_AFTER_MS) {
    return { kind: 'stale', text: report.status === undefined ? STREAM_FAILED : STREAM_STALE }
  }
  return report.lastFrameAt === undefined ? { kind: 'connecting' } : { kind: 'live' }
}

/**
 * The page's stream reader, as source: it runs inside the WebView, and the test runs this same text
 * against a real HTTP server. It splits the robot's multipart stream by each part's Content-Length,
 * shows each JPEG, and posts `status:NNN`, `frame` (at most twice a second), `end` and `error`.
 * Kept in ES5 so every WebView engine runs it untranspiled.
 */
export const STREAM_READER = `function (url, post, show) {
  var lastPost = 0
  function find(buf) {
    for (var i = 0; i + 3 < buf.length; i++) {
      if (buf[i] === 13 && buf[i + 1] === 10 && buf[i + 2] === 13 && buf[i + 3] === 10) return i
    }
    return -1
  }
  return fetch(url, { cache: 'no-store' }).then(function (res) {
    post('status:' + res.status)
    if (res.status !== 200) return
    var reader = res.body.getReader()
    var buf = new Uint8Array(0)
    function pump() {
      return reader.read().then(function (chunk) {
        if (chunk.done) return post('end')
        var joined = new Uint8Array(buf.length + chunk.value.length)
        joined.set(buf)
        joined.set(chunk.value, buf.length)
        buf = joined
        for (;;) {
          var head = find(buf)
          if (head < 0) break
          var length = /content-length:\\s*(\\d+)/i.exec(String.fromCharCode.apply(null, buf.subarray(0, head)))
          if (!length) { reader.cancel(); return post('error') }
          var end = head + 4 + Number(length[1])
          if (buf.length < end) break
          show(buf.slice(head + 4, end))
          buf = buf.slice(end)
          if (Date.now() - lastPost >= 500) { lastPost = Date.now(); post('frame') }
        }
        return pump()
      })
    }
    return pump()
  }).catch(function () { post('error') })
}`

/** The origin the viewer page is given, so its `fetch` of the stream is same-origin and needs no CORS. */
export function streamOrigin(uri: string): string {
  return `${/^https?:\/\/[^/?#]+/.exec(uri)?.[0] ?? 'about:blank'}/`
}

/**
 * The page the WebView shows. React Native's own Image does not play multipart MJPEG on Android, and
 * a browser's `<img>` playing it fires no event per frame and cannot see a 401 or 503, so the page
 * reads the stream with `fetch` and puts each JPEG in an `<img>` itself.
 *
 * The stream is plain http on the LAN: app.json allows that with iOS NSAllowsLocalNetworking (which
 * covers IP addresses, WKWebView included) and Android usesCleartextTraffic. Android's network
 * security config names hosts, not CIDR ranges, so it cannot narrow cleartext to private addresses.
 */
export function viewerHtml(uri: string): string {
  const url = JSON.stringify(uri).replace(/</g, '\\u003c')
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000}img{width:100%;height:100%;object-fit:contain}</style>
</head><body><img id="v" alt="Brian's camera"><script>
var img = document.getElementById('v'), shown = null
function post(message) { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(message) }
function show(jpeg) {
  var next = URL.createObjectURL(new Blob([jpeg], { type: 'image/jpeg' }))
  img.src = next
  if (shown) URL.revokeObjectURL(shown)
  shown = next
}
(${STREAM_READER})(${url}, post, show)
</script></body></html>`
}
