import { useState } from 'react';
import { Image, ScrollView, View } from 'react-native';
import { getSupabase } from '../lib/supabase';
import { T, Input, Btn, useTheme } from '../ui';

// The reset link opens the web app's reset page, so no extra Supabase setup is needed
const RESET_URL = 'https://habit-tracker-riyaz.vercel.app/reset-password';

export default function Auth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  async function run(mode) {
    const auth = getSupabase().auth;
    if (!email.trim() || (mode !== 'reset' && !password)) return setMessage(mode === 'reset' ? 'Enter your email.' : 'Enter your email and password.');
    setBusy(true);
    setMessage('');
    const creds = { email: email.trim(), password };
    const { data, error } =
      mode === 'reset' ? await auth.resetPasswordForEmail(creds.email, { redirectTo: RESET_URL })
      : mode === 'signup' ? await auth.signUp(creds)
      : await auth.signInWithPassword(creds);
    setBusy(false);
    if (error) setMessage(error.message);
    else if (mode === 'reset') setMessage('If an account exists for this email, a reset link is on its way. Set the new password in the page it opens, then sign in here.');
    else if (mode === 'signup' && !data.session) setMessage('Check your email to confirm your account.');
  }

  const c = useTheme();
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }} keyboardShouldPersistTaps="handled">
      <View style={{ alignItems: 'center', marginBottom: 28, gap: 6 }}>
        <Image source={require('../../assets/logo.png')} style={{ width: 96, height: 96 }} />
        <T b style={{ fontSize: 28 }}>Personal Habit Tracker</T>
        <T muted>{forgot ? 'Reset your password' : 'Build better days, one tick at a time'}</T>
      </View>
      <Input icon="mail-outline" placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" />
      {!forgot && <Input icon="lock-closed-outline" placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />}
      <Btn title={busy ? 'Please wait...' : forgot ? 'Send reset link' : 'Sign in'} disabled={busy} onPress={() => run(forgot ? 'reset' : 'signin')} />
      {!forgot && <Btn ghost title="Create account" disabled={busy} onPress={() => run('signup')} style={{ marginTop: 10 }} />}
      <T style={{ color: c.accent, textAlign: 'center', padding: 16 }} onPress={() => { setForgot(!forgot); setMessage(''); }}>{forgot ? 'Back to sign in' : 'Forgot password?'}</T>
      {!!message && <T muted style={{ textAlign: 'center' }}>{message}</T>}
    </ScrollView>
  );
}
