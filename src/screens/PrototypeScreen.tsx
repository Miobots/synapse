import { Pressable, ScrollView, Text, View } from 'react-native'
import { ArrowRight, CircleAlert, Settings2 } from 'lucide-react-native'
import { DemoStamp, SectionHeading, SurfaceCard } from '../components/DesignPrimitives'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'
import type { Screen } from '../types'

interface PrototypePage {
  title: string
  description: string
  rows: { title: string; detail: string }[]
  links: { title: string; screen: Screen }[]
}

const PAGES: Partial<Record<Screen, PrototypePage>> = {
  memory: {
    title: 'Memory',
    description: 'Recent household sightings.',
    rows: [
      { title: 'Reading glasses', detail: 'Last seen in the living room · 8:42 AM' },
      { title: 'Blue book', detail: 'Last seen in the study · yesterday' },
    ],
    links: [{ title: 'Household', screen: 'household' }, { title: 'Activity', screen: 'activity' }],
  },
  members: {
    title: 'Household members',
    description: 'People who share this home.',
    rows: [
      { title: 'Amina', detail: 'Household admin · enrolled' },
      { title: 'Zain', detail: 'Household member · enrolled' },
    ],
    links: [{ title: 'Household devices', screen: 'household' }],
  },
  'smart-home': {
    title: 'Smart home',
    description: 'Connected home devices.',
    rows: [
      { title: 'Reading lamp', detail: 'Switch · Off' },
      { title: 'Ceiling fan', detail: 'Level · 2' },
    ],
    links: [{ title: 'Household', screen: 'household' }],
  },
  settings: {
    title: 'Settings',
    description: 'Preferences for this design preview.',
    rows: [
      { title: 'Theme', detail: 'Daylight' },
      { title: 'Language', detail: 'English' },
      { title: 'Quiet hours', detail: '10:00 PM – 7:00 AM' },
    ],
    links: [{ title: 'Notifications', screen: 'notifications' }],
  },
  notifications: {
    title: 'Notifications',
    description: 'Choose which updates you want to see.',
    rows: [
      { title: 'Safety alerts', detail: 'On · sample preference' },
      { title: 'Reminders', detail: 'On · sample preference' },
      { title: 'Device approvals', detail: 'On · sample preference' },
      { title: 'Quiet hours', detail: '10:00 PM – 7:00 AM' },
    ],
    links: [{ title: 'Activity', screen: 'activity' }],
  },
  setup: {
    title: 'Set up Synapse',
    description: 'Connect Synapse to your home and Mio.',
    rows: [
      { title: '1. Connect to home Wi-Fi', detail: 'Join Mio’s temporary network.' },
      { title: '2. Pair with the Brain', detail: 'Confirm the Brain shown on your network.' },
      { title: '3. Ready', detail: 'Return here when setup is complete.' },
    ],
    links: [{ title: 'Household', screen: 'household' }],
  },
}

export function PrototypeScreen({
  screen,
  previewMode,
  onNavigate,
}: {
  screen: Screen
  previewMode: boolean
  onNavigate: (screen: Screen) => void
}) {
  const { theme: C } = useTheme()
  const page = PAGES[screen]
  if (!page) return null

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 28 }}>
      <View style={{ gap: 5 }}>
        <Text style={{ color: C.text, fontSize: 26, ...font(700) }}>{page.title}</Text>
        <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19, ...font(500) }}>{page.description}</Text>
      </View>

      <SurfaceCard style={{ backgroundColor: '#FFFDF7' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Settings2 size={16} color={C.primary} />
          <Text style={{ color: C.text, fontSize: 13, ...font(700) }}>
            {previewMode ? 'Design preview content' : 'Preview-only screen'}
          </Text>
        </View>
        <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, ...font(500) }}>
          This screen is not connected to live household data or controls. Sample values below are illustrative only.
        </Text>
        <DemoStamp label="SAMPLE CONTENT · NOT LIVE" />
      </SurfaceCard>

      <SurfaceCard style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
        {page.rows.map((row, index) => (
          <View key={row.title}>
            {index > 0 && <View style={{ height: 1, backgroundColor: C.border, marginLeft: 16 }} />}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
              <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: index % 2 === 0 ? '#E6EBFF' : '#E5F0E7', alignItems: 'center', justifyContent: 'center' }}>
                <CircleAlert size={17} color={C.primary} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>{row.title}</Text>
                <Text style={{ color: C.muted, fontSize: 11, lineHeight: 16, ...font(500) }}>{row.detail}</Text>
              </View>
            </View>
          </View>
        ))}
      </SurfaceCard>

      <View style={{ gap: 10 }}>
        <SectionHeading title="Explore" />
        {page.links.map((link) => (
          <Pressable key={link.screen} onPress={() => onNavigate(link.screen)} accessibilityRole="button">
            <SurfaceCard style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ color: C.text, fontSize: 13, ...font(600) }}>{link.title}</Text>
              <ArrowRight size={17} color={C.primary} />
            </SurfaceCard>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  )
}
