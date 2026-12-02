import type { ReactNode } from 'react'
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { ArrowLeft } from 'lucide-react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import { AppText } from './AppText'

interface ScreenHeaderProps {
  title: string
  onBack?: () => void
  backLabel?: string
  subtitle?: string
  trailing?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ScreenHeader({
  title,
  onBack,
  backLabel = 'Back',
  subtitle,
  trailing,
  style,
}: ScreenHeaderProps) {
  const tokens = useDesignTokens()

  return (
    <View
      style={[
        {
          minHeight: tokens.dimensions.touchTarget + tokens.spacing.md,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: tokens.spacing.md,
          paddingHorizontal: tokens.spacing.lg,
          backgroundColor: tokens.colors.background,
        },
        style,
      ]}
    >
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.sm }}>
        {onBack && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={backLabel}
            onPress={onBack}
            hitSlop={8}
            style={{
              minHeight: tokens.dimensions.touchTarget,
              flexDirection: 'row',
              alignItems: 'center',
              gap: tokens.spacing.xs,
            }}
          >
            <ArrowLeft size={tokens.icons.button} color={tokens.colors.text} />
            <AppText variant="bodySmall" weight={600}>
              {backLabel}
            </AppText>
          </Pressable>
        )}
        <View style={{ flex: 1, gap: tokens.spacing.xxs }}>
          <AppText variant="title" weight={700} accessibilityRole="header">
            {title}
          </AppText>
          {!!subtitle && (
            <AppText variant="caption" tone="secondary">
              {subtitle}
            </AppText>
          )}
        </View>
      </View>
      {trailing}
    </View>
  )
}
