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

/** When the picture itself will not load: the Brain said yes, so the problem is between phone and robot. */
export const STREAM_FAILED =
  "Couldn't load the picture from Brian. Live view works only on the same Wi-Fi as the robot."

/**
 * The page the WebView shows: one `<img>` on the MJPEG URL. React Native's own Image does not play
 * multipart MJPEG on Android; a browser's `<img>` does. A load error is posted back so the screen
 * can say so instead of showing a black box.
 */
export function viewerHtml(uri: string): string {
  const src = uri.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;background:#000}img{width:100%;height:100%;object-fit:contain}</style>
</head><body><img src="${src}" alt="Brian's camera"
onerror="window.ReactNativeWebView&&window.ReactNativeWebView.postMessage('error')"
onload="window.ReactNativeWebView&&window.ReactNativeWebView.postMessage('loaded')"></body></html>`
}
