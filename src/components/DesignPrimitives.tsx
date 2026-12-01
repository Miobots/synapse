import type { ReactNode } from 'react'
import { Pressable, Text, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'

export function SurfaceCard({
  children,
  style,
  accessibilityRole,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  accessibilityRole?: ViewProps['accessibilityRole']
}) {
  const { theme: C } = useTheme()
  return (
    <View
      style={[
        {
          backgroundColor: C.surface,
          borderWidth: 1,
          borderColor: C.border,
          borderRadius: 18,
          padding: 16,
          gap: 10,
        },
        style,
      ]}
      accessibilityRole={accessibilityRole}
    >
      {children}
    </View>
  )
}

export function SectionHeading({
  title,
  action,
  onPress,
}: {
  title: string
  action?: string
  onPress?: () => void
}) {
  const { theme: C } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text style={{ color: C.text, fontSize: 19, ...font(700) }}>{title}</Text>
      {action && (
        <Pressable onPress={onPress} accessibilityRole="button" hitSlop={8}>
          <Text style={{ color: C.primary, fontSize: 13, ...font(600) }}>{action}</Text>
        </Pressable>
      )}
    </View>
  )
}

export function DemoStamp({ label = 'DEMO' }: { label?: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label} sample content`}
      style={{
        alignSelf: 'flex-start',
        borderRadius: 999,
        backgroundColor: '#FFF0BE',
        paddingHorizontal: 8,
        paddingVertical: 4,
      }}
    >
      <Text style={{ color: '#765500', fontSize: 9, letterSpacing: 0.4, ...font(800) }}>{label}</Text>
    </View>
  )
}

export function Pill({
  label,
  active,
  onPress,
  disabled = false,
}: {
  label: string
  active?: boolean
  onPress?: () => void
  disabled?: boolean
}) {
  const { theme: C } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ selected: active, disabled }}
      style={{
        borderWidth: 1,
        borderColor: active ? C.primary : C.border,
        borderRadius: 13,
        paddingHorizontal: 13,
        paddingVertical: 9,
        backgroundColor: active ? '#E6EBFF' : C.surface,
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <Text style={{ color: active ? C.primary : C.muted, fontSize: 12, ...font(active ? 700 : 600) }}>
        {label}
      </Text>
    </Pressable>
  )
}
