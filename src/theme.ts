export type Theme = typeof DARK

export const DARK = {
  bg: '#080C18',
  surface: '#0F1628',
  card: '#141C30',
  border: '#1E2A44',
  primary: '#FF6B47',
  cyan: '#00D4FF',
  violet: '#A78BFA',
  green: '#34D399',
  yellow: '#FCD34D',
  text: '#F0F4FF',
  muted: '#6B7A99',
  danger: '#FF3B5C',
  mapUnknown: '#0A101E',
  mapFree: '#12384A',
  mapOccupied: '#8FA3C8',
  mapPose: '#FF6B47',
}

export const LIGHT = {
  bg: '#FAF9F5',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  border: '#E4E5E8',
  primary: '#3854BF',
  cyan: '#3A86A8',
  violet: '#7563A8',
  green: '#4C8061',
  yellow: '#B47A19',
  text: '#263141',
  muted: '#687488',
  danger: '#C34F57',
  mapUnknown: '#F2F1EB',
  mapFree: '#E8EEE8',
  mapOccupied: '#49606A',
  mapPose: '#3854BF',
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
