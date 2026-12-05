import {
  ArrowUpRight,
  Battery,
  CalendarDays,
  Camera,
  Gamepad2,
  MapPin,
  Phone,
  Wifi,
} from 'lucide-react-native'
import { Image, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native'
import { ActionShortcut } from '../components/ui'
import {
  PrototypeCard,
  PrototypePageTitle,
  PrototypePill,
  PrototypeRow,
  PrototypeSectionTitle,
} from '../components/prototype/Primitives'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import type { ExistingScreen } from '../navigation/routes'
import type { LiveLink } from '../capabilities/hooks'
import { batteryStatus } from './batteryStatus'

interface HomeScreenProps {
  live: LiveLink
  onNavigate: (screen: ExistingScreen) => void
  onOpenRobot: () => void
}

export function HomeScreen({ live, onNavigate, onOpenRobot }: HomeScreenProps) {
  const tokens = useDesignTokens()
  const { width: windowWidth } = useWindowDimensions()
  const robotOnline = live.heart.fresh
  const bothConnected = live.brain.fresh && robotOnline
  const battery = batteryStatus(live)
  const shortcutStyle = { flexBasis: '22%' as const }
  const heroImageHeight = Math.min(
    280,
    (windowWidth - tokens.spacing.screenPadding * 2) / 1.5,
  )

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tokens.colors.background }}
      contentContainerStyle={{
        paddingHorizontal: tokens.spacing.screenPadding,
        paddingTop: tokens.spacing.lg,
        paddingBottom: 30,
        gap: tokens.spacing.xl,
      }}
    >
      <PrototypePageTitle>Home</PrototypePageTitle>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Mio status. Open the map"
        onPress={() => onNavigate('map')}
        style={({ pressed }) => ({
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: tokens.colors.border,
          borderRadius: tokens.shape.heroRadius,
          backgroundColor: tokens.colors.selected,
          opacity: pressed ? tokens.stateOpacity.pressed : 1,
        })}
      >
        <View
          style={{
            position: 'relative',
            height: heroImageHeight,
            backgroundColor: tokens.colors.sky,
          }}
        >
          <Image
            source={require('../../assets/design-reference/mio-room.webp')}
            resizeMode="contain"
            style={{ width: '100%', height: '100%' }}
            accessibilityLabel="Illustrated model of Mio in the living room"
          />
          <View
            style={{
              position: 'absolute',
              top: 11,
              left: 12,
              right: 12,
              flexDirection: 'row',
              justifyContent: 'space-between',
              gap: tokens.spacing.sm,
            }}
          >
            <PrototypePill dotColor={robotOnline ? tokens.colors.success : tokens.colors.warning}>
              {robotOnline ? 'Mio online' : live.heart.lastSeenAtMs !== undefined ? 'Mio offline' : 'Mio status unknown'}
            </PrototypePill>
            <PrototypePill tone="plain" icon={<Battery size={15} color={tokens.colors.text} />}>
              {battery.label}
            </PrototypePill>
          </View>
        </View>
        <View
          style={{
            minHeight: 69,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: tokens.spacing.md,
            paddingHorizontal: 17,
            paddingVertical: 14,
            backgroundColor: tokens.colors.selected,
          }}
        >
          <View style={{ flex: 1, gap: 3 }}>
            <Text
              style={{
                color: tokens.colors.text,
                fontFamily: tokens.typography.fontFamily.bold,
                fontSize: tokens.typography.sizes.status,
              }}
            >
              {battery.charging ? 'Mio is charging' : 'Activity unknown'}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <MapPin size={14} color={tokens.colors.textSecondary} />
              <Text
                style={{
                  color: tokens.colors.textSecondary,
                  fontFamily: tokens.typography.fontFamily.regular,
                  fontSize: tokens.typography.sizes.caption,
                }}
              >
                Room unknown
              </Text>
            </View>
          </View>
          <View
            style={{
              width: 40,
              height: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 20,
              backgroundColor: tokens.colors.neutralSurface,
            }}
          >
            <ArrowUpRight size={19} color={tokens.colors.text} />
          </View>
        </View>
      </Pressable>

      <View style={{ gap: tokens.spacing.sm }}>
        <PrototypeSectionTitle title="Quick actions" />
        <View style={{ flexDirection: 'row', gap: tokens.spacing.sm }}>
          <ActionShortcut
            label="Drive"
            icon={<Gamepad2 size={tokens.icons.shortcut} color={tokens.colors.text} />}
            tint="sky"
            onPress={() => onNavigate('controls')}
            style={shortcutStyle}
          />
          <ActionShortcut
            label="Camera"
            icon={<Camera size={tokens.icons.shortcut} color={tokens.colors.text} />}
            tint="mint"
            onPress={() => onNavigate('camera')}
            style={shortcutStyle}
          />
          <ActionShortcut
            label="Call"
            icon={<Phone size={tokens.icons.shortcut} color={tokens.colors.text} />}
            tint="lavender"
            onPress={() => onNavigate('call')}
            style={shortcutStyle}
          />
          <ActionShortcut
            label="Remind"
            icon={<CalendarDays size={tokens.icons.shortcut} color={tokens.colors.text} />}
            tint="butter"
            onPress={() => onNavigate('schedule')}
            style={shortcutStyle}
          />
        </View>
      </View>

      <PrototypeCard style={{ paddingVertical: tokens.spacing.xs, paddingHorizontal: tokens.spacing.md }}>
        <PrototypeRow
          icon={<Wifi size={20} color={tokens.colors.text} />}
          tint="sky"
          title="Connection details"
          detail={
            bothConnected
              ? 'Both connected'
              : live.brain.fresh
                ? 'Robot connection unavailable'
                : live.status === 'connecting'
                  ? 'Connecting to the Brain'
                  : live.reason ?? 'Brain disconnected'
          }
          onPress={onOpenRobot}
          last
        />
      </PrototypeCard>
    </ScrollView>
  )
}
