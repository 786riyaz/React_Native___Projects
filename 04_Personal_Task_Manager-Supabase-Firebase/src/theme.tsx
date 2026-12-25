import { createContext, ReactNode, useContext, useState } from 'react'
import { read, write } from './kv'

const dark = { bg: '#0f171c', side: '#131e25', card: '#19262e', line: '#2b3b45', ink: '#eef4f6', mut: '#9aaeb8', brand: '#4fd1c5', on: '#06231f', now: '#f6b94a', bad: '#ff8a8a' }
const light: typeof dark = { bg: '#f2f5f6', side: '#ffffff', card: '#ffffff', line: '#dbe4e7', ink: '#14252d', mut: '#566b75', brand: '#0f766e', on: '#ffffff', now: '#96600a', bad: '#b4232a' }
export type Mode = 'dark' | 'light'
const Ctx = createContext({ mode: 'dark' as Mode, c: dark, toggle: () => {} })
export const useTheme = () => useContext(Ctx)
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(read<Mode>('theme', 'dark'))
  const toggle = () => { const next = mode === 'dark' ? 'light' : 'dark'; write('theme', next); setMode(next) }
  return <Ctx.Provider value={{ mode, c: mode === 'dark' ? dark : light, toggle }}>{children}</Ctx.Provider>
}
export const font = { 400: 'PlusJakartaSans_400Regular', 500: 'PlusJakartaSans_500Medium', 700: 'PlusJakartaSans_700Bold', 800: 'PlusJakartaSans_800ExtraBold' }
export const hue = (id: string) => `hsl(${[...id].reduce((n, c) => n + c.charCodeAt(0) * 7, 0) % 360}, 80%, 70%)`
