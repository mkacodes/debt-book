import { createEffect, sample } from 'effector'
import { loadPavilionsFx } from '@/entities/pavilion'
import { loadPersonsFx } from '@/entities/person'
import { loadShopsFx } from '@/entities/shop'
import { loadTransactionsFx } from '@/entities/transaction'
import { downloadFile } from '@/shared/lib/download'
import { goHome } from '@/shared/lib/router'
import { createBackupFile, restoreBackup } from '../api/backup-repo'
import { parseBackup } from '../lib/backup-format'

export const downloadBackupFx = createEffect(async () => {
  const file = await createBackupFile()
  downloadFile(file.name, file.blob)
})

/** Читает файл, проверяет и только потом заменяет базу. */
export const restoreBackupFx = createEffect(async (file: File) => {
  const backup = parseBackup(await file.text())
  await restoreBackup(backup)
  return backup.data
})

sample({
  clock: restoreBackupFx.done,
  target: [loadPavilionsFx, loadShopsFx, loadPersonsFx, loadTransactionsFx, goHome],
})
