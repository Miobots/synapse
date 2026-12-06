import { useCallback, useEffect, useState } from 'react'
import { BackHandler, Image, Pressable, StatusBar, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeft, Bell, Compass, Home, SlidersHorizontal, Users } from 'lucide-react-native'
import { DesignSystemProvider, useDesignTokens } from '../design-system'
import { AppText, BottomSheet } from '../components/ui'
import { useTheme } from '../context/ThemeContext'
import { HomeScreen } from '../screens/HomeScreen'
import { CameraScreen } from '../screens/CameraScreen'
import { MapScreen } from '../screens/MapScreen'
import { DevicesScreen } from '../screens/DevicesScreen'
import { RemindersScreen } from '../screens/RemindersScreen'
import { RobotHubScreen } from '../screens/RobotHubScreen'
import { ActivityHubScreen } from '../screens/ActivityHubScreen'
import { HouseholdHubScreen } from '../screens/HouseholdHubScreen'
import { PrototypeDestinationScreen } from '../screens/PrototypeDestinationScreen'
import { ApprovalCard } from '../components/ApprovalCard'
import { usePushRegistration } from '../push/usePushRegistration'
import { useBrainLink } from '../capabilities/hooks'
import { unackedCount } from '../alerts/feed'
import { popRoute, pushRoute, rootTabForRoute, selectRootTab } from './routes'
import type { AppRoute, ExistingScreen, RootTab } from './routes'
import { PrototypeButton } from '../components/prototype/Primitives'

const NAV: { route: RootTab; Icon: typeof Home; label: string }[] = [
  { route: 'home', Icon: Home, label: 'Home' },
  { route: 'robot', Icon: Compass, label: 'Robot' },
  { route: 'activity', Icon: Bell, label: 'Activity' },
  { route: 'household', Icon: Users, label: 'Household' },
]

export function AppShell() {
  const { isDark } = useTheme()
  const live = useBrainLink({ url: process.env.EXPO_PUBLIC_BRAIN_URL })
  const pushStatus = usePushRegistration(live)

  return (
    <DesignSystemProvider scheme={isDark ? 'dark' : 'light'}>
      <ShellNavigation live={live} pushStatus={pushStatus} isDark={isDark} />
    </DesignSystemProvider>
  )
}

function ShellNavigation({
  live,
  pushStatus,
  isDark,
}: {
  live: ReturnType<typeof useBrainLink>
  pushStatus: string
  isDark: boolean
}) {
  const tokens = useDesignTokens()
  const insets = useSafeAreaInsets()
  const [routes, setRoutes] = useState<AppRoute[]>(['home'])
  const [previewOpen, setPreviewOpen] = useState(false)
  const route = routes[routes.length - 1] ?? 'home'
  const activeTab = rootTabForRoute(route)
  const canGoBack = routes.length > 1
  const criticalAlerts = unackedCount(live.alerts, 'critical')

  const navigate = useCallback((screen: ExistingScreen) => {
    setRoutes((current) => pushRoute(current, screen))
  }, [])

  const openRobot = useCallback(() => {
    setRoutes((current) => selectRootTab(current, 'robot'))
  }, [])

  const openActivity = useCallback(() => {
    setRoutes((current) => selectRootTab(current, 'activity'))
  }, [])

  const goBack = useCallback(() => {
    setRoutes((current) => popRoute(current))
  }, [])

  const handleHardwareBack = useCallback(() => {
    if (!canGoBack) return false
    goBack()
    return true
  }, [canGoBack, goBack])

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', handleHardwareBack)
    return () => subscription.remove()
  }, [handleHardwareBack])

  return (
    <View style={{ flex: 1, backgroundColor: tokens.colors.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={{ height: insets.top, backgroundColor: tokens.colors.background }} />

      <View
        style={{
          minHeight: 58,
          flexDirection: 'row',
          alignItems: 'center',
          gap: tokens.spacing.sm,
          paddingHorizontal: tokens.spacing.lg,
          backgroundColor: tokens.colors.surface,
          borderBottomWidth: tokens.shape.borderWidth,
          borderBottomColor: tokens.colors.border,
        }}
      >
        {canGoBack && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={goBack}
            style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5, marginRight: 4 }}
          >
            <ArrowLeft size={18} color={tokens.colors.text} />
            <Text style={{ color: tokens.colors.text, fontFamily: tokens.typography.fontFamily.semibold, fontSize: tokens.typography.sizes.label }}>
              Back
            </Text>
          </Pressable>
        )}
        <Image
          source={require('../../assets/design-reference/synapse-logo.png')}
          resizeMode="contain"
          accessibilityLabel="Synapse"
          style={{ width: 112, height: 31, flexShrink: 0 }}
        />
        <View style={{ flex: 1 }} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Preview states"
          onPress={() => setPreviewOpen(true)}
          style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 7 }}
        >
          <SlidersHorizontal size={16} color={tokens.colors.textSecondary} />
          <Text style={{ color: tokens.colors.textSecondary, fontFamily: tokens.typography.fontFamily.semibold, fontSize: tokens.typography.sizes.caption }}>
            Preview
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={criticalAlerts > 0 ? `Open activity, ${criticalAlerts} critical alerts` : 'Open activity'}
          onPress={openActivity}
          style={{
            width: 42,
            height: 42,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: tokens.shape.iconButtonRadius,
            borderWidth: tokens.shape.borderWidth,
            borderColor: tokens.colors.border,
            backgroundColor: tokens.colors.surface,
          }}
        >
          <Bell size={19} color={tokens.colors.text} />
          {criticalAlerts > 0 && (
            <View
              style={{
                position: 'absolute',
                top: -4,
                right: -4,
                minWidth: 18,
                height: 18,
                paddingHorizontal: 4,
                borderRadius: 9,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: tokens.colors.danger,
              }}
            >
              <Text style={{ color: tokens.colors.onBrand, fontSize: 11, fontFamily: tokens.typography.fontFamily.bold }}>
                {criticalAlerts}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      <View style={{ flex: 1, position: 'relative' }}>
        {route === 'home' && <HomeScreen live={live} onNavigate={navigate} onOpenRobot={openRobot} />}
        {route === 'robot' && <RobotHubScreen live={live} onNavigate={navigate} />}
        {route === 'activity' && <ActivityHubScreen live={live} onNavigate={navigate} />}
        {route === 'household' && <HouseholdHubScreen onNavigate={navigate} />}
        {route === 'map' && <MapScreen live={live} />}
        {route === 'camera' && <CameraScreen live={live} />}
        {(route === 'devices' || route === 'audit') && (
          <DevicesScreen
            live={live}
            pushStatus={pushStatus}
            focusAudit={route === 'audit'}
            onNavigate={navigate}
          />
        )}
        {(route === 'schedule' || route === 'tasks') && <RemindersScreen live={live} />}
        {route !== 'home' &&
          route !== 'robot' &&
          route !== 'activity' &&
          route !== 'household' &&
          route !== 'map' &&
          route !== 'camera' &&
          route !== 'devices' &&
          route !== 'audit' &&
          route !== 'schedule' &&
          route !== 'tasks' && (
            <PrototypeDestinationScreen
              route={route}
              live={live}
              pushStatus={pushStatus}
              onNavigate={navigate}
            />
          )}
        <ApprovalCard live={live} />
      </View>

      <View
        style={{
          backgroundColor: tokens.colors.surface,
          borderTopWidth: tokens.shape.borderWidth,
          borderTopColor: tokens.colors.border,
          flexDirection: 'row',
          paddingTop: tokens.spacing.tabBarTop,
          paddingBottom: insets.bottom + tokens.spacing.tabBarBottom,
        }}
      >
        {NAV.map(({ route: tab, Icon, label }) => {
          const selected = activeTab === tab
          return (
            <Pressable
              key={tab}
              accessibilityRole="tab"
              accessibilityLabel={`${label} tab`}
              accessibilityState={{ selected }}
              onPress={() => setRoutes((current) => selectRootTab(current, tab))}
              style={({ pressed }) => [
                {
                  flex: 1,
                  alignItems: 'center',
                  gap: tokens.spacing.xxs,
                  minHeight: tokens.dimensions.rowMinHeight - tokens.spacing.xs,
                  opacity: pressed ? tokens.stateOpacity.pressed : 1,
                },
              ]}
            >
              <View
                style={{
                  width: tokens.dimensions.tabIconWidth,
                  height: tokens.dimensions.tabIconHeight,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: tokens.shape.tabIconRadius,
                  backgroundColor: selected ? tokens.colors.selected : 'transparent',
                }}
              >
                <Icon
                  size={tokens.icons.tab}
                  color={selected ? tokens.colors.brand : tokens.colors.textSecondary}
                />
              </View>
              <AppText
                variant="overline"
                weight={selected ? 700 : 400}
                color={selected ? tokens.colors.brand : tokens.colors.textSecondary}
              >
                {label}
              </AppText>
            </Pressable>
          )
        })}
      </View>

      <BottomSheet
        visible={previewOpen}
        title="Preview states"
        onClose={() => setPreviewOpen(false)}
      >
        <AppText variant="bodySmall" tone="secondary">
          This interface uses illustrative prototype content. Laptop pairing still requires a real six-digit code and approval from the connected Brain.
        </AppText>
        <PrototypeButton variant="soft" onPress={() => setPreviewOpen(false)}>
          Done
        </PrototypeButton>
      </BottomSheet>
    </View>
  )
}
