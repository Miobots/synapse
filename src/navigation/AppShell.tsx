import { useState } from 'react'
import { Image, Pressable, StatusBar, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  Bell,
  ChevronLeft,
  Compass,
  Home,
  SlidersHorizontal,
  Users,
} from 'lucide-react-native'
import { useTheme } from '../context/ThemeContext'
import { font } from '../theme'
import { ApprovalCard } from '../components/ApprovalCard'
import { HomeScreen } from '../screens/HomeScreen'
import { MapScreen } from '../screens/MapScreen'
import { CameraScreen } from '../screens/CameraScreen'
import { ControlsScreen } from '../screens/ControlsScreen'
import { CallScreen } from '../screens/CallScreen'
import { TasksScreen } from '../screens/TasksScreen'
import { DevicesScreen } from '../screens/DevicesScreen'
import { ActivityScreen } from '../screens/ActivityScreen'
import { AuditScreen } from '../screens/AuditScreen'
import { PrototypeScreen } from '../screens/PrototypeScreen'
import { RobotScreen } from '../screens/RobotScreen'
import { HealthScreen } from '../screens/HealthScreen'
import { usePushRegistration } from '../push/usePushRegistration'
import { useBrainLink } from '../capabilities/hooks'
import type { Screen } from '../types'

const TABS: { screen: Screen; Icon: typeof Home; label: string }[] = [
  { screen: 'home', Icon: Home, label: 'Home' },
  { screen: 'robot', Icon: Compass, label: 'Robot' },
  { screen: 'activity', Icon: Bell, label: 'Activity' },
  { screen: 'household', Icon: Users, label: 'Household' },
]

function primaryTab(screen: Screen): Screen {
  if (screen === 'home') return 'home'
  if (['activity', 'approvals', 'audit', 'tasks', 'schedule', 'memory'].includes(screen)) return 'activity'
  if (['household', 'devices', 'members', 'smart-home', 'settings', 'notifications', 'setup'].includes(screen)) {
    return 'household'
  }
  return 'robot'
}

export function AppShell() {
  const { theme: C, isDark } = useTheme()
  const insets = useSafeAreaInsets()
  const [screen, setScreen] = useState<Screen>('home')
  const [previewMode, setPreviewMode] = useState(false)
  const live = useBrainLink({ url: process.env.EXPO_PUBLIC_BRAIN_URL })
  const pushStatus = usePushRegistration(live)
  const navigate = (next: Screen) => setScreen(next)

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={{ height: insets.top, backgroundColor: C.bg }} />

      <View
        style={{
          minHeight: 58,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingHorizontal: 20,
          backgroundColor: C.bg,
          borderBottomWidth: 1,
          borderBottomColor: C.border,
        }}
      >
        {screen === 'home' ? (
          <Image
            source={require('../../assets/synapse-logo.png')}
            resizeMode="contain"
            accessibilityLabel="Synapse"
            style={{ width: 112, height: 31 }}
          />
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to Home"
            onPress={() => setScreen('home')}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 3, minHeight: 44 }}
          >
            <ChevronLeft size={19} color={C.text} />
            <Text style={{ color: C.text, fontSize: 14, ...font(600) }}>Back</Text>
          </Pressable>
        )}

        <View style={{ flex: 1 }} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={previewMode ? 'Turn off design preview' : 'Turn on design preview'}
          onPress={() => setPreviewMode((value) => !value)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 8 }}
        >
          <SlidersHorizontal size={15} color={previewMode ? C.primary : C.muted} />
          <Text style={{ color: previewMode ? C.primary : C.muted, fontSize: 12, ...font(600) }}>
            Preview
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={() => setScreen('notifications')}
          hitSlop={8}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: C.surface,
            borderWidth: 1,
            borderColor: C.border,
          }}
        >
          <Bell size={18} color={C.text} />
        </Pressable>
      </View>

      {previewMode && (
        <View style={{ backgroundColor: '#FFF1C2', paddingVertical: 6, alignItems: 'center' }}>
          <Text style={{ color: '#785500', fontSize: 11, ...font(700) }}>
            DESIGN PREVIEW · sample content is not live
          </Text>
        </View>
      )}

      <View style={{ flex: 1 }}>
        {(screen === 'home') && (
          <HomeScreen live={live} previewMode={previewMode} onNavigate={navigate} />
        )}
        {screen === 'robot' && (
          <RobotScreen live={live} previewMode={previewMode} onNavigate={navigate} />
        )}
        {screen === 'map' && (
          <MapScreen live={live} previewMode={previewMode} />
        )}
        {(screen === 'activity' || screen === 'approvals') && (
          <ActivityScreen live={live} previewMode={previewMode} onNavigate={navigate} />
        )}
        {(screen === 'household' || screen === 'devices') && (
          <DevicesScreen live={live} pushStatus={pushStatus} onNavigate={navigate} previewMode={previewMode} />
        )}
        {screen === 'camera' && <CameraScreen previewMode={previewMode} />}
        {(screen === 'controls' || screen === 'drive') && <ControlsScreen previewMode={previewMode} />}
        {screen === 'call' && <CallScreen previewMode={previewMode} />}
        {screen === 'health' && <HealthScreen live={live} previewMode={previewMode} />}
        {(screen === 'tasks' || screen === 'schedule') && (
          <TasksScreen previewMode={previewMode} onNavigate={navigate} />
        )}
        {screen === 'audit' && <AuditScreen live={live} previewMode={previewMode} />}
        {['memory', 'members', 'smart-home', 'settings', 'notifications', 'setup'].includes(screen) && (
          <PrototypeScreen screen={screen} previewMode={previewMode} onNavigate={navigate} />
        )}
        {screen !== 'activity' && screen !== 'approvals' && live.approvals.length > 0 && (
          <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 8 }}>
            <View style={{ marginHorizontal: 12 }}>
              <ApprovalCard live={live} />
            </View>
          </View>
        )}
      </View>

      <View
        style={{
          backgroundColor: C.surface,
          borderTopWidth: 1,
          borderTopColor: C.border,
          flexDirection: 'row',
          paddingTop: 7,
          paddingBottom: insets.bottom + 7,
        }}
      >
        {TABS.map(({ screen: tab, Icon, label }) => {
          const active = primaryTab(screen) === tab
          return (
            <Pressable
              key={tab}
              onPress={() => setScreen(tab)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={{ flex: 1, alignItems: 'center', gap: 3, minHeight: 46 }}
            >
              <View
                style={{
                  minWidth: 42,
                  height: 25,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 14,
                  backgroundColor: active ? '#E6EBFF' : 'transparent',
                }}
              >
                <Icon size={18} color={active ? C.primary : C.muted} />
              </View>
              <Text style={{ fontSize: 10, color: active ? C.primary : C.muted, ...font(active ? 700 : 500) }}>
                {label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
