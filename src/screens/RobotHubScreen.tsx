import {
  Activity,
  Bot,
  Camera,
  Cloud,
  Gamepad2,
  Map as MapIcon,
  Phone,
} from 'lucide-react-native'
import { ScrollView, Text, View } from 'react-native'
import { PrototypeCard, PrototypePageTitle, PrototypePill, PrototypeRow, PrototypeSectionTitle } from '../components/prototype/Primitives'
import { Capability } from '../components/Capability'
import { RunControls } from '../components/RunControls'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import { useCapabilities, type LiveLink } from '../capabilities/hooks'
import type { ExistingScreen } from '../navigation/routes'

interface RobotHubScreenProps {
  live: LiveLink
  onNavigate: (screen: ExistingScreen) => void
}

export function RobotHubScreen({ live, onNavigate }: RobotHubScreenProps) {
  const tokens = useDesignTokens()
  const { items } = useCapabilities(live)
  const robotOnline = live.heart.fresh
  const brainOnline = live.brain.fresh
  const robotSeen = live.heart.lastSeenAtMs !== undefined
  const brainSeen = live.brain.lastSeenAtMs !== undefined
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
      <PrototypePageTitle>Your robot</PrototypePageTitle>

      <PrototypeCard style={{ gap: tokens.spacing.xs }}>
        <Text
          style={{
            color: tokens.colors.text,
            fontFamily: tokens.typography.fontFamily.bold,
            fontSize: tokens.typography.sizes.title + 2,
            marginBottom: tokens.spacing.xs,
          }}
        >
          Connection health
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md }}>
          <View
            style={{
              width: 40,
              height: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: tokens.shape.iconTileRadius,
              backgroundColor: tokens.colors.mint,
            }}
          >
            <Bot size={20} color={tokens.colors.text} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: tokens.colors.text,
                fontFamily: tokens.typography.fontFamily.semibold,
                fontSize: tokens.typography.sizes.body,
              }}
            >
              Mio · Heart
            </Text>
            <Text
              style={{
                color: tokens.colors.textSecondary,
                fontFamily: tokens.typography.fontFamily.regular,
                fontSize: tokens.typography.sizes.caption,
              }}
            >
              {robotOnline ? 'Connected' : robotSeen ? 'Last known' : 'Unknown'}
            </Text>
          </View>
          <PrototypePill tone={robotOnline ? 'mint' : live.status === 'connecting' ? 'blue' : 'rose'}>
            {robotOnline ? 'Connected' : live.status === 'connecting' ? 'Connecting' : robotSeen ? 'Offline' : 'Unknown'}
          </PrototypePill>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: tokens.spacing.md }}>
          <View
            style={{
              width: 40,
              height: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: tokens.shape.iconTileRadius,
              backgroundColor: tokens.colors.sky,
            }}
          >
            <Cloud size={20} color={tokens.colors.text} />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: tokens.colors.text,
                fontFamily: tokens.typography.fontFamily.semibold,
                fontSize: tokens.typography.sizes.body,
              }}
            >
              Brain
            </Text>
            <Text
              style={{
                color: tokens.colors.textSecondary,
                fontFamily: tokens.typography.fontFamily.regular,
                fontSize: tokens.typography.sizes.caption,
              }}
            >
              {brainOnline ? 'Connected' : live.reason ?? (brainSeen ? 'Last known' : 'Unknown')}
            </Text>
          </View>
          <PrototypePill tone={brainOnline ? 'mint' : live.status === 'connecting' ? 'blue' : 'rose'}>
            {brainOnline ? 'Connected' : live.status === 'connecting' ? 'Connecting' : brainSeen ? 'Offline' : 'Unknown'}
          </PrototypePill>
        </View>
      </PrototypeCard>

      <View>
        <PrototypeRow
          icon={<MapIcon size={20} color={tokens.colors.text} />}
          tint="sky"
          title="Map"
          detail="Rooms, routes and destinations"
          onPress={() => onNavigate('map')}
        />
        <PrototypeRow
          icon={<Gamepad2 size={20} color={tokens.colors.text} />}
          tint="mint"
          title="Drive"
          detail="Manual controls"
          onPress={() => onNavigate('controls')}
        />
        <PrototypeRow
          icon={<Camera size={20} color={tokens.colors.text} />}
          tint="lavender"
          title="Camera"
          detail="Live view and recording"
          onPress={() => onNavigate('camera')}
        />
        <PrototypeRow
          icon={<Phone size={20} color={tokens.colors.text} />}
          tint="butter"
          title="Calls"
          detail="Talk through Mio"
          onPress={() => onNavigate('call')}
        />
        <PrototypeRow
          icon={<Activity size={20} color={tokens.colors.text} />}
          tint="rose"
          title="Health"
          detail="Diagnostics and fault history"
          onPress={() => onNavigate('health')}
          last
        />
      </View>

      <RunControls live={live} />

      <PrototypeCard style={{ gap: tokens.spacing.md }}>
        <PrototypeSectionTitle title="Capabilities" />
        {items.length === 0 && (
          <Text style={{ color: tokens.colors.textSecondary }}>Waiting for capability reports.</Text>
        )}
        {items.map((item) => (
          <Capability key={item.id} name={item.label} title={item.action} state={item.state} />
        ))}
      </PrototypeCard>
    </ScrollView>
  )
}
