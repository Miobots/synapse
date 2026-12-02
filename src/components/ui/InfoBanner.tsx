import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import { AppText } from './AppText'

export type BannerTone = 'info' | 'warning' | 'error'

interface InfoBannerProps {
  children: ReactNode
  title?: string
  tone?: BannerTone
  icon?: ReactNode
  style?: StyleProp<ViewStyle>
}

const BANNER_TONE = {
  info: ['infoSurface', 'info'],
  warning: ['warningSurface', 'warning'],
  error: ['dangerSurface', 'danger'],
} as const

export function InfoBanner({
  children,
  title,
  tone = 'info',
  icon,
  style,
}: InfoBannerProps) {
  const tokens = useDesignTokens()
  const [background, foreground] = BANNER_TONE[tone]

  return (
    <View
      accessibilityRole="summary"
      style={[
        {
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: tokens.spacing.rowGap,
          padding: tokens.spacing.bannerPadding,
          borderRadius: tokens.shape.buttonRadius,
          backgroundColor: tokens.colors[background],
        },
        style,
      ]}
    >
      {icon}
      <View style={{ flex: 1, gap: tokens.spacing.xxs }}>
        {!!title && (
          <AppText variant="bodySmall" weight={700} tone={foreground}>
            {title}
          </AppText>
        )}
        <AppText variant="label">
          {children}
        </AppText>
      </View>
    </View>
  )
}

export function WarningBanner(props: Omit<InfoBannerProps, 'tone'>) {
  return <InfoBanner {...props} tone="warning" />
}
