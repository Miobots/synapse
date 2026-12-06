import {
  Bell,
  ClipboardList,
  FileText,
  Shield,
} from 'lucide-react-native'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { PrototypePageTitle, PrototypeSectionTitle } from '../components/prototype/Primitives'
import { AlertList } from '../components/AlertList'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import type { ExistingScreen } from '../navigation/routes'
import type { LiveLink } from '../capabilities/hooks'

interface ActivityHubScreenProps {
  live: LiveLink
  onNavigate: (screen: ExistingScreen) => void
}

export function ActivityHubScreen({ live, onNavigate }: ActivityHubScreenProps) {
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
      <PrototypePageTitle>Activity</PrototypePageTitle>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        <QuickLink label="Approvals" icon={<Shield size={18} color={tokens.colors.brand} />} onPress={() => onNavigate('approvals')} />
        <QuickLink label="Memory" icon={<Bell size={18} color={tokens.colors.brand} />} onPress={() => onNavigate('memory')} />
        <QuickLink label="Reminders" icon={<ClipboardList size={18} color={tokens.colors.brand} />} onPress={() => onNavigate('tasks')} />
        <QuickLink label="Audit" icon={<FileText size={18} color={tokens.colors.brand} />} onPress={() => onNavigate('audit')} />
      </View>

      <PrototypeSectionTitle
        title="Recent alerts"
        action="Preferences"
        onAction={() => onNavigate('notifications')}
      />

      <AlertList live={live} />
    </ScrollView>
  )
}

function QuickLink({
  label,
  icon,
  onPress,
}: {
  label: string
  icon: React.ReactNode
  onPress: () => void
}) {
  const tokens = useDesignTokens()
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexBasis: '38%',
        minHeight: 47,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: tokens.spacing.sm,
        paddingHorizontal: 14,
        borderRadius: tokens.shape.buttonRadius,
        backgroundColor: tokens.colors.selected,
        opacity: pressed ? tokens.stateOpacity.pressed : 1,
      })}
    >
      {icon}
      <Text style={{ color: tokens.colors.brand, fontFamily: tokens.typography.fontFamily.bold, fontSize: tokens.typography.sizes.caption }}>
        {label}
      </Text>
    </Pressable>
  )
}
