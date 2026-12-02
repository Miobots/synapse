import { Pressable, type StyleProp, type ViewStyle } from 'react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import { AppText } from './AppText'

interface FilterChipProps {
  label: string
  selected: boolean
  onPress: () => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function FilterChip({
  label,
  selected,
  onPress,
  disabled = false,
  style,
}: FilterChipProps) {
  const tokens = useDesignTokens()

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: tokens.dimensions.touchTarget,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: tokens.spacing.md,
          borderWidth: tokens.shape.borderWidth,
          borderColor: selected ? tokens.colors.brand : tokens.colors.border,
          borderRadius: tokens.shape.buttonRadius,
          backgroundColor: selected ? tokens.colors.selected : tokens.colors.surface,
          opacity: disabled ? tokens.stateOpacity.disabled : 1,
        },
        pressed && !disabled ? { opacity: tokens.stateOpacity.pressed } : undefined,
        style,
      ]}
    >
      <AppText
        variant="label"
        weight={600}
        color={selected ? tokens.colors.brand : tokens.colors.textSecondary}
      >
        {label}
      </AppText>
    </Pressable>
  )
}
