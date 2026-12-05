import type { ReactNode } from 'react'
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import type { PastelTone } from '../../design-system/tokens'
import { AppText } from './AppText'

interface ListRowProps {
  title: string
  detail?: string
  icon?: ReactNode
  tint?: PastelTone
  trailing?: ReactNode
  onPress?: () => void
  disabled?: boolean
  disabledReason?: string
  style?: StyleProp<ViewStyle>
}

export function ListRow({
  title,
  detail,
  icon,
  tint = 'sky',
  trailing,
  onPress,
  disabled = false,
  disabledReason,
  style,
}: ListRowProps) {
  const tokens = useDesignTokens()
  const unavailable = disabled || !!disabledReason || !onPress
  const accessibilityLabel = [title, detail, disabledReason].filter(Boolean).join('. ')

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: unavailable }}
      disabled={unavailable}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: tokens.dimensions.rowMinHeight,
          flexDirection: 'row',
          alignItems: 'center',
          gap: tokens.spacing.rowGap,
          paddingVertical: tokens.spacing.rowVertical,
        },
        pressed && !unavailable ? { opacity: 0.7 } : undefined,
        style,
      ]}
    >
      {icon && (
        <View
          style={{
            width: tokens.dimensions.iconTile,
            height: tokens.dimensions.iconTile,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: tokens.shape.iconTileRadius,
            backgroundColor: tokens.colors[tint],
          }}
        >
          {icon}
        </View>
      )}
      <View style={{ flex: 1, gap: tokens.spacing.xxs }}>
        <AppText variant="body" weight={600}>
          {title}
        </AppText>
        {!!(disabledReason || detail) && (
          <AppText variant="caption" tone="secondary">
            {disabledReason ?? detail}
          </AppText>
        )}
      </View>
      {trailing}
    </Pressable>
  )
}
