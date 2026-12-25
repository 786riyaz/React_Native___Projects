import * as Linking from 'expo-linking'
import { useEffect, useState } from 'react'
import { KeyboardAvoidingView, Pressable, ScrollView, View, TextInputProps } from 'react-native'
import { sb } from '../lib'
import { Logo } from '../Logo'
import { useTheme } from '../theme'
import { Btn, Icon, Input, Txt } from '../ui'

const authLink = () => Linking.createURL('auth')

function PasswordInput(props: TextInputProps) {
  const { c } = useTheme()
  const [show, setShow] = useState(false)
  return (
    <View>
      <Input {...props} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false} style={{ paddingRight: 52 }} />
      <Pressable accessibilityRole="button" accessibilityLabel={show ? 'Hide password' : 'Show password'} onPress={() => setShow(!show)}
        style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 50, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={show ? 'eyeOff' : 'eye'} color={c.mut} />
      </Pressable>
    </View>
  )
}

function Card({ children }: { children: React.ReactNode }) {
  const { c } = useTheme()
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 20 }}>
        <View style={{ backgroundColor: c.side, borderColor: c.line, borderWidth: 1, borderRadius: 22, padding: 22, gap: 12, width: '100%', maxWidth: 420, alignSelf: 'center' }}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

export function Login({ linkError }: { linkError: string }) {
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [msg, setMsg] = useState('')
  // add this address in Supabase > Authentication > URL Configuration > Redirect URLs
  useEffect(() => { console.log('Supabase redirect URL for this device:', authLink()) }, [])
  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim())
  const go = async (signup: boolean) => {
    if (!validEmail) return setMsg('Enter a valid email address.')
    if (password.length < 6) return setMsg('Password must be at least 6 characters.')
    const creds = { email: email.trim(), password }
    const { data, error } = signup ? await sb.auth.signUp({ ...creds, options: { emailRedirectTo: authLink() } }) : await sb.auth.signInWithPassword(creds)
    setMsg(error ? error.message : signup && !data.session ? 'Check your email to confirm your account.' : '')
  }
  const forgot = async () => {
    if (!validEmail) return setMsg('Enter your email above first.')
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: authLink() })
    setMsg(error ? error.message : 'If an account exists for this email, a reset link is on its way.')
  }
  return (
    <Card>
      {!!linkError && <Txt accessibilityRole="alert">{linkError}. Use “Forgot password?” to get a new link.</Txt>}
      <Logo size={76} />
      <Txt w={800} size={28}>Personal Task Manager</Txt>
      <Txt mut>Plan your day, one task at a time.</Txt>
      <Input placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
      <PasswordInput placeholder="Password" value={password} onChangeText={setPassword} autoComplete="password" onSubmitEditing={() => go(false)} />
      <Btn kind="primary" title="Log in" onPress={() => go(false)} />
      <Btn title="Sign up" onPress={() => go(true)} />
      <Pressable onPress={forgot} style={{ minHeight: 44, justifyContent: 'center', alignItems: 'center' }}><Txt mut style={{ textDecorationLine: 'underline' }}>Forgot password?</Txt></Pressable>
      {!!msg && <Txt accessibilityRole="alert">{msg}</Txt>}
    </Card>
  )
}

export function NewPassword({ done }: { done: () => void }) {
  const [password, setPassword] = useState(''), [msg, setMsg] = useState('')
  const save = async () => {
    if (password.length < 6) return setMsg('Password must be at least 6 characters.')
    const { error } = await sb.auth.updateUser({ password })
    if (error) setMsg(error.message); else done()
  }
  return (
    <Card>
      <Logo size={60} />
      <Txt w={800} size={24}>Set a new password</Txt>
      <PasswordInput placeholder="New password" value={password} onChangeText={setPassword} autoComplete="new-password" onSubmitEditing={save} />
      <Btn kind="primary" title="Save password" onPress={save} />
      {!!msg && <Txt accessibilityRole="alert">{msg}</Txt>}
    </Card>
  )
}
