import type { ReactNode } from 'react'
import {
  Pressable,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { ChevronRight } from 'lucide-react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import type { DesignTokens, PastelTone } from '../../design-system/tokens'

export type PrototypePillTone = PastelTone | 'plain' | 'yellow' | 'blue' | 'green' | 'purple'

const PILL_COLORS: Record<PrototypePillTone, (tokens: DesignTokens) => string> = {
  mint: (tokens) => tokens.colors.mint,
  butter: (tokens) => tokens.colors.butter,
  lavender: (tokens) => tokens.colors.lavender,
  sky: (tokens) => tokens.colors.sky,
  plain: (tokens) => tokens.colors.neutralSurface,
  yellow: (tokens) => tokens.colors.butter,
  blue: (tokens) => tokens.colors.infoSurface,
  green: (tokens) => tokens.colors.mint,
  purple: (tokens) => tokens.colors.lavender,
  rose: (tokens) => tokens.colors.rose,
}

export function PrototypePill({
  children,
  tone = 'mint',
  icon,
  dotColor,
}: {
  children: ReactNode
  tone?: PrototypePillTone
  icon?: ReactNode
  dotColor?: string
}) {
  const tokens = useDesignTokens()

  return (
    <View
      style={{
        minHeight: 26,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
        gap: tokens.spacing.xs,
        paddingHorizontal: tokens.spacing.sm + 2,
        paddingVertical: tokens.spacing.xs,
        borderRadius: tokens.shape.pillRadius,
        backgroundColor: PILL_COLORS[tone](tokens),
      }}
    >
      {dotColor && (
        <View
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: dotColor,
          }}
        />
      )}
      {icon}
      <Text
        style={{
          color: tokens.colors.text,
          fontFamily: tokens.typography.fontFamily.bold,
          fontSize: tokens.typography.sizes.overline,
          lineHeight: 15,
        }}
      >
        {children}
      </Text>
    </View>
  )
}

export function PrototypeCard({
  children,
  style,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}) {
  const tokens = useDesignTokens()

  return (
    <View
      style={[
        {
          padding: tokens.spacing.lg,
          borderWidth: tokens.shape.borderWidth,
          borderColor: tokens.colors.border,
          borderRadius: tokens.shape.cardRadius,
          backgroundColor: tokens.colors.surface,
        },
        style,
      ]}
    >
      {children}
    </View>
  )
}

export function PrototypeListCard({ children }: { children: ReactNode }) {
  const tokens = useDesignTokens()

  return (
    <View
      style={{
        paddingHorizontal: tokens.spacing.lg,
        paddingTop: tokens.spacing.xxs,
        paddingBottom: tokens.spacing.xxs,
        borderWidth: tokens.shape.borderWidth,
        borderColor: tokens.colors.border,
        borderRadius: tokens.shape.cardRadius,
        backgroundColor: tokens.colors.surface,
      }}
    >
      {children}
    </View>
  )
}

export function PrototypeRow({
  title,
  detail,
  icon,
  tint = 'sky',
  onPress,
  end,
  last = false,
  disabled = false,
}: {
  title: string
  detail?: string
  icon: ReactNode
  tint?: PastelTone
  onPress?: () => void
  end?: ReactNode
  last?: boolean
  disabled?: boolean
}) {
  const tokens = useDesignTokens()
  const content = (
    <>
      <View
        style={{
          width: 40,
          height: 40,
          flexShrink: 0,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: tokens.shape.iconTileRadius,
          backgroundColor: tokens.colors[tint],
        }}
      >
        {icon}
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: tokens.spacing.xxs }}>
        <Text
          numberOfLines={1}
          style={{
            color: tokens.colors.text,
            fontFamily: tokens.typography.fontFamily.semibold,
            fontSize: tokens.typography.sizes.body,
          }}
        >
          {title}
        </Text>
        {!!detail && (
          <Text
            numberOfLines={1}
            style={{
              color: tokens.colors.textSecondary,
              fontFamily: tokens.typography.fontFamily.regular,
              fontSize: tokens.typography.sizes.caption,
            }}
          >
            {detail}
          </Text>
        )}
      </View>
      {end ?? (onPress && <ChevronRight size={22} color={tokens.colors.textSecondary} />)}
    </>
  )

  const style = {
    minHeight: tokens.dimensions.rowMinHeight,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: tokens.spacing.rowGap,
    paddingVertical: 9,
    borderBottomWidth: last ? 0 : tokens.shape.borderWidth,
    borderBottomColor: tokens.colors.border,
    opacity: disabled ? tokens.stateOpacity.disabled : 1,
  }

  if (!onPress) return <View style={style}>{content}</View>

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [style, pressed && !disabled ? { opacity: tokens.stateOpacity.pressed } : undefined]}
    >
      {content}
    </Pressable>
  )
}

export function PrototypeSectionTitle({
  title,
  action,
  onAction,
}: {
  title: string
  action?: string
  onAction?: () => void
}) {
  const tokens = useDesignTokens()

  return (
    <View
      style={{
        minHeight: tokens.dimensions.sectionHeader,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: tokens.spacing.sm,
      }}
    >
      <Text
        style={{
          color: tokens.colors.text,
          fontFamily: tokens.typography.fontFamily.bold,
          fontSize: tokens.typography.sizes.section,
        }}
      >
        {title}
      </Text>
      {action && (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          hitSlop={tokens.spacing.sectionActionHitSlop}
          style={{ minHeight: tokens.dimensions.sectionHeader, justifyContent: 'center' }}
        >
          <Text
            style={{
              color: tokens.colors.brand,
              fontFamily: tokens.typography.fontFamily.bold,
              fontSize: tokens.typography.sizes.label,
            }}
          >
            {action}
          </Text>
        </Pressable>
      )}
    </View>
  )
}

export function PrototypeButton({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
}: {
  children: ReactNode
  onPress?: () => void
  variant?: 'primary' | 'soft' | 'danger'
  disabled?: boolean
  icon?: ReactNode
}) {
  const tokens = useDesignTokens()
  const unavailable = disabled || !onPress
  const background = unavailable
    ? tokens.colors.border
    : variant === 'primary'
      ? tokens.colors.primaryAction
      : variant === 'danger'
        ? tokens.colors.dangerAction
        : tokens.colors.selected
  const color = unavailable
    ? tokens.colors.textSecondary
    : variant === 'soft'
      ? tokens.colors.brand
      : tokens.colors.onBrand

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: unavailable }}
      disabled={unavailable}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: tokens.dimensions.buttonMinHeight,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: tokens.spacing.buttonGap,
        paddingHorizontal: tokens.spacing.buttonHorizontal,
        paddingVertical: 10,
        borderRadius: tokens.shape.buttonRadius,
        backgroundColor: background,
        opacity: pressed ? tokens.stateOpacity.pressed : 1,
      })}
    >
      {icon}
      <Text
        style={{
          color,
          fontFamily: tokens.typography.fontFamily.bold,
          fontSize: tokens.typography.sizes.bodySmall,
        }}
      >
        {children}
      </Text>
    </Pressable>
  )
}

export function PrototypeBanner({
  children,
  tone = 'info',
  icon,
}: {
  children: ReactNode
  tone?: 'info' | 'warning' | 'danger'
  icon?: ReactNode
}) {
  const tokens = useDesignTokens()
  const background =
    tone === 'warning'
      ? tokens.colors.warningSurface
      : tone === 'danger'
        ? tokens.colors.dangerSurface
        : tokens.colors.selected

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: tokens.spacing.sm,
        padding: tokens.spacing.bannerPadding,
        borderRadius: tokens.shape.buttonRadius,
        backgroundColor: background,
      }}
    >
      {icon}
      <Text
        style={{
          flex: 1,
          color: tokens.colors.text,
          fontFamily: tokens.typography.fontFamily.regular,
          fontSize: tokens.typography.sizes.label,
          lineHeight: 18,
        }}
      >
        {children}
      </Text>
    </View>
  )
}

export function PrototypePageTitle({ children }: { children: ReactNode }) {
  const tokens = useDesignTokens()
  return (
    <Text
      accessibilityRole="header"
      style={{
        color: tokens.colors.text,
        fontFamily: tokens.typography.fontFamily.bold,
        fontSize: 31,
        lineHeight: 35,
        letterSpacing: -1.25,
      }}
    >
      {children}
    </Text>
  )
}
