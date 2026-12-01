import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import {
  Bot,
  Camera,
  ChevronRight,
  Cloud,
  Compass,
  Gamepad2,
  HeartPulse,
  Phone,
} from 'lucide-react-native'
import { Capability } from '../components/Capability'
import { DemoStamp, SurfaceCard } from '../components/DesignPrimitives'
import { useCapabilities, type LiveLink } from '../capabilities/hooks'
import type { CapabilityState } from '../capabilities/merge'
import { useTheme } from '../context/ThemeContext'
import { Language, HeartCapabilities, Topics } from '../protocol'
import { font } from '../theme'
import type { Screen } from '../types'

const ROBOT_PAGES: {
  title: string
  detail: string
  screen: Screen
  Icon: typeof Compass
}[] = [
  { title: 'Map', detail: 'Rooms, routes and destinations', screen: 'map', Icon: Compass },
  { title: 'Drive', detail: 'Manual controls', screen: 'drive', Icon: Gamepad2 },
  { title: 'Camera', detail: 'Live view and recording', screen: 'camera', Icon: Camera },
  { title: 'Calls', detail: 'Talk through Mio', screen: 'call', Icon: Phone },
  { title: 'Health', detail: 'Diagnostics and fault history', screen: 'health', Icon: HeartPulse },
]

export function RobotScreen({
  live,
  previewMode,
  onNavigate,
}: {
  live: LiveLink
  previewMode: boolean
  onNavigate: (screen: Screen) => void
}) {
  const { theme: C } = useTheme()
  const { items } = useCapabilities(live)
  const voice = items.find((item) => item.id === HeartCapabilities.LOCAL_VOICE)
  const docking = items.find((item) => item.id === HeartCapabilities.DOCKING)
  const [message, setMessage] = useState<string>()
  const [sendingGreeting, setSendingGreeting] = useState(false)

  const voiceState: CapabilityState = previewMode
    ? { status: 'available' }
    : voice?.state ?? {
        status: 'unavailable',
        reason: live.heart.fresh
          ? 'Mio has not announced local voice yet.'
          : 'Mio is unreachable. Check its power and network.',
      }

  const dockingState: CapabilityState = previewMode
    ? { status: 'available' }
    : docking?.state.status === 'unavailable'
      ? docking.state
      : {
          status: 'unavailable',
          reason: 'Docking requests are not available in this app yet.',
        }

  const sendGreeting = async () => {
    if (previewMode) {
      setMessage('Mio acknowledged the sample spoken greeting. No command was sent.')
      return
    }
    if (voiceState.status === 'unavailable') return

    setSendingGreeting(true)
    const result = await live.command(Topics.VOICE_SPEAK, {
      text: 'Hello! How can I help?',
      lang: Language.EN,
    })
    setSendingGreeting(false)
    setMessage(
      result.status === 'accepted'
        ? 'Mio accepted the greeting request.'
        : result.status === 'rejected'
          ? `Mio refused the greeting${result.reason ? `: ${result.reason}` : '.'}`
          : result.reason,
    )
  }

  const requestDocking = () => {
    if (previewMode) {
      setMessage('Preview response received · Mio docked and charging. No command was sent.')
    }
  }

  const linkStatus = (fresh: boolean) =>
    fresh ? 'Connected' : live.status === 'connecting' ? 'Connecting' : 'Unreachable'

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingHorizontal: 19, paddingTop: 16, paddingBottom: 28, gap: 14 }}
    >
      <Text style={{ color: C.text, fontSize: 28, letterSpacing: -0.5, ...font(700) }}>Your Robot</Text>

      <SurfaceCard style={{ padding: 14, gap: 10 }}>
        <Text style={{ color: C.text, fontSize: 16, ...font(700) }}>Connection health</Text>
        <ConnectionRow Icon={Bot} title="Mio · Heart" detail={linkStatus(live.heart.fresh)} />
        <View style={{ height: 1, backgroundColor: C.border, marginLeft: 44 }} />
        <ConnectionRow Icon={Cloud} title="Brain" detail={linkStatus(live.brain.fresh)} />
      </SurfaceCard>

      {ROBOT_PAGES.map(({ title, detail, screen, Icon }) => (
        <Pressable
          key={screen}
          onPress={() => onNavigate(screen)}
          accessibilityRole="button"
          accessibilityLabel={`${title}. ${detail}`}
        >
          <SurfaceCard style={{ padding: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Icon size={20} color={C.primary} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ color: C.text, fontSize: 14, ...font(600) }}>{title}</Text>
                <Text style={{ color: C.muted, fontSize: 12, ...font(500) }}>{detail}</Text>
              </View>
              <ChevronRight size={18} color={C.muted} />
            </View>
          </SurfaceCard>
        </Pressable>
      ))}

      <SurfaceCard style={{ gap: 14 }}>
        <Text style={{ color: C.text, fontSize: 16, ...font(700) }}>Robot capabilities</Text>
        {previewMode && <DemoStamp label="SAMPLE CAPABILITIES" />}
        <Capability
          name="Local voice"
          title={sendingGreeting ? 'Sending greeting…' : 'Speak a greeting'}
          state={voiceState}
          onPress={sendGreeting}
        />
        <Capability
          name="Docking"
          title="Request docking"
          state={dockingState}
          onPress={requestDocking}
        />
        {message && (
          <Text accessibilityLiveRegion="polite" style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
            {message}
          </Text>
        )}
      </SurfaceCard>
    </ScrollView>
  )
}

function ConnectionRow({
  Icon,
  title,
  detail,
}: {
  Icon: typeof Bot
  title: string
  detail: string
}) {
  const { theme: C } = useTheme()
  const connected = detail === 'Connected'

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Icon size={18} color={C.primary} />
      <Text style={{ flex: 1, color: C.text, fontSize: 13, ...font(600) }}>{title}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: connected ? C.green : C.yellow }} />
        <Text style={{ color: connected ? C.green : C.muted, fontSize: 12, ...font(600) }}>{detail}</Text>
      </View>
    </View>
  )
}
