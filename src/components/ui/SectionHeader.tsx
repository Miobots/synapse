import type { ReactNode } from 'react'
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import { AppText } from './AppText'

interface SectionHeaderProps {
  title: string
  action?: {
    label: string
    onPress: () => void
    disabled?: boolean
  }
  trailing?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function SectionHeader({ title, action, trailing, style }: SectionHeaderProps) {
  const tokens = useDesignTokens()

  return (
    <View
      style={[
        {
          minHeight: tokens.dimensions.sectionHeader,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: tokens.spacing.md,
        },
        style,
      ]}
    >
      <AppText variant="section" weight={700} accessibilityRole="header">
        {title}
      </AppText>
      {trailing ??
        (action && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !!action.disabled }}
            disabled={action.disabled}
            onPress={action.onPress}
            hitSlop={tokens.spacing.sectionActionHitSlop}
            style={{ minHeight: tokens.dimensions.sectionHeader, justifyContent: 'center' }}
          >
            <AppText variant="label" weight={600} tone="brand">
              {action.label}
            </AppText>
          </Pressable>
        ))}
    </View>
  )
}
