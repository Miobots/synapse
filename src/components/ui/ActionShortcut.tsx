import type { ReactNode } from 'react'
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import type { PastelTone } from '../../design-system/tokens'
import { AppText } from './AppText'

interface ActionShortcutProps {
  label: string
  icon: ReactNode
  onPress: () => void
  tint?: PastelTone
  disabled?: boolean
  disabledReason?: string
  style?: StyleProp<ViewStyle>
}

export function ActionShortcut({
  label,
  icon,
  onPress,
  tint = 'sky',
  disabled = false,
  disabledReason,
  style,
}: ActionShortcutProps) {
  const tokens = useDesignTokens()
  const unavailable = disabled || !!disabledReason

  return (
    <View style={[{ flex: 1, gap: tokens.spacing.labelGap }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: unavailable }}
        disabled={unavailable}
        onPress={onPress}
        style={({ pressed }) => [
          {
            minHeight: tokens.dimensions.touchTarget,
            alignItems: 'center',
            justifyContent: 'center',
            gap: tokens.spacing.shortcutGap,
            paddingVertical: tokens.spacing.shortcutVertical,
            borderRadius: tokens.shape.shortcutRadius,
            backgroundColor: tokens.colors[tint],
          },
          pressed && !unavailable ? { opacity: tokens.stateOpacity.pressed } : undefined,
          unavailable ? { opacity: tokens.stateOpacity.disabled } : undefined,
        ]}
      >
        {icon}
        <AppText variant="caption" weight={600}>
          {label}
        </AppText>
      </Pressable>
      {!!disabledReason && (
        <AppText variant="caption" tone="secondary">
          {disabledReason}
        </AppText>
      )}
    </View>
  )
}
