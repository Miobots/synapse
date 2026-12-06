import type { AlertPayload } from '../protocol/index.ts'

/**
 * S4.1 — the alerts feed, as the Brain last described it.
 *
 * Each `alert.update` is the whole current state of one alert, so this replaces by `alert_id`
 * rather than appending. Acknowledged means the Brain said `acked_at_ms`, never that we tapped:
 * a tap only marks the alert `acking` until that update arrives, and a refusal puts it back with
 * the reason.
 */
export type FeedAlert = AlertPayload & {
  /** We asked the Brain to acknowledge it and are waiting for its update. */
  acking?: boolean
  /** Why the last acknowledge did not go through, in the Brain's words. */
  ackError?: string
}

export type AlertFeed = Record<string, FeedAlert>

export function upsertAlert(feed: AlertFeed, alert: AlertPayload): AlertFeed {
  const prev = feed[alert.alert_id]
  // Once the Brain says acknowledged, nothing local about acknowledging is true any more.
  const local = alert.acked_at_ms === undefined && prev ? { acking: prev.acking, ackError: prev.ackError } : {}
  return { ...feed, [alert.alert_id]: { ...alert, ...local } }
}

export function ackPending(feed: AlertFeed, alertId: string): AlertFeed {
  const alert = feed[alertId]
  if (!alert || alert.acked_at_ms !== undefined) return feed
  return { ...feed, [alertId]: { ...alert, acking: true, ackError: undefined } }
}

export function ackRefused(feed: AlertFeed, alertId: string, reason: string): AlertFeed {
  const alert = feed[alertId]
  if (!alert || alert.acked_at_ms !== undefined) return feed
  return { ...feed, [alertId]: { ...alert, acking: false, ackError: reason } }
}

/**
 * On reconnect the Brain re-sends every alert still unacknowledged, so that set is the truth. An
 * unacknowledged copy we kept may have been acknowledged elsewhere while we were away; drop those
 * and let the re-send bring back the ones that still stand. Acknowledged ones stay as history.
 */
export function reconcileOnConnect(feed: AlertFeed): AlertFeed {
  return Object.fromEntries(Object.entries(feed).filter(([, alert]) => alert.acked_at_ms !== undefined))
}

/** Newest underlying event first. */
export function listAlerts(feed: AlertFeed): FeedAlert[] {
  return Object.values(feed).sort((a, b) => b.at_ms - a.at_ms)
}

export function unackedCount(feed: AlertFeed, severity?: AlertPayload['severity']): number {
  return Object.values(feed).filter(
    (alert) => alert.acked_at_ms === undefined && (severity === undefined || alert.severity === severity),
  ).length
}
