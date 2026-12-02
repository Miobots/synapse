import { Bell, Home, Lamp, Laptop, Settings, Users, WandSparkles } from 'lucide-react-native'
import { ScrollView, Text, View } from 'react-native'
import { PrototypeCard, PrototypeListCard, PrototypePageTitle, PrototypePill, PrototypeRow } from '../components/prototype/Primitives'
import type { ExistingScreen } from '../navigation/routes'
import { useDesignTokens } from '../design-system/DesignSystemProvider'

interface HouseholdHubScreenProps {
  onNavigate: (screen: ExistingScreen) => void
}

export function HouseholdHubScreen({ onNavigate }: HouseholdHubScreenProps) {
  const tokens = useDesignTokens()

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
      <PrototypePageTitle>Household</PrototypePageTitle>
      <PrototypeCard style={{ gap: tokens.spacing.sm }}>
        <PrototypePill tone="yellow" icon={<Home size={13} color={tokens.colors.text} />}>
          Noor household
        </PrototypePill>
        <View style={{ gap: tokens.spacing.xxs }}>
          <Text
            style={{
              color: tokens.colors.text,
              fontFamily: tokens.typography.fontFamily.bold,
              fontSize: tokens.typography.sizes.title + 2,
            }}
          >
            People and devices
          </Text>
        </View>
      </PrototypeCard>
      <PrototypeListCard>
        <PrototypeRow
          icon={<Users size={20} color={tokens.colors.text} />}
          tint="sky"
          title="Members"
          detail="Recognition, consent and personal reminders"
          onPress={() => onNavigate('members')}
        />
        <PrototypeRow
          icon={<Laptop size={20} color={tokens.colors.text} />}
          tint="mint"
          title="Devices"
          detail="Laptop pairing and access"
          onPress={() => onNavigate('devices')}
        />
        <PrototypeRow
          icon={<Lamp size={20} color={tokens.colors.text} />}
          tint="butter"
          title="Smart home"
          detail="Home Assistant devices"
          onPress={() => onNavigate('smart-home')}
        />
        <PrototypeRow
          icon={<Settings size={20} color={tokens.colors.text} />}
          tint="lavender"
          title="Settings"
          detail="Language, appearance and privacy"
          onPress={() => onNavigate('settings')}
        />
        <PrototypeRow
          icon={<Bell size={20} color={tokens.colors.text} />}
          tint="rose"
          title="Notifications"
          detail="Categories, push and quiet hours"
          onPress={() => onNavigate('notifications')}
        />
        <PrototypeRow
          icon={<WandSparkles size={20} color={tokens.colors.text} />}
          tint="lavender"
          title="Setup"
          detail="Pair Mio with your household"
          onPress={() => onNavigate('setup')}
          last
        />
      </PrototypeListCard>
    </ScrollView>
  )
}
