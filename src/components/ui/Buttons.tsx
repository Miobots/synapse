import { ActivityIndicator, Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native'
import type { ReactNode } from 'react'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import { AppText } from './AppText'

interface ButtonProps {
  children: ReactNode
  onPress: () => void
  disabled?: boolean
  loading?: boolean
  disabledReason?: string
  icon?: ReactNode
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}

type ButtonTone = 'primary' | 'secondary' | 'danger'

function ButtonBase({
  children,
  onPress,
  disabled = false,
  loading = false,
  disabledReason,
  icon,
  accessibilityLabel,
  style,
  tone,
}: ButtonProps & { tone: ButtonTone }) {
  const tokens = useDesignTokens()
  const unavailable = disabled || loading || !!disabledReason
  const danger = tone === 'danger'
  const foreground = unavailable
    ? tokens.colors.textSecondary
    : tone === 'primary'
      ? tokens.colors.onBrand
      : danger
        ? tokens.colors.onBrand
        : tokens.colors.brand
  const background = unavailable
    ? tokens.colors.border
    : tone === 'primary'
      ? tokens.colors.primaryAction
      : danger
        ? tokens.colors.dangerAction
        : tokens.colors.infoSurface

  return (
    <View style={[{ gap: tokens.spacing.labelGap }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: unavailable, busy: loading }}
        disabled={unavailable}
        onPress={onPress}
        style={({ pressed }) => [
          {
            minHeight: tokens.dimensions.buttonMinHeight,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: tokens.spacing.buttonGap,
            paddingHorizontal: tokens.spacing.buttonHorizontal,
            borderRadius: tokens.shape.buttonRadius,
            backgroundColor: background,
          },
          pressed && !unavailable ? { opacity: tokens.stateOpacity.pressed } : undefined,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={foreground} />
        ) : (
          icon
        )}
        <AppText variant="bodySmall" weight={600} color={foreground}>
          {children}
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

export function PrimaryButton(props: ButtonProps) {
  return <ButtonBase {...props} tone="primary" />
}

interface SecondaryButtonProps extends ButtonProps {
  tone?: 'secondary' | 'danger'
}

export function SecondaryButton({ tone = 'secondary', ...props }: SecondaryButtonProps) {
  return <ButtonBase {...props} tone={tone} />
}

interface IconButtonProps {
  icon: ReactNode
  accessibilityLabel: string
  onPress: NonNullable<PressableProps['onPress']>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  disabled = false,
  style,
}: IconButtonProps) {
  const tokens = useDesignTokens()

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: tokens.dimensions.iconButton,
          height: tokens.dimensions.iconButton,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: tokens.shape.iconButtonRadius,
          borderWidth: tokens.shape.borderWidth,
          borderColor: tokens.colors.border,
          backgroundColor: tokens.colors.surface,
          opacity: disabled ? tokens.stateOpacity.disabled : 1,
        },
        pressed && !disabled ? { opacity: tokens.stateOpacity.pressed } : undefined,
        style,
      ]}
    >
      {icon}
    </Pressable>
  )
}
