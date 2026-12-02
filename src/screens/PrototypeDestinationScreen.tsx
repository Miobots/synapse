import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bell,
  CalendarDays,
  Camera,
  CheckCircle2,
  CircleHelp,
  Cloud,
  Gamepad2,
  HeartPulse,
  Laptop,
  LockKeyhole,
  Phone,
  PhoneCall,
  Shield,
  Users,
  Video,
  Wifi,
} from 'lucide-react-native'
import { Image, ScrollView, Switch, Text, View } from 'react-native'
import { PrototypeBanner, PrototypeButton, PrototypeCard, PrototypeListCard, PrototypePageTitle, PrototypePill, PrototypeRow } from '../components/prototype/Primitives'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import { useTheme } from '../context/ThemeContext'
import type { LiveLink } from '../capabilities/hooks'
import type { ExistingScreen } from '../navigation/routes'

interface PrototypeDestinationScreenProps {
  route: ExistingScreen
  live: LiveLink
  pushStatus: string
  onNavigate: (screen: ExistingScreen) => void
}

export function PrototypeDestinationScreen({
  route,
  live,
  pushStatus,
  onNavigate,
}: PrototypeDestinationScreenProps) {
  const tokens = useDesignTokens()
  const { isDark, setIsDark } = useTheme()

  const page = (() => {
    switch (route) {
      case 'controls':
        return {
          title: 'Drive',
          icon: <Gamepad2 size={21} color={tokens.colors.text} />,
          tone: 'sky' as const,
          heading: 'Manual controls',
          description: 'Phone driving is not available yet.',
        }
      case 'camera':
        return {
          title: 'Camera',
          icon: <Camera size={21} color={tokens.colors.text} />,
          tone: 'mint' as const,
          heading: 'Live camera',
          description: 'Live camera is not available yet.',
        }
      case 'call':
        return {
          title: 'Call Mio',
          icon: <Phone size={21} color={tokens.colors.text} />,
          tone: 'lavender' as const,
          heading: 'Talk through Mio',
          description: 'Calls are not available yet.',
        }
      case 'health':
        return {
          title: 'Health',
          icon: <HeartPulse size={21} color={tokens.colors.text} />,
          tone: 'rose' as const,
          heading: 'Diagnostics and fault history',
          description: 'Health data is unavailable because no health service is connected.',
        }
      case 'memory':
        return {
          title: 'Memory',
          icon: <Cloud size={21} color={tokens.colors.text} />,
          tone: 'lavender' as const,
          heading: 'Robot memory',
          description: 'Memory is not connected to a production service.',
        }
      case 'members':
        return {
          title: 'Members',
          icon: <Users size={21} color={tokens.colors.text} />,
          tone: 'sky' as const,
          heading: 'Household members',
          description: 'Member recognition and consent settings are not available yet.',
        }
      case 'smart-home':
        return {
          title: 'Smart home',
          icon: <Wifi size={21} color={tokens.colors.text} />,
          tone: 'butter' as const,
          heading: 'Home Assistant',
          description: 'No smart-home integration is connected.',
        }
      case 'setup':
        return {
          title: 'Setup',
          icon: <CircleHelp size={21} color={tokens.colors.text} />,
          tone: 'lavender' as const,
          heading: 'Pair Mio with your household',
          description: 'Household setup is not available yet. Laptop pairing is separate.',
        }
      case 'tasks':
      case 'schedule':
        return {
          title: 'Schedule',
          icon: <CalendarDays size={21} color={tokens.colors.text} />,
          tone: 'butter' as const,
          heading: 'Coming up',
          description: 'Preview schedule · Sample reminders',
        }
      case 'notifications':
        return {
          title: 'Notifications',
          icon: <Bell size={21} color={tokens.colors.text} />,
          tone: 'rose' as const,
          heading: 'Notification preferences',
          description: 'Push registration status is shown below. Category preferences are a visual preview.',
        }
      case 'approvals':
        return {
          title: 'Approvals',
          icon: <Shield size={21} color={tokens.colors.text} />,
          tone: 'sky' as const,
          heading: live.approvals.length ? 'Approval request' : 'No pending approvals',
          description: live.approvals.length
            ? 'Use the approval card to review and answer the active request.'
            : 'New requests from the Brain will appear here.',
        }
      case 'settings':
        return {
          title: 'Settings',
          icon: <Cloud size={21} color={tokens.colors.text} />,
          tone: 'lavender' as const,
          heading: 'Language, appearance and privacy',
          description: 'Manage app preferences on this device.',
        }
      case 'privacy':
        return {
          title: 'Privacy',
          icon: <LockKeyhole size={21} color={tokens.colors.text} />,
          tone: 'sky' as const,
          heading: 'Privacy controls',
          description: 'Privacy settings are not connected to a production service yet.',
        }
      default:
        return {
          title: 'Preview',
          icon: <CircleHelp size={21} color={tokens.colors.text} />,
          tone: 'sky' as const,
          heading: 'Unavailable',
          description: 'This destination is not available yet.',
        }
    }
  })()
  const unavailable = ['health', 'memory', 'members', 'smart-home', 'setup', 'privacy'].includes(route)

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: tokens.colors.background }}
      contentContainerStyle={{
        paddingHorizontal: tokens.spacing.screenPadding,
        paddingTop: tokens.spacing.lg,
        paddingBottom: 30,
        gap: 13,
      }}
    >
      <PrototypePageTitle>{page.title}</PrototypePageTitle>

      {route === 'controls' ? (
        <PrototypeCard style={{ gap: tokens.spacing.md }}>
          <View style={{ overflow: 'hidden', borderRadius: tokens.shape.cardRadius }}>
            <Image
              source={require('../../assets/design-reference/living-room.webp')}
              resizeMode="cover"
              style={{ width: '100%', height: 190 }}
              accessibilityLabel="Sample view from Mio in the living room"
            />
            <Text style={{ padding: 10, color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
              Driver view · sample feed
            </Text>
          </View>
          <PrototypePill tone="plain">Stopped</PrototypePill>
          <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.bodySmall, lineHeight: 20 }}>
            This is a visual preview. Driving is unavailable and no robot commands will be sent.
          </Text>
          <View style={{ flexDirection: 'row', gap: tokens.spacing.md }}>
            <View style={{ flex: 1, gap: tokens.spacing.sm, alignItems: 'center' }}>
              <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>Travel</Text>
              <PrototypeButton disabled icon={<ArrowUp size={18} color={tokens.colors.textSecondary} />}>Forward</PrototypeButton>
              <PrototypeButton disabled icon={<ArrowDown size={18} color={tokens.colors.textSecondary} />}>Reverse</PrototypeButton>
            </View>
            <View style={{ flex: 1, gap: tokens.spacing.sm, alignItems: 'center' }}>
              <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>Steering</Text>
              <PrototypeButton disabled icon={<ArrowLeft size={18} color={tokens.colors.textSecondary} />}>Left</PrototypeButton>
              <PrototypeButton disabled icon={<ArrowRight size={18} color={tokens.colors.textSecondary} />}>Right</PrototypeButton>
            </View>
          </View>
          <PrototypeButton variant="danger" disabled icon={<PhoneCall size={18} color={tokens.colors.textSecondary} />}>
            Stop Mio
          </PrototypeButton>
        </PrototypeCard>
      ) : route === 'camera' ? (
        <PrototypeCard style={{ gap: tokens.spacing.md }}>
          <View style={{ overflow: 'hidden', borderRadius: tokens.shape.cardRadius }}>
            <Image
              source={require('../../assets/design-reference/living-room.webp')}
              resizeMode="cover"
              style={{ width: '100%', height: 220 }}
              accessibilityLabel="Sample view from Mio in the living room"
            />
            <Text style={{ padding: 10, color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
              Living room · sample feed
            </Text>
          </View>
          <PrototypeButton disabled icon={<Video size={18} color={tokens.colors.textSecondary} />}>
            Start recording
          </PrototypeButton>
        </PrototypeCard>
      ) : route === 'call' ? (
        <PrototypeCard style={{ gap: tokens.spacing.md }}>
          <PrototypeRow
            icon={<PhoneCall size={20} color={tokens.colors.text} />}
            tint="lavender"
            title="Call the living room"
            detail="Use Mio’s speaker and microphone to talk at home."
            last
          />
          <PrototypeButton disabled icon={<Phone size={18} color={tokens.colors.textSecondary} />}>
            Call Mio
          </PrototypeButton>
          <PrototypeBanner tone="info">Calling is unavailable; this preview will not connect to a microphone or speaker.</PrototypeBanner>
        </PrototypeCard>
      ) : route === 'schedule' || route === 'tasks' ? (
        <>
          <PrototypeBanner tone="info">Illustrative schedule only; no schedule service is connected.</PrototypeBanner>
          <PrototypeListCard>
            <PrototypeRow
              icon={<CalendarDays size={20} color={tokens.colors.text} />}
              tint="butter"
              title="Water the plants"
              detail="Every day · Amina"
              end={<Text style={{ color: tokens.colors.text, fontSize: tokens.typography.sizes.caption }}>10:30 AM</Text>}
            />
            <PrototypeRow
              icon={<Wifi size={20} color={tokens.colors.text} />}
              tint="lavender"
              title="Evening patrol"
              detail="Every day · Household"
              end={<Text style={{ color: tokens.colors.text, fontSize: tokens.typography.sizes.caption }}>7:00 PM</Text>}
              last
            />
          </PrototypeListCard>
        </>
      ) : (
        <PrototypeCard style={{ gap: tokens.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.md }}>
            <PrototypePill tone={unavailable ? 'rose' : page.tone} icon={page.icon}>
              {unavailable
                ? 'Unavailable'
                : route === 'approvals' && live.approvals.length
                  ? 'Waiting for you'
                  : 'Preview'}
            </PrototypePill>
            {route === 'notifications' && <Bell size={19} color={tokens.colors.textSecondary} />}
          </View>
          <View style={{ gap: tokens.spacing.xs }}>
            <Text
              style={{
                color: tokens.colors.text,
                fontFamily: tokens.typography.fontFamily.bold,
                fontSize: tokens.typography.sizes.title,
              }}
            >
              {page.heading}
            </Text>
            <Text
              style={{
                color: tokens.colors.textSecondary,
                fontFamily: tokens.typography.fontFamily.regular,
                fontSize: tokens.typography.sizes.bodySmall,
                lineHeight: 20,
              }}
            >
              {page.description}
            </Text>
          </View>
          {route === 'notifications' && (
            <PrototypeBanner tone="info" icon={<CheckCircle2 size={17} color={tokens.colors.brand} />}>
              {pushStatus}
            </PrototypeBanner>
          )}
          {route === 'setup' && (
            <PrototypeButton variant="soft" onPress={() => onNavigate('devices')} icon={<Laptop size={18} color={tokens.colors.brand} />}>
              Pair a laptop instead
            </PrototypeButton>
          )}
        </PrototypeCard>
      )}

      {route === 'notifications' && (
        <PrototypeListCard>
          <PrototypeRow
            icon={<Bell size={20} color={tokens.colors.text} />}
            tint="rose"
            title="Safety alerts"
            detail="Preview preference"
            disabled
          />
          <PrototypeRow
            icon={<CalendarDays size={20} color={tokens.colors.text} />}
            tint="butter"
            title="Reminders"
            detail="Preview preference"
            disabled
          />
          <PrototypeRow
            icon={<Wifi size={20} color={tokens.colors.text} />}
            tint="sky"
            title="Quiet hours"
            detail="Preview preference"
            disabled
            last
          />
        </PrototypeListCard>
      )}

      {route === 'settings' && (
        <>
          <PrototypeListCard>
            <PrototypeRow
              icon={<CircleHelp size={20} color={tokens.colors.text} />}
              tint="sky"
              title="Language"
              detail="English"
              disabled
            />
            <View style={{ minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md }}>
              <View
                style={{
                  width: 40,
                  height: 40,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: tokens.shape.iconTileRadius,
                  backgroundColor: tokens.colors.lavender,
                }}
              >
                <Cloud size={20} color={tokens.colors.text} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: tokens.colors.text, fontFamily: tokens.typography.fontFamily.semibold, fontSize: tokens.typography.sizes.body }}>
                  Appearance
                </Text>
                <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
                  {isDark ? 'Dark mode' : 'Light mode'}
                </Text>
              </View>
              <Switch value={isDark} onValueChange={setIsDark} accessibilityLabel="Dark appearance" />
            </View>
            <PrototypeRow
              icon={<LockKeyhole size={20} color={tokens.colors.text} />}
              tint="sky"
              title="Privacy"
              detail="Privacy details and controls"
              onPress={() => onNavigate('privacy')}
              last
            />
          </PrototypeListCard>
        </>
      )}

      {route === 'approvals' && live.approvals.length === 0 && (
        <PrototypeBanner tone="info" icon={<Shield size={17} color={tokens.colors.brand} />}>
          Approval requests are handled by the global approval card when the Brain sends one.
        </PrototypeBanner>
      )}
    </ScrollView>
  )
}
