export type DesignScheme = 'light' | 'dark'
export type FontWeight = 400 | 600 | 700
export type PastelTone = 'mint' | 'butter' | 'lavender' | 'sky' | 'rose'

export interface DesignTokens {
  colors: {
    background: string
    surface: string
    text: string
    textSecondary: string
    border: string
    brand: string
    onBrand: string
    primaryAction: string
    dangerAction: string
    focus: string
    overlay: string
    neutralSurface: string
    selected: string
    success: string
    successSurface: string
    warning: string
    warningSurface: string
    info: string
    infoSurface: string
    danger: string
    dangerSurface: string
    mint: string
    butter: string
    lavender: string
    sky: string
    rose: string
  }
  typography: {
    fontFamily: {
      regular: string
      semibold: string
      bold: string
    }
    sizes: {
      overline: number
      caption: number
      label: number
      bodySmall: number
      body: number
      input: number
      title: number
      section: number
      status: number
      hero: number
      display: number
    }
    lineHeightMultiplier: number
    letterSpacing: {
      default: number
      large: number
      display: number
    }
  }
  spacing: {
    xxs: number
    xs: number
    sm: number
    md: number
    lg: number
    xl: number
    xxl: number
    labelGap: number
    chipGap: number
    rowGap: number
    badgeGap: number
    badgeHorizontal: number
    badgeVertical: number
    shortcutGap: number
    buttonGap: number
    buttonHorizontal: number
    fieldHorizontal: number
    rowVertical: number
    bannerPadding: number
    sheetHorizontal: number
    shortcutVertical: number
    emptyVertical: number
    sectionGap: number
    screenPadding: number
    sectionActionHitSlop: number
    sheetHeaderVertical: number
    sheetHandleTop: number
    sheetContentTop: number
    tabBarTop: number
    tabBarBottom: number
  }
  shape: {
    borderWidth: number
    focusOutlineWidth: number
    fieldRadius: number
    iconTileRadius: number
    buttonRadius: number
    shortcutRadius: number
    cardRadius: number
    heroRadius: number
    sheetRadius: number
    pillRadius: number
    iconButtonRadius: number
    sheetHandleRadius: number
    tabIconRadius: number
  }
  dimensions: {
    touchTarget: number
    iconButton: number
    sectionHeader: number
    buttonMinHeight: number
    fieldMinHeight: number
    rowMinHeight: number
    iconTile: number
    badgeIndicator: number
    sheetHandleWidth: number
    sheetHandleHeight: number
    tabIconWidth: number
    tabIconHeight: number
  }
  icons: {
    badge: number
    banner: number
    button: number
    row: number
    navigation: number
    tab: number
    shortcut: number
    empty: number
  }
  elevation: {
    card: number
    sheet: number
  }
  stateOpacity: {
    pressed: number
    disabled: number
  }
}

const typography = {
  fontFamily: {
    regular: 'Inter_400Regular',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  },
  sizes: {
    overline: 11,
    caption: 12,
    label: 13,
    bodySmall: 14,
    body: 15,
    input: 16,
    title: 18,
    section: 21,
    status: 22,
    hero: 23,
    display: 32,
  },
  lineHeightMultiplier: 1.36,
  letterSpacing: {
    default: -0.12,
    large: -0.45,
    display: -1.2,
  },
} as const

const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  labelGap: 5,
  chipGap: 6,
  rowGap: 10,
  badgeGap: 5,
  badgeHorizontal: 10,
  badgeVertical: 5,
  shortcutGap: 7,
  buttonGap: 8,
  buttonHorizontal: 14,
  fieldHorizontal: 13,
  rowVertical: 10,
  bannerPadding: 13,
  sheetHorizontal: 19,
  shortcutVertical: 14,
  emptyVertical: 27,
  sectionGap: 18,
  screenPadding: 19,
  sectionActionHitSlop: 8,
  sheetHeaderVertical: 10,
  sheetHandleTop: 9,
  sheetContentTop: 4,
  tabBarTop: 6,
  tabBarBottom: 7,
} as const

const shape = {
  borderWidth: 1,
  focusOutlineWidth: 3,
  fieldRadius: 12,
  iconTileRadius: 13,
  buttonRadius: 14,
  shortcutRadius: 17,
  cardRadius: 20,
  heroRadius: 25,
  sheetRadius: 25,
  pillRadius: 20,
  iconButtonRadius: 22,
  sheetHandleRadius: 3,
  tabIconRadius: 15,
} as const

const dimensions = {
  touchTarget: 44,
  iconButton: 44,
  sectionHeader: 44,
  buttonMinHeight: 47,
  fieldMinHeight: 48,
  rowMinHeight: 62,
  iconTile: 40,
  badgeIndicator: 7,
  sheetHandleWidth: 39,
  sheetHandleHeight: 4,
  tabIconWidth: 48,
  tabIconHeight: 27,
} as const

const icons = {
  badge: 13,
  banner: 17,
  button: 18,
  row: 20,
  navigation: 22,
  tab: 20,
  shortcut: 24,
  empty: 27,
} as const

const shared = {
  typography,
  spacing,
  shape,
  dimensions,
  icons,
  elevation: {
    card: 0,
    sheet: 0,
  },
  stateOpacity: {
    pressed: 0.7,
    disabled: 0.55,
  },
} as const

export const LIGHT_TOKENS = {
  ...shared,
  colors: {
    background: '#FAF9F5',
    surface: '#FFFFFF',
    text: '#222C3F',
    textSecondary: '#59657B',
    border: '#D9DDE5',
    brand: '#334EB7',
    onBrand: '#FFFFFF',
    primaryAction: '#334EB7',
    dangerAction: '#963D35',
    focus: '#334EB7',
    overlay: 'rgba(23,33,54,0.46)',
    neutralSurface: '#F8FAFF',
    selected: '#E5EAFE',
    success: '#357353',
    successSurface: '#DCEEE2',
    warning: '#744D12',
    warningSurface: '#FAE7A8',
    info: '#3854C6',
    infoSurface: '#DBE5FF',
    danger: '#923C33',
    dangerSurface: '#F1D2CC',
    mint: '#DCEEE2',
    butter: '#FAE7A8',
    lavender: '#E7E1F7',
    sky: '#DFE8FF',
    rose: '#F1D2CC',
  },
} satisfies DesignTokens

export const DARK_TOKENS = {
  ...shared,
  colors: {
    background: '#182132',
    surface: '#222D41',
    text: '#F3F4F8',
    textSecondary: '#AEB8CA',
    border: '#3C475B',
    brand: '#9EB1FF',
    onBrand: '#FFFFFF',
    primaryAction: '#344FB9',
    dangerAction: '#963D35',
    focus: '#9EB1FF',
    overlay: 'rgba(23,33,54,0.46)',
    neutralSurface: '#293446',
    selected: '#303D61',
    success: '#A9DCC4',
    successSurface: '#294B42',
    warning: '#F7D597',
    warningSurface: '#56492D',
    info: '#B4C4FF',
    infoSurface: '#303D61',
    danger: '#F7B6A8',
    dangerSurface: '#4B3838',
    mint: '#294B42',
    butter: '#56492D',
    lavender: '#464157',
    sky: '#384862',
    rose: '#4B3838',
  },
} satisfies DesignTokens

export const DESIGN_TOKENS: Record<DesignScheme, DesignTokens> = {
  light: LIGHT_TOKENS,
  dark: DARK_TOKENS,
}

export function letterSpacingForFontSize(fontSize: number, tokens: DesignTokens): number {
  if (fontSize >= 26) return tokens.typography.letterSpacing.display
  if (fontSize >= 18) return tokens.typography.letterSpacing.large
  return tokens.typography.letterSpacing.default
}
