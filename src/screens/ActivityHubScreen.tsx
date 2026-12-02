import { useState } from 'react'
import {
  Battery,
  Bell,
  CalendarDays,
  Camera,
  ClipboardList,
  FileText,
  Shield,
} from 'lucide-react-native'
import { Image, Pressable, ScrollView, Text, View } from 'react-native'
import { BottomSheet } from '../components/ui'
import { PrototypeButton, PrototypeCard, PrototypePageTitle, PrototypePill, PrototypeRow, PrototypeSectionTitle } from '../components/prototype/Primitives'
import { useDesignTokens } from '../design-system/DesignSystemProvider'
import type { ExistingScreen } from '../navigation/routes'

interface ActivityHubScreenProps {
  onNavigate: (screen: ExistingScreen) => void
}

const ALERTS = [
  { id: 'reminder', icon: 'calendar', title: 'Morning reminder delivered', category: 'Reminders', time: '09:08', tone: 'blue' as const },
  { id: 'movement', icon: 'camera', title: 'Movement by the window', category: 'Security', time: '08:51', tone: 'yellow' as const },
  { id: 'charge', icon: 'battery', title: 'Charging complete', category: 'Robot', time: '08:30', tone: 'green' as const },
]
const FILTERS = ['All', 'Safety', 'Security', 'Reminders', 'Robot'] as const

export function ActivityHubScreen({ onNavigate }: ActivityHubScreenProps) {
  const tokens = useDesignTokens()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All')
  const [acknowledged, setAcknowledged] = useState<string[]>([])
  const [selectedAlert, setSelectedAlert] = useState<(typeof ALERTS)[number]>()
  const visibleAlerts = ALERTS.filter((alert) => filter === 'All' || alert.category === filter)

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
        <QuickLink label="Tasks" icon={<ClipboardList size={18} color={tokens.colors.brand} />} onPress={() => onNavigate('tasks')} />
        <QuickLink label="Audit" icon={<FileText size={18} color={tokens.colors.brand} />} onPress={() => onNavigate('audit')} />
      </View>

      <PrototypeSectionTitle
        title="Recent alerts"
        action="Preferences"
        onAction={() => onNavigate('notifications')}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7 }}>
        {FILTERS.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === item }}
            onPress={() => setFilter(item)}
            style={{
              minHeight: 44,
              justifyContent: 'center',
              paddingHorizontal: 13,
              borderWidth: 1,
              borderColor: filter === item ? tokens.colors.brand : tokens.colors.border,
              borderRadius: tokens.shape.buttonRadius,
              backgroundColor: filter === item ? tokens.colors.selected : tokens.colors.surface,
            }}
          >
            <Text
              style={{
                color: filter === item ? tokens.colors.brand : tokens.colors.textSecondary,
                fontFamily: tokens.typography.fontFamily.semibold,
                fontSize: tokens.typography.sizes.caption,
              }}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {visibleAlerts.map((alert) => {
        const isAcknowledged = acknowledged.includes(alert.id)
        const icon = alert.icon === 'camera'
          ? <Camera size={20} color={tokens.colors.text} />
          : alert.icon === 'calendar'
            ? <CalendarDays size={20} color={tokens.colors.text} />
            : <Battery size={20} color={tokens.colors.text} />

        return (
          <PrototypeCard key={alert.id} style={{ gap: tokens.spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: tokens.spacing.sm }}>
              <PrototypePill tone={isAcknowledged ? 'mint' : alert.tone}>
                {isAcknowledged ? 'Acknowledged' : alert.id === 'movement' ? 'Attention' : 'Information'}
              </PrototypePill>
              <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.caption }}>
                {alert.time}
              </Text>
            </View>
            {alert.id === 'movement' && (
              <Image
                source={require('../../assets/design-reference/living-room.webp')}
                resizeMode="cover"
                style={{ width: '100%', height: 84, borderRadius: 11 }}
                accessibilityLabel="Window motion evidence"
              />
            )}
            <PrototypeRow
              icon={icon}
              tint={alert.tone === 'yellow' ? 'butter' : alert.tone === 'blue' ? 'sky' : 'mint'}
              title={alert.title}
              detail={`${alert.category} · Review alert`}
              onPress={() => setSelectedAlert(alert)}
              last
            />
          </PrototypeCard>
        )
      })}

      {visibleAlerts.length === 0 && (
        <PrototypeCard>
          <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.bodySmall }}>
            No alerts in this category.
          </Text>
        </PrototypeCard>
      )}

      <BottomSheet
        visible={selectedAlert !== undefined}
        title={selectedAlert?.title ?? 'Alert'}
        onClose={() => setSelectedAlert(undefined)}
      >
        {selectedAlert && (
          <>
            <PrototypePill tone={acknowledged.includes(selectedAlert.id) ? 'mint' : selectedAlert.tone}>
              {acknowledged.includes(selectedAlert.id) ? 'Acknowledged' : selectedAlert.category}
            </PrototypePill>
            <Text style={{ color: tokens.colors.textSecondary, fontSize: tokens.typography.sizes.bodySmall }}>
              {selectedAlert.time} · Preview alert
            </Text>
            {!acknowledged.includes(selectedAlert.id) && (
              <PrototypeButton
                variant="soft"
                onPress={() => setAcknowledged((current) => [...current, selectedAlert.id])}
              >
                Acknowledge
              </PrototypeButton>
            )}
          </>
        )}
      </BottomSheet>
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
