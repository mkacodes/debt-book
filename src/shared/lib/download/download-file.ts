/** Отдаёт файл пользователю как обычное скачивание браузера. */
export function downloadFile(name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  // Даём браузеру начать скачивание, прежде чем освободить ссылку.
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
