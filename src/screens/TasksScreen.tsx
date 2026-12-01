import { Pressable, ScrollView, Text, View } from 'react-native'
import { CalendarDays, Clock3, Plus, Sprout, Waypoints } from 'lucide-react-native'
import { DemoStamp, SectionHeading, SurfaceCard } from '../components/DesignPrimitives'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'
import type { Screen } from '../types'

export function TasksScreen({
  previewMode,
  onNavigate,
}: {
  previewMode: boolean
  onNavigate: (screen: Screen) => void
}) {
  const { theme: C } = useTheme()
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 28 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ gap: 4 }}>
          <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>Schedule</Text>
          <Text style={{ color: C.muted, fontSize: 13, ...font(500) }}>Reminders and household routines.</Text>
        </View>
        <Pressable disabled accessibilityRole="button" accessibilityLabel="Add reminder unavailable" style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#E6EBFF', alignItems: 'center', justifyContent: 'center', opacity: 0.6 }}>
          <Plus size={19} color={C.primary} />
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E6EBFF', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 12 }}>
          <CalendarDays size={14} color={C.primary} />
          <Text style={{ color: C.primary, fontSize: 11, ...font(700) }}>Today</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.surface, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 12, borderWidth: 1, borderColor: C.border }}>
          <Clock3 size={14} color={C.muted} />
          <Text style={{ color: C.muted, fontSize: 11, ...font(600) }}>Upcoming</Text>
        </View>
      </View>

      {previewMode ? (
        <SurfaceCard style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
          <ScheduleItem title="Water the plants" detail="Every day · Amina" time="10:30 AM" Icon={Sprout} />
          <View style={{ height: 1, backgroundColor: C.border, marginLeft: 16 }} />
          <ScheduleItem title="Evening patrol" detail="Every day · Household" time="7:00 PM" Icon={Waypoints} />
          <View style={{ paddingHorizontal: 14, paddingBottom: 12 }}>
            <DemoStamp label="SAMPLE SCHEDULE · NOT LIVE" />
          </View>
        </SurfaceCard>
      ) : (
        <SurfaceCard>
          <Text style={{ color: C.text, fontSize: 15, ...font(700) }}>No live schedule available</Text>
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
            Reminder and routine data is not connected yet. Turn on Preview to see the sample schedule from the design.
          </Text>
        </SurfaceCard>
      )}

      <View style={{ gap: 12 }}>
        <SectionHeading title="Schedule options" />
        <Pressable onPress={() => onNavigate('notifications')} accessibilityRole="button">
          <SurfaceCard style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>Reminder notifications</Text>
            <Text style={{ color: C.primary, fontSize: 12, ...font(700) }}>Preferences ›</Text>
          </SurfaceCard>
        </Pressable>
      </View>
    </ScrollView>
  )
}

function ScheduleItem({
  title,
  detail,
  time,
  Icon,
}: {
  title: string
  detail: string
  time: string
  Icon: typeof Sprout
}) {
  const { theme: C } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
      <View style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: '#F9EAB0', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={18} color={C.text} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>{title}</Text>
        <Text style={{ color: C.muted, fontSize: 11, ...font(500) }}>{detail}</Text>
      </View>
      <Text style={{ color: C.text, fontSize: 11, ...font(600) }}>{time}</Text>
    </View>
  )
}
