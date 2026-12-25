import * as DocumentPicker from 'expo-document-picker'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { Alert } from 'react-native'
import { Store } from './data'
import { Data, formatDate, iso } from './lib'

export async function exportBackup(store: Store) {
  try {
    const file = new File(Paths.cache, `personal-task-manager-backup-${formatDate(iso())}.json`)
    file.create({ overwrite: true })
    file.write(JSON.stringify(store.data, null, 2))
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Export backup', UTI: 'public.json' })
  } catch (e) { Alert.alert('Export failed', (e as Error).message) }
}

// adds what is missing and brings back trashed items; never overwrites live ones
export async function importBackup(store: Store, uid: string) {
  try {
    const picked = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true })
    if (picked.canceled) return
    const d: Data = JSON.parse(await new File(picked.assets[0].uri).text())
    const names = ['lists', 'task_groups', 'tasks', 'subtasks'] as const
    if (!names.every(n => Array.isArray(d[n]))) throw new Error('This is not a task backup.')
    if (d.lists.some(l => l.user_id && l.user_id !== uid)) throw new Error('This backup belongs to another account.')
    let n = 0
    names.forEach(t => {
      const have = new Set<string>(store.data[t].map(r => r.id))
      d[t].filter(r => !have.has(r.id)).forEach(r => { store.add(t, { ...r, ...(t !== 'subtasks' && { deleted_at: null }) }); n++ })
    })
    Alert.alert('Personal Task Manager', `Imported ${n} item(s).`)
  } catch (e) { Alert.alert('Import failed', (e as Error).message) }
}
