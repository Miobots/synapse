import type { LiveLink } from '../capabilities/hooks'
import type { BadgeTone } from '../components/ui/StatusBadge'
import { formatTime } from '../utils/format.ts'

const DEFAULT_CONNECTION_REASON = "Can't reach the Brain right now."

export interface ConnectionPresentation {
  label: string
  detail: string
  tone: BadgeTone
}

export function brainConnectionPresentation(
  status: LiveLink['status'],
  reason?: string,
): ConnectionPresentation {
  if (status === 'connected') {
    return { label: 'Connected', detail: 'The Brain link is active.', tone: 'success' }
  }
  if (status === 'connecting') {
    return { label: 'Connecting', detail: 'Waiting for a Brain connection.', tone: 'info' }
  }
  if (reason && reason !== DEFAULT_CONNECTION_REASON) {
    return { label: 'Connection error', detail: reason, tone: 'danger' }
  }
  return {
    label: 'Disconnected',
    detail: reason ?? DEFAULT_CONNECTION_REASON,
    tone: 'warning',
  }
}

export function robotConnectionPresentation(
  heart: Pick<LiveLink['heart'], 'fresh' | 'lastSeenAtMs'>,
): ConnectionPresentation {
  if (heart.fresh) {
    return { label: 'Connected', detail: 'The robot is reporting a current status.', tone: 'success' }
  }
  if (heart.lastSeenAtMs !== undefined) {
    return {
      label: 'Not responding',
      detail: `Last robot report at ${formatTime(heart.lastSeenAtMs)}.`,
      tone: 'warning',
    }
  }
  return {
    label: 'Unknown',
    detail: 'No robot status report has been received yet.',
    tone: 'neutral',
  }
}
