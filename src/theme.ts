export type Theme = typeof DARK

export const DARK = {
  bg: '#182132',
  surface: '#222D41',
  card: '#222D41',
  border: '#3C475B',
  primary: '#9EB1FF',
  cyan: '#B4C4FF',
  violet: '#C6B9F1',
  green: '#A9DCC4',
  yellow: '#F7D597',
  text: '#F3F4F8',
  muted: '#AEB8CA',
  danger: '#F7B6A8',
  mapUnknown: '#182132',
  mapFree: '#294B42',
  mapOccupied: '#3C475B',
  mapPose: '#9EB1FF',
}

export const LIGHT = {
  bg: '#FAF9F5',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  border: '#D9DDE5',
  primary: '#334EB7',
  cyan: '#3854C6',
  violet: '#7357B7',
  green: '#357353',
  yellow: '#744D12',
  text: '#222C3F',
  muted: '#59657B',
  danger: '#923C33',
  mapUnknown: '#F5F5EF',
  mapFree: '#E1E9DF',
  mapOccupied: '#455268',
  mapPose: '#334EB7',
}

// Font helpers — map weight to loaded Inter variant
export const font = (weight: 400 | 500 | 600 | 700 | 800 | 900) => {
  const map: Record<number, string> = {
    400: 'Inter_400Regular',
    500: 'Inter_500Medium',
    600: 'Inter_600SemiBold',
    700: 'Inter_700Bold',
    800: 'Inter_800ExtraBold',
    900: 'Inter_900Black',
  }
  return { fontFamily: map[weight] }
}
