import type { LiveLink } from '../capabilities/hooks.ts'
import { formatTime } from '../utils/format.ts'

export function batteryStatus({ battery, batteryFresh, batteryAtMs }: Pick<LiveLink, 'battery' | 'batteryFresh' | 'batteryAtMs'>) {
  if (!battery) return { label: 'Battery unknown', charging: false }

  const percentage = `${Math.round(battery.percentage)}%`
  if (batteryFresh) return { label: percentage, charging: battery.is_charging }

  const seen = batteryAtMs === undefined ? '' : ` at ${formatTime(batteryAtMs)}`
  return { label: `${percentage} · Last known${seen}`, charging: false }
}
