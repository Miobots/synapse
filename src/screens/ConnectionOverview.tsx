import { Brain, Bot } from 'lucide-react-native'
import { AppCard, ListRow, SectionHeader, StatusBadge } from '../components/ui'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import type { LiveLink } from '../capabilities/hooks'
import { brainConnectionPresentation, robotConnectionPresentation } from './connectionStatus'

interface ConnectionOverviewProps {
  live: LiveLink
  onOpenRobot?: () => void
}

export function ConnectionOverview({ live, onOpenRobot }: ConnectionOverviewProps) {
  const tokens = useDesignTokens()
  const brain = brainConnectionPresentation(live.status, live.reason)
  const robot = robotConnectionPresentation(live.heart)

  return (
    <AppCard>
      <SectionHeader
        title="Connection health"
        action={onOpenRobot ? { label: 'Open robot', onPress: onOpenRobot } : undefined}
      />
      <ListRow
        title="Brain"
        detail={brain.detail}
        icon={<Brain size={tokens.icons.row} color={tokens.colors.text} />}
        tint="lavender"
        trailing={<StatusBadge label={brain.label} tone={brain.tone} indicator />}
      />
      <ListRow
        title="Robot"
        detail={robot.detail}
        icon={<Bot size={tokens.icons.row} color={tokens.colors.text} />}
        tint="sky"
        trailing={<StatusBadge label={robot.label} tone={robot.tone} indicator />}
      />
    </AppCard>
  )
}
