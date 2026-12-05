import { Camera } from 'lucide-react-native'
import { Text, View } from 'react-native'
import { PrototypeBanner, PrototypeButton, PrototypeCard } from './prototype/Primitives'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import { listAlerts } from '../alerts/feed'
import { formatTime } from '../utils/format'
import type { LiveLink } from '../capabilities/hooks'

/** S4.1 — the alerts feed. Whatever it shows is the Brain's; a tap only asks. */
export function AlertList({ live }: { live: Pick<LiveLink, 'alerts' | 'ackAlert' | 'status'> }) {
  const tokens = useDesignTokens()
  const alerts = listAlerts(live.alerts)
  const linkUp = live.status === 'connected'

  if (alerts.length === 0) {
    return (
      <PrototypeBanner tone={linkUp ? 'info' : 'warning'}>
        {linkUp ? 'No alerts.' : "Can't reach the Brain right now, so alerts can't be checked."}
      </PrototypeBanner>
    )
  }

  const surface = { critical: tokens.colors.dangerSurface, warning: tokens.colors.warningSurface, info: tokens.colors.infoSurface }
  const ink = { critical: tokens.colors.danger, warning: tokens.colors.warning, info: tokens.colors.info }

  return (
    <View style={{ gap: tokens.spacing.sm }}>
      {!linkUp && (
        <PrototypeBanner tone="warning">
          Not live — these are the alerts as last seen. Can't reach the Brain right now.
        </PrototypeBanner>
      )}
      {alerts.map((alert) => (
        <PrototypeCard key={alert.alert_id} style={{ gap: tokens.spacing.xs, backgroundColor: surface[alert.severity] }}>
          <View style={{ flexDirection: 'row', gap: tokens.spacing.sm }}>
            {alert.capture_id && (
              // ponytail: placeholder only; fetch the capture once the app can load images from the Brain.
              <View
                accessibilityLabel="Photo of the moment"
                style={{ width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: tokens.colors.neutralSurface }}
              >
                <Camera size={20} color={tokens.colors.textSecondary} />
              </View>
            )}
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={{ color: ink[alert.severity], fontFamily: tokens.typography.fontFamily.bold, fontSize: tokens.typography.sizes.caption, textTransform: 'uppercase' }}>
                {alert.severity}
                {alert.count > 1 ? ` · ×${alert.count}` : ''}
                {` · ${formatTime(alert.at_ms)}`}
              </Text>
              <Text style={{ color: tokens.colors.text, fontFamily: tokens.typography.fontFamily.semibold, fontSize: tokens.typography.sizes.body }}>
                {alert.text}
              </Text>
            </View>
          </View>

          {alert.acked_at_ms !== undefined ? (
            <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
              Acknowledged at {formatTime(alert.acked_at_ms)}
            </Text>
          ) : alert.acking ? (
            <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>Acknowledging…</Text>
          ) : (
            <>
              {alert.ackError && (
                <Text style={{ color: tokens.colors.danger, fontSize: tokens.typography.sizes.caption }}>
                  Not acknowledged: {alert.ackError}
                </Text>
              )}
              <PrototypeButton variant="soft" onPress={() => void live.ackAlert(alert.alert_id)}>
                Acknowledge
              </PrototypeButton>
            </>
          )}
        </PrototypeCard>
      ))}
    </View>
  )
}
