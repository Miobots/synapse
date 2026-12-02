import { createContext, useContext, type ReactNode } from 'react'
import { DESIGN_TOKENS, type DesignScheme, type DesignTokens, LIGHT_TOKENS } from './tokens'

const DesignSystemContext = createContext<DesignTokens>(LIGHT_TOKENS)

interface DesignSystemProviderProps {
  children: ReactNode
  scheme?: DesignScheme
}

export function DesignSystemProvider({
  children,
  scheme = 'light',
}: DesignSystemProviderProps) {
  return (
    <DesignSystemContext.Provider value={DESIGN_TOKENS[scheme]}>
      {children}
    </DesignSystemContext.Provider>
  )
}

export function useDesignTokens(): DesignTokens {
  return useContext(DesignSystemContext)
}
