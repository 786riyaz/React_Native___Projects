import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "../config/sync";

export default function AuthScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (mode) => {
    if (!email.trim() || password.length < 6) return setMessage("Enter email and a password of 6+ characters.");
    setBusy(true);
    setMessage("");
    const { data, error } = await supabase.auth[mode]({ email: email.trim(), password });
    if (error) setMessage(error.message);
    else if (!data.session) setMessage("Check your email to confirm, then sign in.");
    setBusy(false);
  };

  const input = { borderWidth: 1, borderColor: "#7c3aed", borderRadius: 10, padding: 12, color: "#fff" };
  const button = (label, mode) => (
    <TouchableOpacity disabled={busy} onPress={() => submit(mode)}
      style={{ backgroundColor: "#7c3aed", borderRadius: 10, padding: 14, alignItems: "center", opacity: busy ? 0.6 : 1 }}>
      <Text style={{ color: "#fff", fontWeight: "700" }}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 12, backgroundColor: "#1c022d" }}>
      <Text style={{ color: "#c4b5fd", fontSize: 24, fontWeight: "800" }}>Activity Tracker</Text>
      <TextInput style={input} placeholder="Email" placeholderTextColor="#a78bfa" value={email}
        onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={input} placeholder="Password" placeholderTextColor="#a78bfa" value={password}
        onChangeText={setPassword} secureTextEntry />
      {button("Sign in", "signInWithPassword")}
      {button("Create account", "signUp")}
      {!!message && <Text style={{ color: "#fca5a5" }}>{message}</Text>}
    </View>
  );
}
