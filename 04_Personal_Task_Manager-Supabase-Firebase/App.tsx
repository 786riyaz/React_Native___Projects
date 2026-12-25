import { PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold, useFonts } from '@expo-google-fonts/plus-jakarta-sans'
import type { Session } from '@supabase/supabase-js'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import * as Linking from 'expo-linking'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import { hydrate } from './src/kv'
import { configured, sb } from './src/lib'
import { clearReminders } from './src/reminders'
import { Login, NewPassword } from './src/screens/Login'
import Main from './src/screens/Main'
import { ThemeProvider, useTheme } from './src/theme'
import { Dialogs, Txt } from './src/ui'

const qc = new QueryClient()

function Root() {
  const { c, mode } = useTheme()
  const [session, setSession] = useState<Session | null>()
  const [recover, setRecover] = useState(false)
  const [linkError, setLinkError] = useState('')

  // email links (password reset, sign-up confirmation) that opened the app
  useEffect(() => {
    const open = async (url: string | null) => {
      if (!url) return
      const params = new URLSearchParams(url.split('#')[1] ?? url.split('?')[1] ?? '')
      const failed = params.get('error_description')
      if (failed) return setLinkError(failed)
      const access_token = params.get('access_token'), refresh_token = params.get('refresh_token')
      if (!access_token || !refresh_token) return
      if (params.get('type') === 'recovery') setRecover(true)
      const { error } = await sb.auth.setSession({ access_token, refresh_token })
      if (error) { setRecover(false); setLinkError(error.message) }
      else setLinkError('')
    }
    Linking.getInitialURL().then(open)
    const sub = Linking.addEventListener('url', e => { open(e.url) })
    return () => sub.remove()
  }, [])

  useEffect(() => {
    sb.auth.getSession().then(r => setSession(r.data.session))
    const { data } = sb.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_OUT') { qc.clear(); clearReminders() }
      if (event === 'PASSWORD_RECOVERY') setRecover(true)
      setSession(s)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  let screen
  if (!configured) screen = <Txt style={{ padding: 24 }}>Copy .env.example to .env, add your Supabase URL and key, then restart with: npx expo start -c</Txt>
  else if (session === undefined) screen = null
  else if (session && recover) screen = <NewPassword done={() => setRecover(false)} />
  else if (session) screen = <Main key={session.user.id} uid={session.user.id} />
  else screen = <Login linkError={linkError} />

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>{screen}</SafeAreaView>
      <Dialogs />
    </View>
  )
}

export default function App() {
  const [fonts, fontError] = useFonts({ PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold })
  const [ready, setReady] = useState(false)
  useEffect(() => { hydrate().finally(() => setReady(true)) }, [])
  if (!ready || (!fonts && !fontError)) return null
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={qc}>
        <ThemeProvider><Root /></ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}
