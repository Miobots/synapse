import { Pressable, ScrollView, Text, View } from 'react-native'
import { Bell, BookOpen, CheckSquare, FileClock, ShieldCheck } from 'lucide-react-native'
import { ApprovalCard } from '../components/ApprovalCard'
import { DemoStamp, SectionHeading, SurfaceCard } from '../components/DesignPrimitives'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'
import type { LiveLink } from '../capabilities/hooks'
import type { Screen } from '../types'

const DEMO_ACTIVITY = [
  { title: 'Water the plants', detail: 'Reminder · today at 10:30 AM', Icon: Bell },
  { title: 'Calculator opened', detail: 'Study laptop · approved by Amina · 8:42 AM', Icon: ShieldCheck },
]

export function ActivityScreen({
  live,
  previewMode,
  onNavigate,
}: {
  live: LiveLink
  previewMode: boolean
  onNavigate: (screen: Screen) => void
}) {
  const { theme: C } = useTheme()
  const quickLinks: { title: string; screen: Screen; Icon: typeof Bell }[] = [
    { title: 'Schedule', screen: 'schedule', Icon: CheckSquare },
    { title: 'Tasks', screen: 'tasks', Icon: CheckSquare },
    { title: 'Memory', screen: 'memory', Icon: BookOpen },
    { title: 'Activity log', screen: 'audit', Icon: FileClock },
  ]

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 28 }}>
      <View style={{ gap: 4 }}>
        <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>Approvals</Text>
        <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19, ...font(500) }}>
          Review requests before Mio can use a paired laptop.
        </Text>
      </View>

      <ApprovalCard live={live} previewMode={previewMode} />
      {!previewMode && live.approvals.length === 0 && (
        <SurfaceCard>
          <Text style={{ color: C.text, fontSize: 14, ...font(600) }}>No approvals waiting</Text>
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
            New laptop requests will appear here. A notification only opens Synapse; it never approves a request.
          </Text>
        </SurfaceCard>
      )}

      <View style={{ gap: 12 }}>
        <SectionHeading title="Recent activity" action="Activity log" onPress={() => onNavigate('audit')} />
        {previewMode ? (
          <SurfaceCard style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
            {DEMO_ACTIVITY.map(({ title, detail, Icon }, index) => (
              <View key={title}>
                {index > 0 && <View style={{ height: 1, backgroundColor: C.border, marginLeft: 16 }} />}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
                  <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: index === 0 ? '#F9EAB0' : '#E5EBFF', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={17} color={C.text} />
                  </View>
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>{title}</Text>
                    <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>{detail}</Text>
                  </View>
                </View>
              </View>
            ))}
            <View style={{ paddingHorizontal: 14, paddingBottom: 12 }}>
              <DemoStamp label="SAMPLE ACTIVITY" />
            </View>
          </SurfaceCard>
        ) : (
          <SurfaceCard>
            <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
              Recent sample activity is available in Preview. The verified audit log is available from the Household tab when connected.
            </Text>
          </SurfaceCard>
        )}
      </View>

      <View style={{ gap: 12 }}>
        <SectionHeading title="More" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {quickLinks.map(({ title, screen, Icon }) => (
            <Pressable
              key={screen}
              onPress={() => onNavigate(screen)}
              accessibilityRole="button"
              style={{ flexGrow: 1, flexBasis: '46%', minHeight: 76, alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border }}
            >
              <Icon size={19} color={C.primary} />
              <Text style={{ color: C.text, fontSize: 11, ...font(600) }}>{title}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Pressable onPress={() => onNavigate('notifications')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Bell size={16} color={C.primary} />
        <Text style={{ color: C.primary, fontSize: 13, ...font(600) }}>Notification preferences</Text>
      </Pressable>
    </ScrollView>
  )
}
