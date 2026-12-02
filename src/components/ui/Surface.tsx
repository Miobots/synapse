import type { ReactNode } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'

interface SurfaceProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function AppCard({ children, style }: SurfaceProps) {
  const tokens = useDesignTokens()

  return (
    <View
      style={[
        {
          gap: tokens.spacing.md,
          padding: tokens.spacing.lg,
          backgroundColor: tokens.colors.surface,
          borderWidth: tokens.shape.borderWidth,
          borderColor: tokens.colors.border,
          borderRadius: tokens.shape.cardRadius,
          elevation: tokens.elevation.card,
        },
        style,
      ]}
    >
      {children}
    </View>
  )
}
