import { Text, type ColorValue, type TextProps } from 'react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import { letterSpacingForFontSize, type FontWeight } from '../../design-system/tokens'

export type TextVariant =
  | 'overline'
  | 'caption'
  | 'label'
  | 'bodySmall'
  | 'body'
  | 'input'
  | 'title'
  | 'section'
  | 'hero'
  | 'display'

export type TextTone =
  | 'primary'
  | 'secondary'
  | 'brand'
  | 'success'
  | 'warning'
  | 'info'
  | 'danger'

interface AppTextProps extends TextProps {
  variant?: TextVariant
  weight?: FontWeight
  tone?: TextTone
  color?: ColorValue
}

const TONE_COLOR = {
  primary: 'text',
  secondary: 'textSecondary',
  brand: 'brand',
  success: 'success',
  warning: 'warning',
  info: 'info',
  danger: 'danger',
} as const

const FONT_FAMILY = {
  400: 'regular',
  600: 'semibold',
  700: 'bold',
} as const

export function AppText({
  variant = 'body',
  weight = 400,
  tone = 'primary',
  color,
  style,
  ...props
}: AppTextProps) {
  const tokens = useDesignTokens()
  const fontSize = tokens.typography.sizes[variant]

  return (
    <Text
      {...props}
      style={[
        {
          color: color ?? tokens.colors[TONE_COLOR[tone]],
          fontFamily: tokens.typography.fontFamily[FONT_FAMILY[weight]],
          fontSize,
          lineHeight: Math.ceil(fontSize * tokens.typography.lineHeightMultiplier),
          letterSpacing: letterSpacingForFontSize(fontSize, tokens),
          flexShrink: 1,
        },
        style,
      ]}
    />
  )
}
