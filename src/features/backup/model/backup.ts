import { createEffect, sample } from 'effector'
import { loadEmployeesFx } from '@/entities/employee'
import { loadPavilionsFx } from '@/entities/pavilion'
import { loadShopsFx } from '@/entities/shop'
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
  target: [loadPavilionsFx, loadShopsFx, loadEmployeesFx, goHome],
})
