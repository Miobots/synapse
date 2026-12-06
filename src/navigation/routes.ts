export type RootTab = 'home' | 'robot' | 'activity' | 'household'

export type ExistingScreen =
  | 'map'
  | 'camera'
  | 'controls'
  | 'call'
  | 'tasks'
  | 'devices'
  | 'health'
  | 'schedule'
  | 'approvals'
  | 'memory'
  | 'audit'
  | 'members'
  | 'smart-home'
  | 'settings'
  | 'privacy'
  | 'notifications'
  | 'setup'

export type AppRoute = RootTab | ExistingScreen

const ROOT_TAB_FOR_ROUTE: Record<AppRoute, RootTab> = {
  home: 'home',
  robot: 'robot',
  activity: 'activity',
  household: 'household',
  map: 'robot',
  controls: 'robot',
  camera: 'robot',
  call: 'robot',
  tasks: 'activity',
  approvals: 'activity',
  memory: 'activity',
  audit: 'activity',
  devices: 'household',
  health: 'robot',
  schedule: 'home',
  members: 'household',
  'smart-home': 'household',
  settings: 'household',
  privacy: 'household',
  notifications: 'household',
  setup: 'household',
}

const HEADER_TITLE: Record<AppRoute, string> = {
  home: 'Synapse',
  robot: 'Robot',
  activity: 'Activity',
  household: 'Household',
  map: 'Map',
  camera: 'Live Camera',
  controls: 'Drive Brian',
  call: 'Call',
  tasks: 'Reminders',
  health: 'Health',
  schedule: 'Reminders',
  approvals: 'Approvals',
  memory: 'Memory',
  audit: 'Activity log',
  members: 'Members',
  devices: 'Devices',
  'smart-home': 'Smart home',
  settings: 'Settings',
  privacy: 'Privacy',
  notifications: 'Notifications',
  setup: 'Setup',
}

export function rootTabForRoute(route: AppRoute): RootTab {
  return ROOT_TAB_FOR_ROUTE[route]
}

export function headerTitleForRoute(route: AppRoute): string {
  return HEADER_TITLE[route]
}

export function selectRootTab(_routes: readonly AppRoute[], tab: RootTab): AppRoute[] {
  return [tab]
}

export function pushRoute(routes: readonly AppRoute[], route: AppRoute): AppRoute[] {
  if (routes[routes.length - 1] === route) return [...routes]
  return [...routes, route]
}

export function popRoute(routes: readonly AppRoute[]): AppRoute[] {
  return routes.length > 1 ? routes.slice(0, -1) : [...routes]
}
