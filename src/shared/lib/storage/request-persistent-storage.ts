/**
 * Просит браузер не удалять IndexedDB при нехватке места.
 * Возвращает `true`, если хранилище постоянное. Ошибки не бросает — это не критично для работы.
 */
export async function requestPersistentStorage(
  storage: StorageManager | undefined = globalThis.navigator?.storage,
): Promise<boolean> {
  if (!storage?.persist) return false
  try {
    if (await storage.persisted()) return true
    return await storage.persist()
  } catch (error) {
    console.warn('navigator.storage.persist() не сработал', error)
    return false
  }
}
