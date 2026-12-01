import { ImageBackground, Pressable, ScrollView, Text, View } from 'react-native'
import {
  Battery,
  CalendarDays,
  Camera,
  ChevronRight,
  Gamepad2,
  MapPin,
  Phone,
  Sprout,
  Sun,
  Waypoints,
  Wifi,
} from 'lucide-react-native'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'
import { DemoStamp, SectionHeading, SurfaceCard } from '../components/DesignPrimitives'
import type { LiveLink } from '../capabilities/hooks'
import { useRobotStatus } from '../status/hooks'
import type { Screen } from '../types'

const QUICK_ACTIONS = [
  { label: 'Drive', screen: 'drive' as Screen, Icon: Gamepad2, color: '#DFE8FA' },
  { label: 'Camera', screen: 'camera' as Screen, Icon: Camera, color: '#DDEEE0' },
  { label: 'Call', screen: 'call' as Screen, Icon: Phone, color: '#E8E2F3' },
  { label: 'Remind', screen: 'schedule' as Screen, Icon: CalendarDays, color: '#F9EAB0' },
]

export function HomeScreen({
  live,
  previewMode,
  onNavigate,
}: {
  live: LiveLink
  previewMode: boolean
  onNavigate: (screen: Screen) => void
}) {
  const { theme: C } = useTheme()
  const { tiles } = useRobotStatus({
    heart: {
      fresh: live.heart.fresh,
      snapshot: live.battery
        ? { batteryPct: live.battery.percentage, isCharging: live.battery.is_charging }
        : undefined,
      snapshotFresh: live.batteryFresh,
      lastSeenAtMs: live.batteryAtMs,
    },
    brain: {
      fresh: live.brain.fresh,
      lastSeenAtMs: live.brain.lastSeenAtMs,
    },
    laptops: {
      paired: live.pairedDevices.length,
      online: live.pairedDevices.filter((device) => device.online).length,
    },
  })

  const batteryTile = tiles.find((tile) => tile.id === 'battery')
  const battery = batteryTile?.value ?? 'Unknown'
  const batteryLabel = previewMode
    ? '82%'
    : batteryTile && !batteryTile.fresh && battery !== 'Unknown'
      ? `Cached · ${battery}`
      : battery
  const room = tiles.find((tile) => tile.id === 'room')?.value ?? 'Unknown'
  const activity = tiles.find((tile) => tile.id === 'activity')?.value ?? 'Unknown'
  const heroStatus = previewMode
    ? 'Mio is resting'
    : activity === 'Unknown'
      ? 'Waiting for Mio to report status'
      : `Mio ${activity.toLowerCase()}`
  const connectionDetail = previewMode
    ? 'Sample · Brain online · Mio online'
    : live.status === 'connecting'
      ? 'Connecting to the Brain'
      : live.status !== 'connected'
        ? 'Brain offline'
        : `Brain ${live.brain.fresh ? 'online' : 'awaiting updates'} · Mio ${live.heart.fresh ? 'online' : 'awaiting updates'}`
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ gap: 22, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 28 }}>
        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Sun size={15} color="#A77B1A" />
            <Text style={{ color: C.muted, fontSize: 13, ...font(600) }}>{today}</Text>
          </View>
          <Text style={{ color: C.text, fontSize: 29, letterSpacing: -0.8, ...font(700) }}>
            {previewMode ? 'Good morning, Amina.' : 'Good morning.'}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Mio map"
          onPress={() => onNavigate('map')}
          style={{
            overflow: 'hidden',
            borderRadius: 24,
            borderWidth: 1,
            borderColor: '#BCC9EF',
            backgroundColor: '#E4E9FB',
          }}
        >
          <ImageBackground
            source={require('../../assets/home-hero.webp')}
            resizeMode="cover"
            style={{ aspectRatio: 1.53, justifyContent: 'space-between', padding: 12 }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ backgroundColor: '#FFFFFFF2', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5 }}>
                <Text style={{ color: '#263141', fontSize: 11, ...font(700) }}>
                  ● {previewMode ? 'Mio online · demo' : live.heart.fresh ? 'Mio online' : 'Mio offline'}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFFFFFF2', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 }}>
                <Battery size={13} color="#344775" />
                <Text style={{ color: '#263141', fontSize: 11, ...font(700) }}>{batteryLabel}</Text>
              </View>
            </View>
            <DemoStamp label={previewMode ? 'SAMPLE STATUS' : 'ILLUSTRATION'} />
          </ImageBackground>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 15 }}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={{ color: '#263858', fontSize: 20, ...font(700) }}>{heroStatus}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <MapPin size={13} color="#637496" />
                <Text style={{ color: '#637496', fontSize: 12, ...font(500) }}>
                  {previewMode ? 'Living room' : room === 'Unknown' ? 'Room unknown' : room}
                </Text>
              </View>
            </View>
            <View style={{ width: 38, height: 38, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: C.primary, fontSize: 20, ...font(600) }}>↗</Text>
            </View>
          </View>
        </Pressable>

        <View style={{ gap: 12 }}>
          <SectionHeading title="Quick actions" />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {QUICK_ACTIONS.map(({ label, screen, Icon, color }) => (
              <Pressable
                key={label}
                onPress={() => onNavigate(screen)}
                accessibilityRole="button"
                style={{
                  flex: 1,
                  minHeight: 76,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 7,
                  borderRadius: 17,
                  backgroundColor: color,
                }}
              >
                <Icon size={21} color={C.text} />
                <Text style={{ color: C.text, fontSize: 11, ...font(600) }}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ gap: 12 }}>
          <SectionHeading title="Coming up" action="Schedule" onPress={() => onNavigate('schedule')} />
          <SurfaceCard style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
            <ScheduleRow title="Water the plants" detail="Every day · Amina" time="10:30 AM" color="#F9EAB0" Icon={Sprout} />
            <View style={{ height: 1, backgroundColor: C.border, marginLeft: 16 }} />
            <ScheduleRow title="Evening patrol" detail="Every day · Household" time="7:00 PM" color="#E8E2F3" Icon={Waypoints} />
            <View style={{ paddingHorizontal: 14, paddingBottom: 12 }}>
              <DemoStamp label="SAMPLE SCHEDULE" />
            </View>
          </SurfaceCard>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Connection details. Open Robot."
          onPress={() => onNavigate('robot')}
        >
          <SurfaceCard style={{ padding: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Wifi size={20} color={C.primary} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ color: C.text, fontSize: 14, ...font(600) }}>Connection details</Text>
                <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>{connectionDetail}</Text>
              </View>
              <ChevronRight size={18} color={C.muted} />
            </View>
          </SurfaceCard>
        </Pressable>
      </ScrollView>
    </View>
  )
}

function ScheduleRow({
  title,
  detail,
  time,
  color,
  Icon,
}: {
  title: string
  detail: string
  time: string
  color: string
  Icon: typeof Sprout
}) {
  const { theme: C } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
      <View style={{ width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: color }}>
        <Icon size={19} color={C.text} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ color: C.text, fontSize: 14, ...font(600) }}>{title}</Text>
        <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>{detail}</Text>
      </View>
      <Text style={{ color: C.text, fontSize: 11, ...font(600) }}>{time}</Text>
    </View>
  )
}
