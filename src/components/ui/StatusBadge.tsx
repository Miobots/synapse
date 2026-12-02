import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import { AppText } from './AppText'

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

interface StatusBadgeProps {
  label: string
  tone?: BadgeTone
  indicator?: boolean
  icon?: ReactNode
  style?: StyleProp<ViewStyle>
}

const BADGE_TONE = {
  success: ['success', 'successSurface'],
  warning: ['warning', 'warningSurface'],
  danger: ['danger', 'dangerSurface'],
  info: ['info', 'infoSurface'],
  neutral: ['textSecondary', 'neutralSurface'],
} as const

export function StatusBadge({
  label,
  tone = 'success',
  indicator = false,
  icon,
  style,
}: StatusBadgeProps) {
  const tokens = useDesignTokens()
  const [foreground, background] = BADGE_TONE[tone]

  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[
        {
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          gap: tokens.spacing.badgeGap,
          paddingHorizontal: tokens.spacing.badgeHorizontal,
          paddingVertical: tokens.spacing.badgeVertical,
          borderRadius: tokens.shape.pillRadius,
          backgroundColor: tokens.colors[background],
        },
        style,
      ]}
    >
      {indicator ? (
        <View
          style={{
            width: tokens.dimensions.badgeIndicator,
            height: tokens.dimensions.badgeIndicator,
            borderRadius: tokens.dimensions.badgeIndicator / 2,
            backgroundColor: tokens.colors[foreground],
          }}
        />
      ) : (
        icon
      )}
      <AppText variant="overline" weight={700} color={tokens.colors[foreground]}>
        {label}
      </AppText>
    </View>
  )
}
