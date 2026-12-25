// Small synchronous key-value store (like localStorage), saved to AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage'

const mem = new Map<string, string>()
const PREFIX = 'kv:'

export async function hydrate() {
  const keys = (await AsyncStorage.getAllKeys()).filter(k => k.startsWith(PREFIX))
  await Promise.all(keys.map(async k => {
    const v = await AsyncStorage.getItem(k)
    if (v != null) mem.set(k.slice(PREFIX.length), v)
  }))
}

export function read<T>(key: string, fallback: T): T {
  try { return JSON.parse(mem.get(key)!) ?? fallback } catch { return fallback }
}

export function write(key: string, value: unknown) {
  const text = JSON.stringify(value)
  mem.set(key, text)
  AsyncStorage.setItem(PREFIX + key, text).catch(e => console.warn('Could not save locally', e))
}
